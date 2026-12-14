const mongoose = require('mongoose');
const NotificationOutbox = require('./notificationOutbox.model');
const notificationService = require('./notification.service');

const runInTransaction = async (work) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const result = await work(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
};

const DEFAULT_POLL_INTERVAL_MS = 5000;
const STALE_LOCK_MS = 2 * 60 * 1000;
const BASE_BACKOFF_MS = 5000;

let workerTimer = null;
let isDraining = false;

/**
 * Enqueues a durable notification event into MongoDB.
 * When `session` is provided (inside a MongoDB transaction), the outbox document
 * commits or rolls back atomically alongside the business operation.
 * Duplicate `eventKey` entries are safely ignored (idempotent).
 */
const enqueueOutboxEvent = async (
  { eventType, eventKey, payload, maxAttempts = 5 },
  { session } = {}
) => {
  try {
    const docs = await NotificationOutbox.create(
      [
        {
          eventType,
          eventKey,
          payload,
          status: 'pending',
          attempts: 0,
          maxAttempts,
          nextAttemptAt: new Date(),
        },
      ],
      session ? { session } : {}
    );
    return { enqueued: true, event: docs[0] };
  } catch (error) {
    if (error && error.code === 11000) {
      return { enqueued: false, event: null };
    }
    throw error;
  }
};

const dispatchOutboxPayload = async (event) => {
  const { eventType, payload } = event;

  switch (eventType) {
    case 'order_placed':
      await notificationService.notifyOrderPlaced({
        _id: payload.orderId,
        orderNumber: payload.orderNumber,
        user: payload.userId,
        totalPrice: payload.totalPrice,
      });
      return;

    case 'order_status_changed':
      await notificationService.notifyOrderStatusChanged(
        {
          _id: payload.orderId,
          orderNumber: payload.orderNumber,
          user: payload.userId,
        },
        payload.nextStatus
      );
      return;

    case 'order_cancelled':
      await notificationService.notifyOrderCancelled(
        {
          _id: payload.orderId,
          orderNumber: payload.orderNumber,
          user: payload.userId,
        },
        payload.cancelledByRole
      );
      return;

    case 'customer_registered':
      await notificationService.notifyNewCustomerRegistered({
        id: payload.userId,
        name: payload.name,
      });
      return;

    case 'inventory_transitions':
      await notificationService.notifyInventoryTransitions(
        payload.transitions || []
      );
      return;

    default:
      throw new Error(`Unsupported outbox eventType: ${eventType}`);
  }
};

const computeNextAttemptDate = (attempts) => {
  const delayMs = BASE_BACKOFF_MS * Math.pow(2, Math.max(0, attempts - 1));
  return new Date(Date.now() + Math.min(delayMs, 5 * 60 * 1000));
};

/**
 * Claims and processes due pending outbox events (and recovers stale locks from
 * prior crashes/restarts). Safe to run concurrently or repeatedly — every handler
 * persists notifications with per-recipient dedupeKeys before emitting Socket.IO.
 */
const processPendingOutboxEvents = async ({ limit = 25, now = new Date() } = {}) => {
  let processed = 0;
  let failed = 0;
  const staleThreshold = new Date(now.getTime() - STALE_LOCK_MS);

  for (let i = 0; i < limit; i += 1) {
    const claimed = await NotificationOutbox.findOneAndUpdate(
      {
        $or: [
          { status: 'pending', nextAttemptAt: { $lte: now } },
          { status: 'processing', lockedAt: { $lte: staleThreshold } },
        ],
      },
      {
        $set: { status: 'processing', lockedAt: now },
      },
      {
        sort: { createdAt: 1 },
        returnDocument: 'after',
      }
    );

    if (!claimed) {
      break;
    }

    try {
      await dispatchOutboxPayload(claimed);
      await NotificationOutbox.updateOne(
        { _id: claimed._id },
        {
          $set: {
            status: 'completed',
            processedAt: new Date(),
            lockedAt: null,
            lastError: null,
          },
        }
      );
      processed += 1;
    } catch (error) {
      const nextAttempts = (claimed.attempts || 0) + 1;
      const exhausted = nextAttempts >= (claimed.maxAttempts || 5);
      await NotificationOutbox.updateOne(
        { _id: claimed._id },
        {
          $set: {
            status: exhausted ? 'failed' : 'pending',
            attempts: nextAttempts,
            lockedAt: null,
            nextAttemptAt: exhausted
              ? new Date()
              : computeNextAttemptDate(nextAttempts),
            lastError: error ? String(error.message || error).slice(0, 500) : 'Unknown error',
          },
        }
      );
      failed += 1;
    }
  }

  return { processed, failed };
};

/**
 * Non-blocking trigger called immediately after a business operation commits so
 * checkout/order transitions never wait on Socket.IO delivery.
 */
const triggerOutboxDrain = () => {
  if (isDraining) return;
  setImmediate(async () => {
    if (isDraining) return;
    isDraining = true;
    try {
      await processPendingOutboxEvents();
    } catch (error) {
      console.error(`Notification outbox drain error: ${error.message}`);
    } finally {
      isDraining = false;
    }
  });
};

const startOutboxWorker = (intervalMs = DEFAULT_POLL_INTERVAL_MS) => {
  if (workerTimer) return;

  // Immediate startup recovery of any pending events left over from a restart
  triggerOutboxDrain();

  workerTimer = setInterval(() => {
    triggerOutboxDrain();
  }, intervalMs);

  if (typeof workerTimer.unref === 'function') {
    workerTimer.unref();
  }
};

const stopOutboxWorker = () => {
  if (workerTimer) {
    clearInterval(workerTimer);
    workerTimer = null;
  }
};

module.exports = {
  runInTransaction,
  enqueueOutboxEvent,
  dispatchOutboxPayload,
  processPendingOutboxEvents,
  triggerOutboxDrain,
  startOutboxWorker,
  stopOutboxWorker,
};
