export type NotificationAudience = "customer" | "admin";

export type KnownNotificationType =
  | "order_placed"
  | "order_approved"
  | "order_rejected"
  | "order_processing"
  | "order_shipped"
  | "order_delivered"
  | "order_cancelled"
  | "admin_new_order"
  | "admin_order_cancelled"
  | "admin_new_customer"
  | "admin_low_stock"
  | "admin_out_of_stock";

export interface AppNotification {
  id: string;
  audience: NotificationAudience;
  type: KnownNotificationType | (string & {});
  title: string;
  message: string;
  titleKey: string | null;
  messageKey: string | null;
  variables: Record<string, string | number>;
  data: Record<string, unknown>;
  link: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface NotificationPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationsListResponse {
  notifications: AppNotification[];
  unreadCount: number;
  pagination: NotificationPagination;
}

export interface NotificationUnreadCountResponse {
  unreadCount: number;
}

export interface MarkNotificationReadResponse {
  notification: AppNotification;
  unreadCount: number;
}

export interface MarkAllNotificationsReadResponse {
  modifiedCount: number;
  unreadCount: number;
}

export interface DeleteNotificationResponse {
  deletedId: string;
  unreadCount: number;
}

export interface ClearNotificationsResponse {
  deletedCount: number;
  unreadCount: number;
}

export type NotificationFilter = "all" | "unread" | "read";

export interface FetchNotificationsQuery {
  page?: number;
  limit?: number;
  isRead?: boolean;
}

export const SOCKET_NOTIFICATION_EVENTS = {
  NOTIFICATION_NEW: "notification:new",
  NOTIFICATION_READ: "notification:read",
  NOTIFICATION_READ_ALL: "notification:read-all",
  NOTIFICATION_DELETED: "notification:deleted",
  NOTIFICATION_UNREAD_COUNT: "notification:unread-count",
} as const;

export interface SocketNotificationNewPayload {
  notification: AppNotification;
}

export interface SocketNotificationReadPayload {
  notificationId: string;
  readAt: string;
}

export interface SocketNotificationReadAllPayload {
  readAt: string;
}

export interface SocketNotificationDeletedPayload {
  notificationId?: string;
  clearedAll?: boolean;
}

export interface SocketNotificationUnreadCountPayload {
  unreadCount: number;
}
