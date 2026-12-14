import { API_ENDPOINTS } from "@/constants/api";
import { apiClient } from "@/lib/api-client";
import type { BackendApiResponse } from "@/types/api";
import type {
  AppNotification,
  ClearNotificationsResponse,
  DeleteNotificationResponse,
  FetchNotificationsQuery,
  MarkAllNotificationsReadResponse,
  MarkNotificationReadResponse,
  NotificationsListResponse,
  NotificationUnreadCountResponse,
} from "@/types/notification";

function normalizeNotification(raw: AppNotification): AppNotification {
  return {
    id: String(raw.id ?? ""),
    audience: raw.audience === "admin" ? "admin" : "customer",
    type: String(raw.type ?? "unknown"),
    title: String(raw.title ?? ""),
    message: String(raw.message ?? ""),
    titleKey: typeof raw.titleKey === "string" && raw.titleKey.trim() ? raw.titleKey : null,
    messageKey:
      typeof raw.messageKey === "string" && raw.messageKey.trim()
        ? raw.messageKey
        : null,
    variables:
      raw.variables && typeof raw.variables === "object" ? raw.variables : {},
    data: raw.data && typeof raw.data === "object" ? raw.data : {},
    link: typeof raw.link === "string" ? raw.link : null,
    isRead: Boolean(raw.isRead),
    readAt: raw.readAt ? String(raw.readAt) : null,
    createdAt: raw.createdAt ? String(raw.createdAt) : null,
    updatedAt: raw.updatedAt ? String(raw.updatedAt) : null,
  };
}

export async function fetchNotificationsApi(
  query: FetchNotificationsQuery = {},
): Promise<NotificationsListResponse> {
  const response = await apiClient.get<
    BackendApiResponse<NotificationsListResponse>
  >(API_ENDPOINTS.notifications.list, {
    params: {
      page: query.page,
      limit: query.limit,
      isRead: query.isRead,
    },
  });

  const data = response.data;
  return {
    notifications: Array.isArray(data?.notifications)
      ? data.notifications.map(normalizeNotification)
      : [],
    unreadCount:
      typeof data?.unreadCount === "number" ? Math.max(0, data.unreadCount) : 0,
    pagination: data?.pagination ?? {
      total: 0,
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      totalPages: 1,
    },
  };
}

export async function fetchUnreadCountApi(): Promise<number> {
  const response = await apiClient.get<
    BackendApiResponse<NotificationUnreadCountResponse>
  >(API_ENDPOINTS.notifications.unreadCount);
  const count = response.data?.unreadCount;
  return typeof count === "number" ? Math.max(0, count) : 0;
}

export async function markNotificationReadApi(
  notificationId: string,
): Promise<MarkNotificationReadResponse> {
  const response = await apiClient.patch<
    BackendApiResponse<MarkNotificationReadResponse>
  >(API_ENDPOINTS.notifications.markAsRead(notificationId));
  if (!response.data) {
    throw new Error("Missing notification response data");
  }
  return {
    notification: normalizeNotification(response.data.notification),
    unreadCount: Math.max(0, Number(response.data.unreadCount ?? 0)),
  };
}

export async function markAllNotificationsReadApi(): Promise<MarkAllNotificationsReadResponse> {
  const response = await apiClient.patch<
    BackendApiResponse<MarkAllNotificationsReadResponse>
  >(API_ENDPOINTS.notifications.markAllAsRead);
  return {
    modifiedCount: Math.max(0, Number(response.data?.modifiedCount ?? 0)),
    unreadCount: Math.max(0, Number(response.data?.unreadCount ?? 0)),
  };
}

export async function deleteNotificationApi(
  notificationId: string,
): Promise<DeleteNotificationResponse> {
  const response = await apiClient.delete<
    BackendApiResponse<DeleteNotificationResponse>
  >(API_ENDPOINTS.notifications.deleteOne(notificationId));
  return {
    deletedId: String(response.data?.deletedId ?? notificationId),
    unreadCount: Math.max(0, Number(response.data?.unreadCount ?? 0)),
  };
}

export async function clearAllNotificationsApi(): Promise<ClearNotificationsResponse> {
  const response = await apiClient.delete<
    BackendApiResponse<ClearNotificationsResponse>
  >(API_ENDPOINTS.notifications.clearAll);
  return {
    deletedCount: Math.max(0, Number(response.data?.deletedCount ?? 0)),
    unreadCount: Math.max(0, Number(response.data?.unreadCount ?? 0)),
  };
}
