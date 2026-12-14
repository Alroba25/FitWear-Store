const assert = require('node:assert/strict');
const { describe, it, beforeEach, afterEach } = require('node:test');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { io: createClient } = require('socket.io-client');
const Notification = require('../src/modules/notifications/notification.model');
const NotificationOutbox = require('../src/modules/notifications/notificationOutbox.model');
const User = require('../src/modules/users/user.model');
const Order = require('../src/modules/orders/order.model');
const Product = require('../src/modules/products/product.model');
const notificationService = require('../src/modules/notifications/notification.service');
const outboxService = require('../src/modules/notifications/notificationOutbox.service');
const orderService = require('../src/modules/orders/order.service');
const productService = require('../src/modules/products/product.service');
const {
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} = require('../src/modules/notifications/notification.validation');
const {
  ADMINS_ROOM,
  SOCKET_EVENTS,
  getUserRoom,
} = require('../src/modules/notifications/notification.events');
const {
  initSocketServer,
  closeSocketServer,
  setSocketServerForTesting,
} = require('../src/config/socket');

describe('Phase 14.7 – Notifications DB Model, Validation, Service & Business Events', () => {
  const originalFind = Notification.find;
  const originalFindOne = Notification.findOne;
  const originalCreate = Notification.create;
  const originalCountDocuments = Notification.countDocuments;
  const originalUpdateMany = Notification.updateMany;
  const originalFindOneAndDelete = Notification.findOneAndDelete;
  const originalDeleteMany = Notification.deleteMany;
  const originalUserFind = User.find;
  const originalOrderFindById = Order.findById;

  let records;
  let emittedEvents;
  let adminUsers;

  const customerId = new mongoose.Types.ObjectId().toString();
  const otherCustomerId = new mongoose.Types.ObjectId().toString();
  const admin1Id = new mongoose.Types.ObjectId().toString();
  const admin2Id = new mongoose.Types.ObjectId().toString();

  beforeEach(() => {
    records = [];
    emittedEvents = [];
    adminUsers = [
      { _id: new mongoose.Types.ObjectId(admin1Id), role: 'admin', isActive: true },
      { _id: new mongoose.Types.ObjectId(admin2Id), role: 'admin', isActive: true },
    ];

    setSocketServerForTesting({
      to(room) {
        return {
          emit(event, payload) {
            emittedEvents.push({ room, event, payload });
          },
        };
      },
    });

    User.find = () => ({
      select: () => ({
        lean: async () => adminUsers,
      }),
    });

    Notification.findOne = (query) => {
      const match = records.find((r) => {
        if (query._id && r._id.toString() !== query._id.toString()) return false;
        if (query.recipient && r.recipient.toString() !== query.recipient.toString()) return false;
        if (query.dedupeKey && r.dedupeKey !== query.dedupeKey) return false;
        return true;
      });
      const result = match
        ? {
            ...match,
            async save() {
              const idx = records.findIndex((r) => r._id.toString() === this._id.toString());
              if (idx >= 0) records[idx] = { ...this };
              return this;
            },
          }
        : null;
      const promise = Promise.resolve(result);
      promise.lean = async () => (match ? { ...match } : null);
      return promise;
    };

    Notification.create = async (payload) => {
      if (payload.dedupeKey) {
        const dup = records.find(
          (r) =>
            r.recipient.toString() === payload.recipient.toString() &&
            r.dedupeKey === payload.dedupeKey
        );
        if (dup) {
          const err = new Error('Duplicate key');
          err.code = 11000;
          throw err;
        }
      }
      const now = new Date();
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...payload,
        recipient: new mongoose.Types.ObjectId(payload.recipient),
        createdAt: now,
        updatedAt: now,
      };
      records.push(doc);
      return doc;
    };

    Notification.countDocuments = async (filter) =>
      records.filter((r) => {
        if (filter.recipient && r.recipient.toString() !== filter.recipient.toString()) return false;
        if (typeof filter.isRead === 'boolean' && r.isRead !== filter.isRead) return false;
        return true;
      }).length;

    Notification.find = (filter) => {
      let matched = records.filter((r) => {
        if (filter.recipient && r.recipient.toString() !== filter.recipient.toString()) return false;
        if (typeof filter.isRead === 'boolean' && r.isRead !== filter.isRead) return false;
        return true;
      });
      return {
        sort() {
          matched = [...matched].sort((a, b) => b.createdAt - a.createdAt);
          return this;
        },
        skip(n) {
          matched = matched.slice(n);
          return this;
        },
        limit(n) {
          matched = matched.slice(0, n);
          return this;
        },
        lean: async () => matched.map((r) => ({ ...r })),
      };
    };

    Notification.updateMany = async (filter, update) => {
      let modifiedCount = 0;
      for (const r of records) {
        const sameUser = r.recipient.toString() === filter.recipient.toString();
        const matchesRead =
          typeof filter.isRead !== 'boolean' || r.isRead === filter.isRead;
        if (sameUser && matchesRead) {
          r.isRead = update.$set.isRead;
          r.readAt = update.$set.readAt;
          modifiedCount += 1;
        }
      }
      return { modifiedCount };
    };

    Notification.findOneAndDelete = (query) => {
      const idx = records.findIndex(
        (r) =>
          r._id.toString() === query._id.toString() &&
          r.recipient.toString() === query.recipient.toString()
      );
      const removed = idx >= 0 ? records.splice(idx, 1)[0] : null;
      const promise = Promise.resolve(removed);
      promise.lean = async () => removed;
      return promise;
    };

    Notification.deleteMany = async (filter) => {
      const before = records.length;
      records = records.filter(
        (r) => r.recipient.toString() !== filter.recipient.toString()
      );
      return { deletedCount: before - records.length };
    };
  });

  afterEach(() => {
    Notification.find = originalFind;
    Notification.findOne = originalFindOne;
    Notification.create = originalCreate;
    Notification.countDocuments = originalCountDocuments;
    Notification.updateMany = originalUpdateMany;
    Notification.findOneAndDelete = originalFindOneAndDelete;
    Notification.deleteMany = originalDeleteMany;
    User.find = originalUserFind;
    Order.findById = originalOrderFindById;
    setSocketServerForTesting(null);
  });

  it('defines recipient, read, createdAt, and partial unique dedupeKey indexes (never sparse)', () => {
    const indexes = Notification.schema.indexes();
    assert.ok(indexes.some(([keys]) => keys.recipient === 1 && keys.createdAt === -1));
    assert.ok(
      indexes.some(
        ([keys]) => keys.recipient === 1 && keys.isRead === 1 && keys.createdAt === -1
      )
    );
    const dedupeIdx = indexes.find(
      ([keys]) => keys.recipient === 1 && keys.dedupeKey === 1
    );
    assert.ok(dedupeIdx, 'Expected (recipient, dedupeKey) index');
    const [, opts] = dedupeIdx;
    assert.equal(opts.unique, true);
    assert.equal(Boolean(opts.sparse), false);
    assert.deepEqual(opts.partialFilterExpression, {
      dedupeKey: { $exists: true, $type: 'string', $gt: '' },
    });
  });

  it('allows multiple notifications without dedupeKey for the same recipient and prevents Socket.IO emission if persistence fails', async () => {
    const first = await notificationService.createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_placed',
      title: 'Notice 1',
      message: 'First notification without dedupeKey',
    });
    const second = await notificationService.createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_shipped',
      title: 'Notice 2',
      message: 'Second notification without dedupeKey',
    });

    assert.equal(first.created, true);
    assert.equal(second.created, true);
    assert.equal(records.length, 2);

    // Simulate persistence failure: must throw and must NOT emit Socket.IO events
    emittedEvents = [];
    Notification.create = async () => {
      throw new Error('Simulated MongoDB write failure');
    };

    await assert.rejects(
      () =>
        notificationService.createNotificationForUser({
          recipientId: customerId,
          audience: 'customer',
          type: 'order_delivered',
          title: 'Order Delivered',
          message: 'Should not emit on DB error',
        }),
      /Simulated MongoDB write failure/
    );
    assert.equal(emittedEvents.length, 0);
  });

  it('validates notification query params and ObjectId params strictly', () => {
    assert.equal(notificationIdParamSchema.safeParse({ id: 'invalid' }).success, false);
    assert.equal(notificationIdParamSchema.safeParse({ id: customerId }).success, true);

    const parsed = listNotificationsQuerySchema.safeParse({
      page: '2',
      limit: '15',
      isRead: 'false',
    });
    assert.equal(parsed.success, true);
    assert.deepEqual(parsed.data, { page: 2, limit: 15, isRead: false });

    assert.equal(listNotificationsQuerySchema.safeParse({ limit: '500' }).success, false);
  });

  it('creates, deduplicates, paginates, marks read/all-read, deletes, clears, and enforces user isolation', async () => {
    const first = await notificationService.createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_placed',
      title: 'Order Placed',
      message: 'Order FW-1 placed',
      titleKey: 'notifications.orderPlaced.title',
      messageKey: 'notifications.orderPlaced.message',
      variables: { orderNumber: 'FW-1' },
      data: { orderId: 'ord-1', orderNumber: 'FW-1' },
      link: '/account/orders/ord-1',
      dedupeKey: 'order_placed:ord-1',
    });
    assert.equal(first.created, true);

    // Retried duplicate event must NOT create a second record
    const dup = await notificationService.createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_placed',
      title: 'Order Placed',
      message: 'Order FW-1 placed',
      dedupeKey: 'order_placed:ord-1',
    });
    assert.equal(dup.created, false);
    assert.equal(records.length, 1);

    // Other customer cannot read or delete customerId's notification
    await assert.rejects(
      () => notificationService.markNotificationAsRead(otherCustomerId, first.notification.id),
      (err) => err.statusCode === 404
    );
    await assert.rejects(
      () => notificationService.deleteNotification(otherCustomerId, first.notification.id),
      (err) => err.statusCode === 404
    );

    const list = await notificationService.getUserNotifications(customerId, {
      page: 1,
      limit: 10,
      isRead: false,
    });
    assert.equal(list.notifications.length, 1);
    assert.equal(list.unreadCount, 1);

    const readResult = await notificationService.markNotificationAsRead(
      customerId,
      first.notification.id
    );
    assert.equal(readResult.notification.isRead, true);
    assert.equal(readResult.unreadCount, 0);

    await notificationService.createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_shipped',
      title: 'Order Shipped',
      message: 'Order FW-1 shipped',
    });
    const readAll = await notificationService.markAllNotificationsAsRead(customerId);
    assert.equal(readAll.modifiedCount, 1);
    assert.equal(readAll.unreadCount, 0);

    const cleared = await notificationService.clearUserNotifications(customerId);
    assert.equal(cleared.deletedCount, 2);
    assert.equal(cleared.unreadCount, 0);
  });

  it('delivers order lifecycle, customer registration, and transition-based low/out-of-stock alerts individually per admin', async () => {
    const orderDoc = {
      _id: new mongoose.Types.ObjectId(),
      orderNumber: 'FW-20261214-ABCD1234',
      user: new mongoose.Types.ObjectId(customerId),
      totalPrice: 2500,
    };

    await notificationService.notifyOrderPlaced(orderDoc);
    // 1 customer notification + 2 individual admin notifications (admin1 + admin2)
    assert.equal(records.length, 3);
    assert.ok(emittedEvents.some((e) => e.room === getUserRoom(customerId) && e.event === SOCKET_EVENTS.NOTIFICATION_NEW));
    assert.ok(emittedEvents.some((e) => e.room === getUserRoom(admin1Id) && e.event === SOCKET_EVENTS.NOTIFICATION_NEW));
    assert.ok(emittedEvents.some((e) => e.room === getUserRoom(admin2Id) && e.event === SOCKET_EVENTS.NOTIFICATION_NEW));

    // Customer cancellation notifies customer + both admins
    await notificationService.notifyOrderCancelled(orderDoc, 'customer');
    assert.equal(records.length, 6);

    // Registration notifies both admins individually
    await notificationService.notifyNewCustomerRegistered({
      id: new mongoose.Types.ObjectId(),
      name: 'Salma Ahmed',
    });
    assert.equal(records.length, 8);

    // Inventory transitions: only crossing into <=5 or 0 emits; staying at 3->2 or increasing 2->10 does not spam
    const prodId = new mongoose.Types.ObjectId();
    await notificationService.notifyInventoryTransitions([
      { productId: prodId, productName: 'Linen Trench', sku: 'SKU-1', previousStock: 8, nextStock: 4 },
      { productId: prodId, productName: 'Linen Trench', sku: 'SKU-2', previousStock: 2, nextStock: 0 },
      { productId: prodId, productName: 'Linen Trench', sku: 'SKU-3', previousStock: 4, nextStock: 3 }, // already low -> no duplicate alert
      { productId: prodId, productName: 'Linen Trench', sku: 'SKU-4', previousStock: 2, nextStock: 10 }, // restock -> no alert
    ]);
    // 2 valid transitions × 2 admins = 4 admin notifications
    assert.equal(records.length, 12);
  });

  it('does not generate notifications when a business operation fails', async () => {
    const origStartSession = mongoose.startSession;
    let aborted = false;
    mongoose.startSession = async () => {
      let active = false;
      return {
        startTransaction() { active = true; },
        inTransaction() { return active; },
        async commitTransaction() { active = false; },
        async abortTransaction() { active = false; aborted = true; },
        endSession() {},
      };
    };
    Order.findById = () => ({ session: async () => null });
    try {
      await assert.rejects(
        () => orderService.shipOrder(new mongoose.Types.ObjectId().toString()),
        (err) => err.statusCode === 404
      );
      assert.equal(aborted, true);
      assert.equal(records.length, 0);
    } finally {
      mongoose.startSession = origStartSession;
    }
  });
});

describe('Phase 14.7 – Socket.IO Real-Time Authentication, Rooms & Delivery', () => {
  const originalUserFindById = User.findById;
  const originalJwtSecret = process.env.JWT_SECRET;

  const customerId = new mongoose.Types.ObjectId().toString();
  const adminId = new mongoose.Types.ObjectId().toString();
  const inactiveId = new mongoose.Types.ObjectId().toString();

  let httpServer;
  let port;
  let io;

  beforeEach(async () => {
    process.env.JWT_SECRET = 'test-fitwear-socket-secret';

    const users = new Map([
      [customerId, { _id: new mongoose.Types.ObjectId(customerId), name: 'Nour', role: 'customer', isActive: true }],
      [adminId, { _id: new mongoose.Types.ObjectId(adminId), name: 'Admin', role: 'admin', isActive: true }],
      [inactiveId, { _id: new mongoose.Types.ObjectId(inactiveId), name: 'Disabled', role: 'customer', isActive: false }],
    ]);

    User.findById = (id) => ({
      select: async () => users.get(id.toString()) || null,
    });

    httpServer = http.createServer((_req, res) => {
      res.writeHead(200);
      res.end('ok');
    });

    io = initSocketServer(httpServer, { corsOrigin: true });

    await new Promise((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => {
        port = httpServer.address().port;
        resolve();
      });
    });
  });

  afterEach(async () => {
    User.findById = originalUserFindById;
    process.env.JWT_SECRET = originalJwtSecret;
    await closeSocketServer();
    if (httpServer && httpServer.listening) {
      await new Promise((resolve) => httpServer.close(() => resolve()));
    }
  });

  function connectSocket(cookieHeader) {
    return createClient(`http://127.0.0.1:${port}`, {
      transports: ['websocket'],
      reconnection: false,
      extraHeaders: cookieHeader ? { cookie: cookieHeader } : {},
    });
  }

  it('rejects missing, invalid, expired JWT, and inactive user handshakes', async () => {
    const expiredToken = jwt.sign({ userId: customerId }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });
    const inactiveToken = jwt.sign({ userId: inactiveId }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    const cases = [
      '',
      'token=not-a-valid-jwt',
      `token=${expiredToken}`,
      `token=${inactiveToken}`,
    ];

    for (const cookie of cases) {
      const client = connectSocket(cookie);
      const err = await new Promise((resolve) => {
        client.on('connect_error', resolve);
        client.on('connect', () => resolve(null));
      });
      client.close();
      assert.ok(err instanceof Error, `Expected connection error for cookie: ${cookie}`);
    }
  });

  it('authenticates valid customer/admin cookies, enforces server-side rooms, and delivers real-time events without sensitive fields', async () => {
    const customerToken = jwt.sign({ userId: customerId }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });
    const adminToken = jwt.sign({ userId: adminId }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    const customerClient = connectSocket(`token=${customerToken}`);
    const adminClient = connectSocket(`token=${adminToken}`);

    await Promise.all([
      new Promise((resolve, reject) => {
        customerClient.on('connect', resolve);
        customerClient.on('connect_error', reject);
      }),
      new Promise((resolve, reject) => {
        adminClient.on('connect', resolve);
        adminClient.on('connect_error', reject);
      }),
    ]);

    // Verify customer cannot join admin room even if emitting join
    customerClient.emit('join', ADMINS_ROOM);
    customerClient.emit('join-room', ADMINS_ROOM);

    const adminRoomMembers = io.sockets.adapter.rooms.get(ADMINS_ROOM);
    assert.equal(adminRoomMembers.size, 1);
    assert.ok(adminRoomMembers.has(adminClient.id));
    assert.equal(adminRoomMembers.has(customerClient.id), false);

    // Real-time delivery to customer's personal room only
    const receivedByCustomer = new Promise((resolve) => {
      customerClient.once(SOCKET_EVENTS.NOTIFICATION_NEW, resolve);
    });
    let adminReceivedCustomerEvent = false;
    adminClient.once(SOCKET_EVENTS.NOTIFICATION_NEW, () => {
      adminReceivedCustomerEvent = true;
    });

    io.to(getUserRoom(customerId)).emit(SOCKET_EVENTS.NOTIFICATION_NEW, {
      notification: {
        id: 'notif-1',
        audience: 'customer',
        type: 'order_shipped',
        title: 'Order Shipped',
        message: 'Order FW-1 shipped',
        isRead: false,
      },
    });

    const payload = await receivedByCustomer;
    assert.equal(payload.notification.id, 'notif-1');
    assert.equal('password' in payload.notification, false);
    assert.equal('token' in payload.notification, false);
    assert.equal(adminReceivedCustomerEvent, false);

    customerClient.close();
    adminClient.close();
  });
});

describe('Phase 14.7.1 – Transactional Outbox Reliability, Retries & Restart Recovery', () => {
  const originalNotifFindOne = Notification.findOne;
  const originalNotifCreate = Notification.create;
  const originalNotifCount = Notification.countDocuments;
  const originalOutboxCreate = NotificationOutbox.create;
  const originalOutboxFindOneAndUpdate = NotificationOutbox.findOneAndUpdate;
  const originalOutboxUpdateOne = NotificationOutbox.updateOne;
  const originalUserFind = User.find;
  const originalOrderFindById = Order.findById;

  let notifRecords;
  let outboxRecords;
  let emittedEvents;

  const customerId = new mongoose.Types.ObjectId().toString();
  const adminId = new mongoose.Types.ObjectId().toString();

  beforeEach(() => {
    notifRecords = [];
    outboxRecords = [];
    emittedEvents = [];

    setSocketServerForTesting({
      to(room) {
        return {
          emit(event, payload) {
            emittedEvents.push({ room, event, payload });
          },
        };
      },
    });

    User.find = () => ({
      select: () => ({
        lean: async () => [
          { _id: new mongoose.Types.ObjectId(adminId), role: 'admin', isActive: true },
        ],
      }),
    });

    Notification.findOne = (query) => {
      const match = notifRecords.find(
        (r) =>
          r.recipient.toString() === query.recipient.toString() &&
          r.dedupeKey === query.dedupeKey
      );
      const promise = Promise.resolve(match ? { ...match } : null);
      promise.lean = async () => (match ? { ...match } : null);
      return promise;
    };

    Notification.create = async (payload) => {
      if (payload.dedupeKey) {
        const dup = notifRecords.find(
          (r) =>
            r.recipient.toString() === payload.recipient.toString() &&
            r.dedupeKey === payload.dedupeKey
        );
        if (dup) {
          const err = new Error('Duplicate key');
          err.code = 11000;
          throw err;
        }
      }
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...payload,
        recipient: new mongoose.Types.ObjectId(payload.recipient),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      notifRecords.push(doc);
      return doc;
    };

    Notification.countDocuments = async (filter) =>
      notifRecords.filter(
        (r) =>
          r.recipient.toString() === filter.recipient.toString() &&
          r.isRead === false
      ).length;

    NotificationOutbox.create = async (docs) => {
      const created = [];
      for (const item of docs) {
        if (outboxRecords.some((r) => r.eventKey === item.eventKey)) {
          const err = new Error('Duplicate eventKey');
          err.code = 11000;
          throw err;
        }
        const doc = {
          _id: new mongoose.Types.ObjectId(),
          ...item,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        outboxRecords.push(doc);
        created.push(doc);
      }
      return created;
    };

    NotificationOutbox.findOneAndUpdate = async (query, update) => {
      const now = update.$set.lockedAt;
      const pendingClause = query.$or[0];
      const staleClause = query.$or[1];
      const candidate = outboxRecords
        .filter(
          (r) =>
            (r.status === 'pending' && r.nextAttemptAt <= pendingClause.nextAttemptAt.$lte) ||
            (r.status === 'processing' &&
              r.lockedAt &&
              r.lockedAt <= staleClause.lockedAt.$lte)
        )
        .sort((a, b) => a.createdAt - b.createdAt)[0];

      if (!candidate) return null;
      candidate.status = update.$set.status;
      candidate.lockedAt = now;
      return { ...candidate };
    };

    NotificationOutbox.updateOne = async (filter, update) => {
      const target = outboxRecords.find(
        (r) => r._id.toString() === filter._id.toString()
      );
      if (target) {
        Object.assign(target, update.$set);
      }
      return { modifiedCount: target ? 1 : 0 };
    };
  });

  afterEach(() => {
    Notification.findOne = originalNotifFindOne;
    Notification.create = originalNotifCreate;
    Notification.countDocuments = originalNotifCount;
    NotificationOutbox.create = originalOutboxCreate;
    NotificationOutbox.findOneAndUpdate = originalOutboxFindOneAndUpdate;
    NotificationOutbox.updateOne = originalOutboxUpdateOne;
    User.find = originalUserFind;
    Order.findById = originalOrderFindById;
    setSocketServerForTesting(null);
  });

  it('retries failed outbox events after temporary failure without creating duplicate notifications', async () => {
    const orderId = new mongoose.Types.ObjectId().toString();

    const firstEnqueue = await outboxService.enqueueOutboxEvent({
      eventType: 'order_placed',
      eventKey: `order_placed:${orderId}`,
      payload: {
        orderId,
        orderNumber: 'FW-RETRY-01',
        userId: customerId,
        totalPrice: 1850,
      },
    });
    assert.equal(firstEnqueue.enqueued, true);

    // Duplicate enqueue with same eventKey is idempotent
    const dupEnqueue = await outboxService.enqueueOutboxEvent({
      eventType: 'order_placed',
      eventKey: `order_placed:${orderId}`,
      payload: {
        orderId,
        orderNumber: 'FW-RETRY-01',
        userId: customerId,
        totalPrice: 1850,
      },
    });
    assert.equal(dupEnqueue.enqueued, false);
    assert.equal(outboxRecords.length, 1);

    // Fail ONLY admin persistence on attempt 1 (customer succeeds, admin fails)
    const baseCreate = Notification.create;
    let shouldFailAdmin = true;
    Notification.create = async (payload) => {
      if (shouldFailAdmin && payload.audience === 'admin') {
        throw new Error('Transient DB timeout for admin write');
      }
      return baseCreate(payload);
    };

    const run1 = await outboxService.processPendingOutboxEvents({
      now: new Date(Date.now() + 1000),
    });
    assert.equal(run1.processed, 0);
    assert.equal(run1.failed, 1);
    assert.equal(outboxRecords[0].status, 'pending');
    assert.equal(outboxRecords[0].attempts, 1);
    assert.match(outboxRecords[0].lastError, /Transient DB timeout/);
    // Customer notification persisted, admin did not
    assert.equal(notifRecords.length, 1);
    assert.equal(notifRecords[0].audience, 'customer');

    // Recover DB and retry when backoff window elapses
    shouldFailAdmin = false;
    const run2 = await outboxService.processPendingOutboxEvents({
      now: new Date(Date.now() + 60 * 1000),
    });
    assert.equal(run2.processed, 1);
    assert.equal(run2.failed, 0);
    assert.equal(outboxRecords[0].status, 'completed');
    // Exactly 1 customer + 1 admin notification (ZERO duplicates for customer on retry!)
    assert.equal(notifRecords.length, 2);
    assert.equal(
      notifRecords.filter((r) => r.audience === 'customer').length,
      1
    );
    assert.equal(
      notifRecords.filter((r) => r.audience === 'admin').length,
      1
    );
  });

  it('recovers stale processing outbox events left behind after a server restart', async () => {
    const orderId = new mongoose.Types.ObjectId().toString();
    outboxRecords.push({
      _id: new mongoose.Types.ObjectId(),
      eventType: 'order_status_changed',
      eventKey: `order_shipped:${orderId}`,
      payload: {
        orderId,
        orderNumber: 'FW-RECOVER-01',
        userId: customerId,
        nextStatus: 'shipped',
      },
      status: 'processing',
      attempts: 0,
      maxAttempts: 5,
      lockedAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago -> stale lock
      nextAttemptAt: new Date(Date.now() - 5 * 60 * 1000),
      createdAt: new Date(Date.now() - 5 * 60 * 1000),
    });

    const result = await outboxService.processPendingOutboxEvents();
    assert.equal(result.processed, 1);
    assert.equal(outboxRecords[0].status, 'completed');
    assert.equal(notifRecords.length, 1);
    assert.equal(notifRecords[0].type, 'order_shipped');
    assert.ok(
      emittedEvents.some(
        (e) =>
          e.room === getUserRoom(customerId) &&
          e.event === SOCKET_EVENTS.NOTIFICATION_NEW
      )
    );
  });

  it('marks permanently failing outbox events as failed after maxAttempts while keeping them observable', async () => {
    const orderId = new mongoose.Types.ObjectId().toString();
    await outboxService.enqueueOutboxEvent({
      eventType: 'order_status_changed',
      eventKey: `order_delivered:${orderId}`,
      maxAttempts: 2,
      payload: {
        orderId,
        orderNumber: 'FW-FAIL-01',
        userId: customerId,
        nextStatus: 'delivered',
      },
    });

    Notification.create = async () => {
      throw new Error('Permanent schema error');
    };

    await outboxService.processPendingOutboxEvents({
      now: new Date(Date.now() + 1000),
    });
    assert.equal(outboxRecords[0].status, 'pending');
    assert.equal(outboxRecords[0].attempts, 1);

    await outboxService.processPendingOutboxEvents({
      now: new Date(Date.now() + 60 * 1000),
    });
    assert.equal(outboxRecords[0].status, 'failed');
    assert.equal(outboxRecords[0].attempts, 2);
    assert.match(outboxRecords[0].lastError, /Permanent schema error/);
    assert.equal(emittedEvents.length, 0);
  });

  it('preserves order lifecycle transition behavior and enqueues outbox events on commit', async () => {
    const origStartSession = mongoose.startSession;
    let committed = false;
    mongoose.startSession = async () => {
      let active = false;
      return {
        startTransaction() { active = true; },
        inTransaction() { return active; },
        async commitTransaction() { active = false; committed = true; },
        async abortTransaction() { active = false; },
        endSession() {},
      };
    };

    const orderId = new mongoose.Types.ObjectId();
    const orderDoc = {
      _id: orderId,
      orderNumber: 'FW-SHIP-01',
      user: new mongoose.Types.ObjectId(customerId),
      status: 'processing',
      shippedAt: null,
      async save() {
        return this;
      },
    };
    Order.findById = () => ({ session: async () => orderDoc });

    try {
      const shipped = await orderService.shipOrder(orderId.toString());
      assert.equal(committed, true);
      assert.equal(shipped.status, 'shipped');
      assert.ok(shipped.shippedAt instanceof Date);
      assert.equal(outboxRecords.length, 1);
      assert.equal(outboxRecords[0].eventType, 'order_status_changed');
      assert.equal(outboxRecords[0].eventKey, `order_shipped:${orderId}`);

      // Allow the non-blocking setImmediate drain to complete against the mocks
      await new Promise((resolve) => setTimeout(resolve, 25));
      assert.equal(outboxRecords[0].status, 'completed');
      assert.equal(notifRecords.length, 1);
      assert.equal(notifRecords[0].type, 'order_shipped');
    } finally {
      mongoose.startSession = origStartSession;
    }
  });
});

describe('Phase 14.7.2 – Transactional Outbox Atomicity & Rollback Verification', () => {
  const origStartSession = mongoose.startSession;
  const origOrderFindById = Order.findById;
  const origOrderFindOneAndUpdate = Order.findOneAndUpdate;
  const origProductFindById = Product.findById;
  const origOutboxCreate = NotificationOutbox.create;
  const origOutboxFindOneAndUpdate = NotificationOutbox.findOneAndUpdate;
  const origOutboxUpdateOne = NotificationOutbox.updateOne;
  const origNotifFindOne = Notification.findOne;
  const origNotifCreate = Notification.create;
  const origNotifCount = Notification.countDocuments;
  const origUserFind = User.find;

  let sessionsLog;
  let committedOutbox;
  let uncommittedOutbox;
  let notifRecords;
  let emittedEvents;

  const customerId = new mongoose.Types.ObjectId().toString();
  const adminId = new mongoose.Types.ObjectId().toString();

  function createTransactionalMockSession() {
    let active = false;
    const entry = {
      started: false,
      committed: false,
      aborted: false,
      ended: false,
      stagedOutbox: [],
      stagedRollbackFns: [],
    };
    sessionsLog.push(entry);

    return {
      __entry: entry,
      startTransaction() {
        active = true;
        entry.started = true;
      },
      inTransaction() {
        return active;
      },
      async commitTransaction() {
        active = false;
        entry.committed = true;
        committedOutbox.push(...entry.stagedOutbox);
        entry.stagedOutbox = [];
      },
      async abortTransaction() {
        active = false;
        entry.aborted = true;
        for (const rollback of entry.stagedRollbackFns.reverse()) {
          rollback();
        }
        entry.stagedOutbox = [];
        uncommittedOutbox = [];
      },
      endSession() {
        entry.ended = true;
      },
    };
  }

  beforeEach(() => {
    sessionsLog = [];
    committedOutbox = [];
    uncommittedOutbox = [];
    notifRecords = [];
    emittedEvents = [];

    mongoose.startSession = async () => createTransactionalMockSession();

    setSocketServerForTesting({
      to(room) {
        return {
          emit(event, payload) {
            emittedEvents.push({ room, event, payload });
          },
        };
      },
    });

    User.find = () => ({
      select: () => ({
        lean: async () => [
          { _id: new mongoose.Types.ObjectId(adminId), role: 'admin', isActive: true },
        ],
      }),
    });

    NotificationOutbox.create = async (docs, options = {}) => {
      const created = docs.map((item) => ({
        _id: new mongoose.Types.ObjectId(),
        ...item,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
      if (options.session && options.session.__entry) {
        options.session.__entry.stagedOutbox.push(...created);
        uncommittedOutbox.push(...created);
      } else {
        committedOutbox.push(...created);
      }
      return created;
    };

    NotificationOutbox.findOneAndUpdate = async (query, update) => {
      const candidate = committedOutbox.find((r) => r.status === 'pending');
      if (!candidate) return null;
      candidate.status = update.$set.status;
      candidate.lockedAt = update.$set.lockedAt;
      return { ...candidate };
    };

    NotificationOutbox.updateOne = async (filter, update) => {
      const target = committedOutbox.find(
        (r) => r._id.toString() === filter._id.toString()
      );
      if (target) Object.assign(target, update.$set);
      return { modifiedCount: target ? 1 : 0 };
    };

    Notification.findOne = (query) => {
      const match = notifRecords.find(
        (r) =>
          r.recipient.toString() === query.recipient.toString() &&
          r.dedupeKey === query.dedupeKey
      );
      const promise = Promise.resolve(match ? { ...match } : null);
      promise.lean = async () => (match ? { ...match } : null);
      return promise;
    };

    Notification.create = async (payload) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...payload,
        recipient: new mongoose.Types.ObjectId(payload.recipient),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      notifRecords.push(doc);
      return doc;
    };

    Notification.countDocuments = async () => notifRecords.length;
  });

  afterEach(() => {
    mongoose.startSession = origStartSession;
    Order.findById = origOrderFindById;
    Order.findOneAndUpdate = origOrderFindOneAndUpdate;
    Product.findById = origProductFindById;
    NotificationOutbox.create = origOutboxCreate;
    NotificationOutbox.findOneAndUpdate = origOutboxFindOneAndUpdate;
    NotificationOutbox.updateOne = origOutboxUpdateOne;
    Notification.findOne = origNotifFindOne;
    Notification.create = origNotifCreate;
    Notification.countDocuments = origNotifCount;
    User.find = origUserFind;
    setSocketServerForTesting(null);
  });

  it('aborts transaction and rolls back business change when Outbox insertion fails (zero Socket.IO emission)', async () => {
    const orderId = new mongoose.Types.ObjectId();
    let persistedStatus = 'processing';
    const orderDoc = {
      _id: orderId,
      orderNumber: 'FW-ROLLBACK-01',
      user: new mongoose.Types.ObjectId(customerId),
      status: persistedStatus,
      async save({ session } = {}) {
        const prev = persistedStatus;
        persistedStatus = this.status;
        if (session && session.__entry) {
          session.__entry.stagedRollbackFns.push(() => {
            persistedStatus = prev;
          });
        }
        return this;
      },
    };
    Order.findById = () => ({ session: async () => orderDoc });

    // Simulate Outbox write failure after order.save({ session })
    NotificationOutbox.create = async () => {
      throw new Error('Simulated outbox write failure');
    };

    await assert.rejects(
      () => orderService.shipOrder(orderId.toString()),
      /Simulated outbox write failure/
    );

    assert.equal(sessionsLog.length, 1);
    assert.equal(sessionsLog[0].aborted, true);
    assert.equal(sessionsLog[0].committed, false);
    assert.equal(persistedStatus, 'processing'); // Rolled back cleanly!
    assert.equal(committedOutbox.length, 0);
    assert.equal(emittedEvents.length, 0);
  });

  it('aborts transaction before commit on crash/business failure with zero outbox records', async () => {
    const orderId = new mongoose.Types.ObjectId();
    const orderDoc = {
      _id: orderId,
      orderNumber: 'FW-CRASH-01',
      user: new mongoose.Types.ObjectId(customerId),
      status: 'pending',
      async save() {
        throw new Error('Simulated server crash during order save');
      },
    };
    Order.findById = () => ({ session: async () => orderDoc });

    await assert.rejects(
      () => orderService.rejectOrder(orderId.toString(), 'Out of stock'),
      /Simulated server crash/
    );

    assert.equal(sessionsLog[0].aborted, true);
    assert.equal(sessionsLog[0].committed, false);
    assert.equal(committedOutbox.length, 0);
    assert.equal(emittedEvents.length, 0);
  });

  it('executes rejectOrder, processOrder, shipOrder, deliverOrder, and pending cancelOrder atomically inside transactions', async () => {
    const makeOrder = (status) => {
      const id = new mongoose.Types.ObjectId();
      return {
        _id: id,
        orderNumber: `FW-${status.toUpperCase()}`,
        user: new mongoose.Types.ObjectId(customerId),
        status,
        inventoryDeducted: false,
        async save({ session } = {}) {
          assert.ok(session, 'Expected MongoDB session on order.save');
          return this;
        },
      };
    };

    // 1. rejectOrder (pending -> rejected)
    const pendingForReject = makeOrder('pending');
    Order.findById = () => ({ session: async () => pendingForReject });
    const rejected = await orderService.rejectOrder(pendingForReject._id.toString(), 'Invalid address');
    assert.equal(rejected.status, 'rejected');

    // 2. processOrder (approved -> processing)
    const approvedForProcess = makeOrder('approved');
    Order.findById = () => ({ session: async () => approvedForProcess });
    const processing = await orderService.processOrder(approvedForProcess._id.toString());
    assert.equal(processing.status, 'processing');

    // 3. shipOrder (processing -> shipped)
    const processingForShip = makeOrder('processing');
    Order.findById = () => ({ session: async () => processingForShip });
    const shipped = await orderService.shipOrder(processingForShip._id.toString());
    assert.equal(shipped.status, 'shipped');

    // 4. deliverOrder (shipped -> delivered)
    const shippedForDeliver = makeOrder('shipped');
    Order.findById = () => ({ session: async () => shippedForDeliver });
    const delivered = await orderService.deliverOrder(shippedForDeliver._id.toString());
    assert.equal(delivered.status, 'delivered');

    // 5. Pending cancelOrder (pending -> cancelled)
    const pendingForCancel = makeOrder('pending');
    Order.findById = async () => pendingForCancel;
    Order.findOneAndUpdate = async (_filter, update, opts) => {
      assert.ok(opts && opts.session, 'Expected MongoDB session on pending cancelOrder');
      return { ...pendingForCancel, ...update.$set };
    };
    const cancelled = await orderService.cancelOrder(
      pendingForCancel._id.toString(),
      { _id: new mongoose.Types.ObjectId(customerId), role: 'customer' },
      'Changed my mind'
    );
    assert.equal(cancelled.status, 'cancelled');

    // Verify all 5 transactions committed and enqueued 5 durable outbox events
    assert.equal(sessionsLog.length, 5);
    assert.ok(sessionsLog.every((s) => s.committed && !s.aborted && s.ended));
    assert.equal(committedOutbox.length, 5);

    // Invalid transition still rejected with 400 and aborted
    const invalidOrder = makeOrder('pending');
    Order.findById = () => ({ session: async () => invalidOrder });
    await assert.rejects(
      () => orderService.deliverOrder(invalidOrder._id.toString()),
      (err) => err.statusCode === 400
    );
    assert.equal(sessionsLog[5].aborted, true);
    assert.equal(committedOutbox.length, 5);

    // Drain non-blocking setImmediate workers cleanly before afterEach
    await new Promise((resolve) => setTimeout(resolve, 40));
    assert.ok(committedOutbox.every((e) => e.status === 'completed'));
  });

  it('uses a transaction in updateProduct ONLY when stock crosses low/out-of-stock thresholds', async () => {
    const prodId = new mongoose.Types.ObjectId();

    // Case A: Non-alertable update (description only) -> NO transaction started
    const productA = {
      _id: prodId,
      name: 'Tailored Coat',
      slug: 'tailored-coat',
      description: 'Old',
      variants: [{ sku: 'COAT-M-BLK', size: 'M', color: 'Black', price: 2000, stock: 12 }],
      discount: null,
      async save(opts) {
        assert.equal(opts, undefined, 'Should not pass session when no outbox event is needed');
        return this;
      },
      async populate() { return this; },
      toObject() { return { ...this }; },
    };
    Product.findById = async () => productA;

    await productService.updateProduct(prodId.toString(), { description: 'Updated description' });
    assert.equal(sessionsLog.length, 0);
    assert.equal(committedOutbox.length, 0);

    // Case B: Stock crosses threshold (12 -> 3, Low Stock) -> atomic transaction started & committed
    const productB = {
      _id: prodId,
      name: 'Tailored Coat',
      slug: 'tailored-coat',
      description: 'Updated description',
      variants: [{ sku: 'COAT-M-BLK', size: 'M', color: 'Black', price: 2000, stock: 12 }],
      discount: null,
      async save({ session } = {}) {
        assert.ok(session, 'Expected session when inventory threshold is crossed');
        return this;
      },
      async populate() { return this; },
      toObject() { return { ...this }; },
    };
    Product.findById = async () => productB;

    await productService.updateProduct(prodId.toString(), {
      variants: [{ sku: 'COAT-M-BLK', size: 'M', color: 'Black', price: 2000, stock: 3 }],
    });

    assert.equal(sessionsLog.length, 1);
    assert.equal(sessionsLog[0].committed, true);
    assert.equal(committedOutbox.length, 1);
    assert.equal(committedOutbox[0].eventType, 'inventory_transitions');

    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.equal(committedOutbox[0].status, 'completed');
    assert.equal(notifRecords.length, 1);
    assert.equal(notifRecords[0].type, 'admin_low_stock');
  });
});
