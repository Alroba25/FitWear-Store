const mongoose = require('mongoose');
const Notification = require('./notification.model');
const User = require('../users/user.model');
const {
  LOW_STOCK_THRESHOLD,
  SOCKET_EVENTS,
  sanitizeInternalLink,
  serializeNotification,
} = require('./notification.events');
const { emitToUser } = require('../../config/socket');

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const ensureValidObjectId = (id, label = 'ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const getUnreadCount = async (userId) => {
  ensureValidObjectId(userId, 'user ID');
  return Notification.countDocuments({ recipient: userId, isRead: false });
};

/**
 * Persists a single notification for a recipient with optional dedupeKey protection,
 * then emits `notification:new` and `notification:unread-count` to that user's personal room.
 */
const createNotificationForUser = async ({
  recipientId,
  audience,
  type,
  title,
  message,
  titleKey = null,
  messageKey = null,
  variables = {},
  data = {},
  link = null,
  dedupeKey = undefined,
}) => {
  ensureValidObjectId(recipientId, 'recipient ID');

  if (dedupeKey) {
    const existing = await Notification.findOne({
      recipient: recipientId,
      dedupeKey,
    }).lean();
    if (existing) {
      return {
        notification: serializeNotification(existing),
        created: false,
      };
    }
  }

  let doc;
  try {
    doc = await Notification.create({
      recipient: recipientId,
      audience,
      type,
      title,
      message,
      titleKey,
      messageKey,
      variables,
      data,
      link: sanitizeInternalLink(link),
      ...(dedupeKey ? { dedupeKey } : {}),
      isRead: false,
      readAt: null,
    });
  } catch (error) {
    if (error && error.code === 11000 && dedupeKey) {
      const existing = await Notification.findOne({
        recipient: recipientId,
        dedupeKey,
      }).lean();
      return {
        notification: serializeNotification(existing),
        created: false,
      };
    }
    throw error;
  }

  const serialized = serializeNotification(doc);
  const unreadCount = await getUnreadCount(recipientId);

  emitToUser(recipientId, SOCKET_EVENTS.NOTIFICATION_NEW, {
    notification: serialized,
  });
  emitToUser(recipientId, SOCKET_EVENTS.NOTIFICATION_UNREAD_COUNT, {
    unreadCount,
  });

  return {
    notification: serialized,
    created: true,
  };
};

/**
 * Resolves all active admin accounts in a single query (no N+1) and delivers
 * an individual persisted notification to each admin's personal room.
 */
const notifyAllActiveAdmins = async ({
  type,
  title,
  message,
  titleKey = null,
  messageKey = null,
  variables = {},
  data = {},
  link = null,
  dedupeKey = undefined,
}) => {
  const activeAdmins = await User.find({ role: 'admin', isActive: true })
    .select('_id')
    .lean();

  if (!Array.isArray(activeAdmins) || activeAdmins.length === 0) {
    return [];
  }

  const results = await Promise.allSettled(
    activeAdmins.map((admin) =>
      createNotificationForUser({
        recipientId: admin._id,
        audience: 'admin',
        type,
        title,
        message,
        titleKey,
        messageKey,
        variables,
        data,
        link,
        dedupeKey,
      })
    )
  );

  const firstFailure = results.find((r) => r.status === 'rejected');
  if (firstFailure) {
    throw firstFailure.reason;
  }

  return results
    .filter((r) => r.status === 'fulfilled' && r.value.created)
    .map((r) => r.value.notification);
};

// ---------------------------------------------------------------------------
// REST Query & Mutation Operations (Strict Recipient Isolation)
// ---------------------------------------------------------------------------

const getUserNotifications = async (
  userId,
  { page = 1, limit = 20, isRead } = {}
) => {
  ensureValidObjectId(userId, 'user ID');

  const filter = { recipient: userId };
  if (typeof isRead === 'boolean') {
    filter.isRead = isRead;
  }

  const skip = (page - 1) * limit;
  const [docs, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return {
    notifications: docs.map(serializeNotification),
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const markNotificationAsRead = async (userId, notificationId) => {
  ensureValidObjectId(userId, 'user ID');
  ensureValidObjectId(notificationId, 'notification ID');

  const existing = await Notification.findOne({
    _id: notificationId,
    recipient: userId,
  });

  if (!existing) {
    throw createAppError('Notification not found', 404);
  }

  if (!existing.isRead) {
    existing.isRead = true;
    existing.readAt = new Date();
    await existing.save();
  }

  const serialized = serializeNotification(existing);
  const unreadCount = await getUnreadCount(userId);

  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_READ, {
    notificationId: serialized.id,
    readAt: serialized.readAt,
  });
  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_UNREAD_COUNT, { unreadCount });

  return { notification: serialized, unreadCount };
};

const markAllNotificationsAsRead = async (userId) => {
  ensureValidObjectId(userId, 'user ID');

  const now = new Date();
  const updateResult = await Notification.updateMany(
    { recipient: userId, isRead: false },
    { $set: { isRead: true, readAt: now } }
  );

  const modifiedCount =
    updateResult && typeof updateResult.modifiedCount === 'number'
      ? updateResult.modifiedCount
      : 0;

  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_READ_ALL, { readAt: now });
  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_UNREAD_COUNT, {
    unreadCount: 0,
  });

  return { modifiedCount, unreadCount: 0 };
};

const deleteNotification = async (userId, notificationId) => {
  ensureValidObjectId(userId, 'user ID');
  ensureValidObjectId(notificationId, 'notification ID');

  const deleted = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: userId,
  }).lean();

  if (!deleted) {
    throw createAppError('Notification not found', 404);
  }

  const unreadCount = await getUnreadCount(userId);
  const deletedId = deleted._id.toString();

  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_DELETED, {
    notificationId: deletedId,
  });
  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_UNREAD_COUNT, { unreadCount });

  return { deletedId, unreadCount };
};

const clearUserNotifications = async (userId) => {
  ensureValidObjectId(userId, 'user ID');

  const result = await Notification.deleteMany({ recipient: userId });
  const deletedCount =
    result && typeof result.deletedCount === 'number' ? result.deletedCount : 0;

  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_DELETED, { clearedAll: true });
  emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_UNREAD_COUNT, {
    unreadCount: 0,
  });

  return { deletedCount, unreadCount: 0 };
};

// ---------------------------------------------------------------------------
// Automatic Domain Event Notification Generators (Post-Commit Safe)
// ---------------------------------------------------------------------------

const ORDER_STATUS_NOTIFICATION_META = {
  approved: {
    type: 'order_approved',
    titleKey: 'notifications.orderApproved.title',
    messageKey: 'notifications.orderApproved.message',
    title: 'Order Approved',
    message: (orderNumber) =>
      `Your order ${orderNumber} has been approved and stock is reserved.`,
  },
  rejected: {
    type: 'order_rejected',
    titleKey: 'notifications.orderRejected.title',
    messageKey: 'notifications.orderRejected.message',
    title: 'Order Rejected',
    message: (orderNumber) =>
      `Your order ${orderNumber} could not be approved.`,
  },
  processing: {
    type: 'order_processing',
    titleKey: 'notifications.orderProcessing.title',
    messageKey: 'notifications.orderProcessing.message',
    title: 'Order Processing',
    message: (orderNumber) =>
      `Your order ${orderNumber} is now being prepared for dispatch.`,
  },
  shipped: {
    type: 'order_shipped',
    titleKey: 'notifications.orderShipped.title',
    messageKey: 'notifications.orderShipped.message',
    title: 'Order Shipped',
    message: (orderNumber) =>
      `Your order ${orderNumber} has been handed over for delivery.`,
  },
  delivered: {
    type: 'order_delivered',
    titleKey: 'notifications.orderDelivered.title',
    messageKey: 'notifications.orderDelivered.message',
    title: 'Order Delivered',
    message: (orderNumber) =>
      `Your order ${orderNumber} has been delivered.`,
  },
};

const extractOrderOwnerId = (order) =>
  order.user && order.user._id
    ? order.user._id.toString()
    : order.user.toString();

const notifyOrderPlaced = async (order) => {
  if (!order || !order._id) return;
  const orderId = order._id.toString();
  const orderNumber = order.orderNumber;
  const customerId = extractOrderOwnerId(order);

  const results = await Promise.allSettled([
    createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_placed',
      title: 'Order Placed',
      message: `Your order ${orderNumber} has been received and is awaiting review.`,
      titleKey: 'notifications.orderPlaced.title',
      messageKey: 'notifications.orderPlaced.message',
      variables: { orderNumber, totalPrice: order.totalPrice },
      data: { orderId, orderNumber, status: 'pending' },
      link: `/account/orders/${orderId}`,
      dedupeKey: `order_placed:${orderId}`,
    }),
    notifyAllActiveAdmins({
      type: 'admin_new_order',
      title: 'New Customer Order',
      message: `New order ${orderNumber} placed (${order.totalPrice} EGP).`,
      titleKey: 'notifications.adminNewOrder.title',
      messageKey: 'notifications.adminNewOrder.message',
      variables: { orderNumber, totalPrice: order.totalPrice },
      data: { orderId, orderNumber, totalPrice: order.totalPrice },
      link: `/admin/orders/${orderId}`,
      dedupeKey: `admin_new_order:${orderId}`,
    }),
  ]);

  const firstFailure = results.find((r) => r.status === 'rejected');
  if (firstFailure) {
    throw firstFailure.reason;
  }
};

const notifyOrderStatusChanged = async (order, nextStatus) => {
  if (!order || !order._id) return;
  const meta = ORDER_STATUS_NOTIFICATION_META[nextStatus];
  if (!meta) return;

  const orderId = order._id.toString();
  const orderNumber = order.orderNumber;
  const customerId = extractOrderOwnerId(order);

  await createNotificationForUser({
    recipientId: customerId,
    audience: 'customer',
    type: meta.type,
    title: meta.title,
    message: meta.message(orderNumber),
    titleKey: meta.titleKey,
    messageKey: meta.messageKey,
    variables: { orderNumber },
    data: { orderId, orderNumber, status: nextStatus },
    link: `/account/orders/${orderId}`,
    dedupeKey: `${meta.type}:${orderId}`,
  });
};

const notifyOrderCancelled = async (order, cancelledByRole) => {
  if (!order || !order._id) return;
  const orderId = order._id.toString();
  const orderNumber = order.orderNumber;
  const customerId = extractOrderOwnerId(order);

  const tasks = [
    createNotificationForUser({
      recipientId: customerId,
      audience: 'customer',
      type: 'order_cancelled',
      title: 'Order Cancelled',
      message: `Order ${orderNumber} has been cancelled.`,
      titleKey: 'notifications.orderCancelled.title',
      messageKey: 'notifications.orderCancelled.message',
      variables: { orderNumber },
      data: { orderId, orderNumber, status: 'cancelled' },
      link: `/account/orders/${orderId}`,
      dedupeKey: `order_cancelled:${orderId}`,
    }),
  ];

  if (cancelledByRole !== 'admin') {
    tasks.push(
      notifyAllActiveAdmins({
        type: 'admin_order_cancelled',
        title: 'Customer Cancelled Order',
        message: `Order ${orderNumber} was cancelled by the customer.`,
        titleKey: 'notifications.adminOrderCancelled.title',
        messageKey: 'notifications.adminOrderCancelled.message',
        variables: { orderNumber },
        data: { orderId, orderNumber, status: 'cancelled' },
        link: `/admin/orders/${orderId}`,
        dedupeKey: `admin_order_cancelled:${orderId}`,
      })
    );
  }

  const results = await Promise.allSettled(tasks);
  const firstFailure = results.find((r) => r.status === 'rejected');
  if (firstFailure) {
    throw firstFailure.reason;
  }
};

const notifyNewCustomerRegistered = async (user) => {
  if (!user || !user.id) return;
  const userId = user.id.toString();

  await notifyAllActiveAdmins({
    type: 'admin_new_customer',
    title: 'New Customer Registered',
    message: `${user.name} created a new FitWear customer account.`,
    titleKey: 'notifications.adminNewCustomer.title',
    messageKey: 'notifications.adminNewCustomer.message',
    variables: { customerName: user.name },
    data: { userId },
    link: '/admin/customers',
    dedupeKey: `admin_new_customer:${userId}`,
  });
};

/**
 * Evaluates variant stock transitions and emits Admin alerts ONLY when a variant
 * crosses into Low Stock (1..LOW_STOCK_THRESHOLD) or Out of Stock (0).
 */
const notifyInventoryTransitions = async (transitions = []) => {
  if (!Array.isArray(transitions) || transitions.length === 0) return;

  const tasks = [];

  for (const item of transitions) {
    const { productId, productName, sku, previousStock, nextStock } = item;
    if (
      typeof previousStock !== 'number' ||
      typeof nextStock !== 'number' ||
      nextStock >= previousStock
    ) {
      continue;
    }

    const pid = productId.toString();
    const safeSku = String(sku || 'VARIANT');

    if (previousStock > 0 && nextStock === 0) {
      tasks.push(
        notifyAllActiveAdmins({
          type: 'admin_out_of_stock',
          title: 'Product Out of Stock',
          message: `${productName} (${safeSku}) is now out of stock.`,
          titleKey: 'notifications.adminOutOfStock.title',
          messageKey: 'notifications.adminOutOfStock.message',
          variables: { productName, sku: safeSku, stock: 0 },
          data: { productId: pid, sku: safeSku, stock: 0 },
          link: `/admin/products/${pid}/edit`,
          dedupeKey: `admin_out_of_stock:${pid}:${safeSku}:0`,
        })
      );
    } else if (
      previousStock > LOW_STOCK_THRESHOLD &&
      nextStock > 0 &&
      nextStock <= LOW_STOCK_THRESHOLD
    ) {
      tasks.push(
        notifyAllActiveAdmins({
          type: 'admin_low_stock',
          title: 'Low Inventory Alert',
          message: `${productName} (${safeSku}) has only ${nextStock} unit(s) remaining.`,
          titleKey: 'notifications.adminLowStock.title',
          messageKey: 'notifications.adminLowStock.message',
          variables: { productName, sku: safeSku, stock: nextStock },
          data: { productId: pid, sku: safeSku, stock: nextStock },
          link: `/admin/products/${pid}/edit`,
          dedupeKey: `admin_low_stock:${pid}:${safeSku}:${nextStock}`,
        })
      );
    }
  }

  if (tasks.length > 0) {
    const results = await Promise.allSettled(tasks);
    const firstFailure = results.find((r) => r.status === 'rejected');
    if (firstFailure) {
      throw firstFailure.reason;
    }
  }
};

module.exports = {
  getUnreadCount,
  createNotificationForUser,
  notifyAllActiveAdmins,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearUserNotifications,
  notifyOrderPlaced,
  notifyOrderStatusChanged,
  notifyOrderCancelled,
  notifyNewCustomerRegistered,
  notifyInventoryTransitions,
};
