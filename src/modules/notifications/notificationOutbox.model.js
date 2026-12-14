const mongoose = require('mongoose');

const OUTBOX_EVENT_TYPES = [
  'order_placed',
  'order_status_changed',
  'order_cancelled',
  'customer_registered',
  'inventory_transitions',
];

const OUTBOX_STATUSES = ['pending', 'processing', 'completed', 'failed'];

const notificationOutboxSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: OUTBOX_EVENT_TYPES,
      required: true,
    },
    eventKey: {
      type: String,
      required: true,
      trim: true,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    status: {
      type: String,
      enum: OUTBOX_STATUSES,
      default: 'pending',
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxAttempts: {
      type: Number,
      default: 5,
      min: 1,
    },
    nextAttemptAt: {
      type: Date,
      default: Date.now,
    },
    lockedAt: {
      type: Date,
      default: null,
    },
    lastError: {
      type: String,
      default: null,
    },
    processedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

notificationOutboxSchema.index({ eventKey: 1 }, { unique: true });
notificationOutboxSchema.index({ status: 1, nextAttemptAt: 1, createdAt: 1 });

const NotificationOutbox = mongoose.model(
  'NotificationOutbox',
  notificationOutboxSchema
);

module.exports = NotificationOutbox;
