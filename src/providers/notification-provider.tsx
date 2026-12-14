"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { reconcileNotifications } from "@/lib/notifications";
import { useSocket } from "@/providers/socket-provider";
import {
  clearAllNotificationsApi,
  deleteNotificationApi,
  fetchNotificationsApi,
  fetchUnreadCountApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from "@/services/notification.service";
import { isApiError } from "@/types/api";
import {
  SOCKET_NOTIFICATION_EVENTS,
  type AppNotification,
  type NotificationFilter,
  type SocketNotificationDeletedPayload,
  type SocketNotificationNewPayload,
  type SocketNotificationReadAllPayload,
  type SocketNotificationReadPayload,
  type SocketNotificationUnreadCountPayload,
} from "@/types/notification";

const DEFAULT_PAGE_LIMIT = 20;

interface ScopedNotificationState {
  userId: string | null;
  notifications: AppNotification[];
  unreadCount: number;
  page: number;
  totalPages: number;
  total: number;
  filter: NotificationFilter;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
}

const EMPTY_STATE: ScopedNotificationState = {
  userId: null,
  notifications: [],
  unreadCount: 0,
  page: 1,
  totalPages: 1,
  total: 0,
  filter: "all",
  isLoading: false,
  isLoadingMore: false,
  error: null,
};

export interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  total: number;
  page: number;
  totalPages: number;
  filter: NotificationFilter;
  isLoading: boolean;
  isLoadingMore: boolean;
  isConnected: boolean;
  error: string | null;
  hasMore: boolean;
  setFilter: (nextFilter: NotificationFilter) => void;
  fetchNotifications: (options?: {
    filter?: NotificationFilter;
    page?: number;
    limit?: number;
    silent?: boolean;
  }) => Promise<void>;
  fetchMore: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

function filterToQueryIsRead(filter: NotificationFilter): boolean | undefined {
  if (filter === "unread") return false;
  if (filter === "read") return true;
  return undefined;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isInitialized } = useAuth();
  const { isConnected, subscribe, onReconnect } = useSocket();

  const activeUserId = isAuthenticated && user?.id ? user.id : null;
  const activeUserIdRef = useRef<string | null>(activeUserId);
  const requestSeqRef = useRef(0);

  const [state, setState] = useState<ScopedNotificationState>(EMPTY_STATE);
  const stateRef = useRef(state);

  useEffect(() => {
    activeUserIdRef.current = activeUserId;
  }, [activeUserId]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Derive scoped state synchronously so switching accounts or logging out NEVER
  // exposes the previous user's notifications for even a single render frame.
  const effectiveState =
    activeUserId && state.userId === activeUserId ? state : EMPTY_STATE;

  const fetchNotifications = useCallback(
    async (options?: {
      filter?: NotificationFilter;
      page?: number;
      limit?: number;
      silent?: boolean;
    }) => {
      const targetUserId = activeUserIdRef.current;
      if (!targetUserId) return;

      const nextFilter =
        options?.filter ??
        (stateRef.current.userId === targetUserId
          ? stateRef.current.filter
          : "all");
      const nextPage = options?.page ?? 1;
      const limit = options?.limit ?? DEFAULT_PAGE_LIMIT;
      const seq = ++requestSeqRef.current;

      if (!options?.silent) {
        setState((prev) => ({
          ...(prev.userId === targetUserId ? prev : EMPTY_STATE),
          userId: targetUserId,
          filter: nextFilter,
          isLoading: nextPage === 1,
          isLoadingMore: nextPage > 1,
          error: null,
        }));
      }

      try {
        const result = await fetchNotificationsApi({
          page: nextPage,
          limit,
          isRead: filterToQueryIsRead(nextFilter),
        });

        // Guard against stale responses after logout or user switch
        if (
          activeUserIdRef.current !== targetUserId ||
          requestSeqRef.current !== seq
        ) {
          return;
        }

        setState((prev) => {
          const sameContext =
            prev.userId === targetUserId && prev.filter === nextFilter;
          const mergedList =
            nextPage === 1
              ? result.notifications
              : reconcileNotifications(
                  sameContext ? prev.notifications : [],
                  result.notifications,
                );

          return {
            userId: targetUserId,
            notifications: mergedList,
            unreadCount: result.unreadCount,
            page: result.pagination.page,
            totalPages: result.pagination.totalPages,
            total: result.pagination.total,
            filter: nextFilter,
            isLoading: false,
            isLoadingMore: false,
            error: null,
          };
        });
      } catch (err) {
        if (
          activeUserIdRef.current !== targetUserId ||
          requestSeqRef.current !== seq
        ) {
          return;
        }
        const message = isApiError(err)
          ? err.message
          : "Unable to load notifications right now.";
        setState((prev) => ({
          ...(prev.userId === targetUserId ? prev : EMPTY_STATE),
          userId: targetUserId,
          filter: nextFilter,
          isLoading: false,
          isLoadingMore: false,
          error: message,
        }));
      }
    },
    [],
  );

  const refreshUnreadCount = useCallback(async () => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;

    try {
      const count = await fetchUnreadCountApi();
      if (activeUserIdRef.current !== targetUserId) return;
      setState((prev) => ({
        ...(prev.userId === targetUserId ? prev : EMPTY_STATE),
        userId: targetUserId,
        unreadCount: count,
      }));
    } catch {
      // Keep existing count on transient background refresh error
    }
  }, []);

  // Hydrate initial notifications when an authenticated user session becomes active
  useEffect(() => {
    if (!isInitialized) return;
    if (!activeUserId) {
      requestSeqRef.current += 1;
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchNotifications({ filter: "all", page: 1 });
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeUserId, isInitialized, fetchNotifications]);

  // Recover missed notifications automatically after Socket.IO reconnects
  useEffect(() => {
    if (!activeUserId) return;
    return onReconnect(() => {
      const currentFilter =
        stateRef.current.userId === activeUserId
          ? stateRef.current.filter
          : "all";
      void fetchNotifications({ filter: currentFilter, page: 1, silent: true });
    });
  }, [activeUserId, onReconnect, fetchNotifications]);

  // Real-time Socket.IO event reconciliation
  useEffect(() => {
    if (!activeUserId) return;

    const unsubNew = subscribe<SocketNotificationNewPayload>(
      SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW,
      (payload) => {
        if (!payload?.notification || activeUserIdRef.current !== activeUserId) {
          return;
        }
        const incoming = payload.notification;
        setState((prev) => {
          const base = prev.userId === activeUserId ? prev : { ...EMPTY_STATE, userId: activeUserId };
          const alreadyExists = base.notifications.some((n) => n.id === incoming.id);
          const matchesFilter =
            base.filter === "all" ||
            (base.filter === "unread" && !incoming.isRead) ||
            (base.filter === "read" && incoming.isRead);

          const nextNotifications = matchesFilter
            ? reconcileNotifications(base.notifications, [incoming])
            : base.notifications;

          return {
            ...base,
            notifications: nextNotifications,
            total: !alreadyExists && matchesFilter ? base.total + 1 : base.total,
          };
        });
      },
    );

    const unsubRead = subscribe<SocketNotificationReadPayload>(
      SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_READ,
      (payload) => {
        if (!payload?.notificationId || activeUserIdRef.current !== activeUserId) {
          return;
        }
        setState((prev) => {
          if (prev.userId !== activeUserId) return prev;
          const updated = prev.notifications.map((item) =>
            item.id === payload.notificationId
              ? { ...item, isRead: true, readAt: payload.readAt || new Date().toISOString() }
              : item,
          );
          return {
            ...prev,
            notifications:
              prev.filter === "unread"
                ? updated.filter((item) => !item.isRead)
                : updated,
          };
        });
      },
    );

    const unsubReadAll = subscribe<SocketNotificationReadAllPayload>(
      SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_READ_ALL,
      (payload) => {
        if (activeUserIdRef.current !== activeUserId) return;
        const readAt = payload?.readAt || new Date().toISOString();
        setState((prev) => {
          if (prev.userId !== activeUserId) return prev;
          const updated = prev.notifications.map((item) =>
            item.isRead ? item : { ...item, isRead: true, readAt },
          );
          return {
            ...prev,
            notifications: prev.filter === "unread" ? [] : updated,
            unreadCount: 0,
          };
        });
      },
    );

    const unsubDeleted = subscribe<SocketNotificationDeletedPayload>(
      SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_DELETED,
      (payload) => {
        if (activeUserIdRef.current !== activeUserId) return;
        setState((prev) => {
          if (prev.userId !== activeUserId) return prev;
          if (payload?.clearedAll) {
            return {
              ...prev,
              notifications: [],
              unreadCount: 0,
              total: 0,
              page: 1,
              totalPages: 1,
            };
          }
          if (!payload?.notificationId) return prev;
          const next = prev.notifications.filter(
            (item) => item.id !== payload.notificationId,
          );
          return {
            ...prev,
            notifications: next,
            total: Math.max(0, prev.total - (prev.notifications.length - next.length)),
          };
        });
      },
    );

    const unsubUnread = subscribe<SocketNotificationUnreadCountPayload>(
      SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_UNREAD_COUNT,
      (payload) => {
        if (
          typeof payload?.unreadCount !== "number" ||
          activeUserIdRef.current !== activeUserId
        ) {
          return;
        }
        setState((prev) => ({
          ...(prev.userId === activeUserId ? prev : EMPTY_STATE),
          userId: activeUserId,
          unreadCount: Math.max(0, payload.unreadCount),
        }));
      },
    );

    return () => {
      unsubNew();
      unsubRead();
      unsubReadAll();
      unsubDeleted();
      unsubUnread();
    };
  }, [activeUserId, subscribe]);

  const setFilter = useCallback(
    (nextFilter: NotificationFilter) => {
      void fetchNotifications({ filter: nextFilter, page: 1 });
    },
    [fetchNotifications],
  );

  const fetchMore = useCallback(async () => {
    const current = stateRef.current;
    if (
      !activeUserIdRef.current ||
      current.userId !== activeUserIdRef.current ||
      current.isLoading ||
      current.isLoadingMore ||
      current.page >= current.totalPages
    ) {
      return;
    }
    await fetchNotifications({
      filter: current.filter,
      page: current.page + 1,
    });
  }, [fetchNotifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;

    const snapshot = stateRef.current;
    const targetItem = snapshot.notifications.find((n) => n.id === notificationId);
    if (targetItem?.isRead) return;

    const optimisticReadAt = new Date().toISOString();
    setState((prev) => {
      if (prev.userId !== targetUserId) return prev;
      const updated = prev.notifications.map((item) =>
        item.id === notificationId
          ? { ...item, isRead: true, readAt: optimisticReadAt }
          : item,
      );
      return {
        ...prev,
        notifications:
          prev.filter === "unread"
            ? updated.filter((item) => !item.isRead)
            : updated,
        unreadCount: Math.max(0, prev.unreadCount - 1),
      };
    });

    try {
      const result = await markNotificationReadApi(notificationId);
      if (activeUserIdRef.current !== targetUserId) return;
      setState((prev) => {
        if (prev.userId !== targetUserId) return prev;
        const updated = prev.notifications.map((item) =>
          item.id === notificationId ? result.notification : item,
        );
        return {
          ...prev,
          notifications:
            prev.filter === "unread"
              ? updated.filter((item) => !item.isRead)
              : updated,
          unreadCount: result.unreadCount,
        };
      });
    } catch (error) {
      if (activeUserIdRef.current === targetUserId) {
        setState(snapshot);
      }
      throw error;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;

    const snapshot = stateRef.current;
    const now = new Date().toISOString();
    setState((prev) => {
      if (prev.userId !== targetUserId) return prev;
      const updated = prev.notifications.map((item) =>
        item.isRead ? item : { ...item, isRead: true, readAt: now },
      );
      return {
        ...prev,
        notifications: prev.filter === "unread" ? [] : updated,
        unreadCount: 0,
      };
    });

    try {
      const result = await markAllNotificationsReadApi();
      if (activeUserIdRef.current !== targetUserId) return;
      setState((prev) =>
        prev.userId === targetUserId
          ? { ...prev, unreadCount: result.unreadCount }
          : prev,
      );
    } catch (error) {
      if (activeUserIdRef.current === targetUserId) {
        setState(snapshot);
      }
      throw error;
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string) => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;

    const snapshot = stateRef.current;
    const targetItem = snapshot.notifications.find((n) => n.id === notificationId);

    setState((prev) => {
      if (prev.userId !== targetUserId) return prev;
      return {
        ...prev,
        notifications: prev.notifications.filter((n) => n.id !== notificationId),
        unreadCount:
          targetItem && !targetItem.isRead
            ? Math.max(0, prev.unreadCount - 1)
            : prev.unreadCount,
        total: Math.max(0, prev.total - 1),
      };
    });

    try {
      const result = await deleteNotificationApi(notificationId);
      if (activeUserIdRef.current !== targetUserId) return;
      setState((prev) =>
        prev.userId === targetUserId
          ? { ...prev, unreadCount: result.unreadCount }
          : prev,
      );
    } catch (error) {
      if (activeUserIdRef.current === targetUserId) {
        setState(snapshot);
      }
      throw error;
    }
  }, []);

  const clearNotifications = useCallback(async () => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;

    const snapshot = stateRef.current;
    setState((prev) =>
      prev.userId === targetUserId
        ? {
            ...prev,
            notifications: [],
            unreadCount: 0,
            total: 0,
            page: 1,
            totalPages: 1,
          }
        : prev,
    );

    try {
      const result = await clearAllNotificationsApi();
      if (activeUserIdRef.current !== targetUserId) return;
      setState((prev) =>
        prev.userId === targetUserId
          ? { ...prev, unreadCount: result.unreadCount }
          : prev,
      );
    } catch (error) {
      if (activeUserIdRef.current === targetUserId) {
        setState(snapshot);
      }
      throw error;
    }
  }, []);

  const hasMore =
    effectiveState.page < effectiveState.totalPages &&
    effectiveState.notifications.length > 0;

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications: effectiveState.notifications,
      unreadCount: effectiveState.unreadCount,
      total: effectiveState.total,
      page: effectiveState.page,
      totalPages: effectiveState.totalPages,
      filter: effectiveState.filter,
      isLoading: effectiveState.isLoading,
      isLoadingMore: effectiveState.isLoadingMore,
      isConnected,
      error: effectiveState.error,
      hasMore,
      setFilter,
      fetchNotifications,
      fetchMore,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearNotifications,
      refreshUnreadCount,
    }),
    [
      effectiveState,
      isConnected,
      hasMore,
      setFilter,
      fetchNotifications,
      fetchMore,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearNotifications,
      refreshUnreadCount,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider",
    );
  }
  return context;
}
