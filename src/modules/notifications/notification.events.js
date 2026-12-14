const NOTIFICATION_AUDIENCES = ['customer', 'admin'];

const NOTIFICATION_TYPES = [
  // Customer order lifecycle
  'order_placed',
  'order_approved',
  'order_rejected',
  'order_processing',
  'order_shipped',
  'order_delivered',
  'order_cancelled',
  // Admin operational events
  'admin_new_order',
  'admin_order_cancelled',
  'admin_new_customer',
  'admin_low_stock',
  'admin_out_of_stock',
];

const SOCKET_EVENTS = {
  NOTIFICATION_NEW: 'notification:new',
  NOTIFICATION_READ: 'notification:read',
  NOTIFICATION_READ_ALL: 'notification:read-all',
  NOTIFICATION_DELETED: 'notification:deleted',
  NOTIFICATION_UNREAD_COUNT: 'notification:unread-count',
};

const ADMINS_ROOM = 'admins';
const LOW_STOCK_THRESHOLD = 5;

const getUserRoom = (userId) => `user:${userId.toString()}`;

const sanitizeInternalLink = (link) => {
  if (typeof link !== 'string') return null;
  const trimmed = link.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  return trimmed;
};

const serializeNotification = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: plain._id ? plain._id.toString() : String(plain.id || ''),
    audience: plain.audience,
    type: plain.type,
    title: plain.title,
    message: plain.message,
    titleKey: plain.titleKey || null,
    messageKey: plain.messageKey || null,
    variables: plain.variables || {},
    data: plain.data || {},
    link: plain.link || null,
    isRead: Boolean(plain.isRead),
    readAt: plain.readAt || null,
    createdAt: plain.createdAt || null,
    updatedAt: plain.updatedAt || null,
  };
};

module.exports = {
  NOTIFICATION_AUDIENCES,
  NOTIFICATION_TYPES,
  SOCKET_EVENTS,
  ADMINS_ROOM,
  LOW_STOCK_THRESHOLD,
  getUserRoom,
  sanitizeInternalLink,
  serializeNotification,
};
