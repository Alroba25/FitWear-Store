import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { API_ENDPOINTS } from "@/constants/api";
import { AR_DICTIONARY, EN_DICTIONARY } from "@/lib/i18n";
import {
  formatRelativeNotificationTime,
  formatUnreadBadge,
  getNotificationReference,
  reconcileNotifications,
  resolveNotificationCopy,
  sanitizeNotificationLink,
} from "@/lib/notifications";
import { SocketManager, type ManagedSocketLike } from "@/lib/socket-client";
import {
  clearAllNotificationsApi,
  deleteNotificationApi,
  fetchNotificationsApi,
  fetchUnreadCountApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from "@/services/notification.service";
import {
  SOCKET_NOTIFICATION_EVENTS,
  type AppNotification,
} from "@/types/notification";

interface FakeSocket extends ManagedSocketLike {
  url: string;
  disconnected: boolean;
  listeners: Map<string, Set<(...args: unknown[]) => void>>;
  trigger: (event: string, ...args: unknown[]) => void;
}

function createFakeSocket(url: string): FakeSocket {
  const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  const sock: FakeSocket = {
    url,
    connected: false,
    disconnected: false,
    listeners,
    on(event, listener) {
      let set = listeners.get(event);
      if (!set) {
        set = new Set();
        listeners.set(event, set);
      }
      set.add(listener);
      return sock;
    },
    off(event, listener) {
      const set = listeners.get(event);
      if (!set) return sock;
      if (listener) set.delete(listener);
      else set.clear();
      return sock;
    },
    disconnect() {
      sock.connected = false;
      sock.disconnected = true;
      return sock;
    },
    trigger(event, ...args) {
      if (event === "connect") sock.connected = true;
      if (event === "disconnect") sock.connected = false;
      const set = listeners.get(event);
      if (!set) return;
      for (const fn of [...set]) {
        fn(...args);
      }
    },
  };
  return sock;
}

function makeSampleNotification(
  overrides: Partial<AppNotification> = {},
): AppNotification {
  return {
    id: "notif-1",
    audience: "customer",
    type: "order_placed",
    title: "Order Placed",
    message: "Your order FW-20261214-AAAA1111 has been received.",
    titleKey: "notifications.orderPlaced.title",
    messageKey: "notifications.orderPlaced.message",
    variables: { orderNumber: "FW-20261214-AAAA1111", totalPrice: 2400 },
    data: { orderId: "order-1", orderNumber: "FW-20261214-AAAA1111" },
    link: "/account/orders/order-1",
    isRead: false,
    readAt: null,
    createdAt: "2026-12-14T18:00:00.000Z",
    updatedAt: "2026-12-14T18:00:00.000Z",
    ...overrides,
  };
}

describe("Phase 14.8 – Centralized SocketManager Lifecycle & Security", () => {
  it("connects only when authenticated, avoids duplicates, handles reconnect/errors, and isolates user switches", () => {
    const createdSockets: FakeSocket[] = [];
    const manager = new SocketManager({
      url: "http://localhost:5000",
      factory: (url) => {
        const sock = createFakeSocket(url);
        createdSockets.push(sock);
        return sock;
      },
    });

    // Guest: syncUser(null) must NOT open any socket
    manager.syncUser(null);
    assert.equal(createdSockets.length, 0);
    assert.equal(manager.getStatus().isConnected, false);

    // Subscribe handler twice (same reference) -> must NOT duplicate
    const received: unknown[] = [];
    const handler = (payload: unknown) => received.push(payload);
    const unsub1 = manager.subscribe(SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW, handler);
    manager.subscribe(SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW, handler);

    let reconnectCalls = 0;
    manager.onReconnect(() => {
      reconnectCalls += 1;
    });

    // Authenticate user-1
    manager.syncUser("user-1");
    assert.equal(createdSockets.length, 1);

    // Repeated syncUser("user-1") must NOT open a duplicate socket
    manager.syncUser("user-1");
    assert.equal(createdSockets.length, 1);

    const sock1 = createdSockets[0];
    sock1.trigger("connect");
    assert.equal(manager.getStatus().isConnected, true);
    assert.equal(reconnectCalls, 0);

    // Event delivered once (no duplicate listeners)
    sock1.trigger(SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW, { id: "n1" });
    assert.equal(received.length, 1);

    // Connection error handled safely
    sock1.trigger("connect_error", new Error("Temporary network timeout"));
    assert.equal(manager.getStatus().isConnected, false);
    assert.match(manager.getStatus().connectionError ?? "", /Temporary network timeout/);

    // Subsequent connect triggers reconnect recovery callback
    sock1.trigger("connect");
    assert.equal(manager.getStatus().isConnected, true);
    assert.equal(manager.getStatus().connectionError, null);
    assert.equal(reconnectCalls, 1);

    // Switch to user-2: disconnects sock1 and opens fresh sock2
    manager.syncUser("user-2");
    assert.equal(sock1.disconnected, true);
    assert.equal(createdSockets.length, 2);
    const sock2 = createdSockets[1];
    sock2.trigger("connect");
    sock2.trigger(SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW, { id: "n2" });
    assert.equal(received.length, 2);

    // Logout: disconnects sock2 cleanly
    unsub1();
    manager.syncUser(null);
    assert.equal(sock2.disconnected, true);
    assert.equal(manager.getStatus().activeUserId, null);
    assert.equal(manager.getStatus().isConnected, false);
  });
});

describe("Phase 14.8 – Notification REST Service & Credentials", () => {
  const originalFetch = globalThis.fetch;
  let calls: Array<{ url: string; method: string; credentials?: RequestCredentials }>;

  beforeEach(() => {
    calls = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = (init?.method ?? "GET").toUpperCase();
      calls.push({ url, method, credentials: init?.credentials });

      if (url.includes("/notifications/unread-count")) {
        return new Response(
          JSON.stringify({ success: true, data: { unreadCount: 4 } }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      if (url.includes("/notifications/read-all")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: { modifiedCount: 3, unreadCount: 0 },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      if (url.endsWith("/read")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              notification: makeSampleNotification({ isRead: true }),
              unreadCount: 2,
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      if (method === "DELETE" && url.includes("/notifications/notif-1")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: { deletedId: "notif-1", unreadCount: 1 },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      if (method === "DELETE" && url.endsWith("/notifications")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: { deletedCount: 2, unreadCount: 0 },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            notifications: [makeSampleNotification()],
            unreadCount: 1,
            pagination: { total: 1, page: 1, limit: 20, totalPages: 1 },
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }) as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("calls all verified Backend notification endpoints with credentials: include", async () => {
    const list = await fetchNotificationsApi({ page: 2, limit: 10, isRead: false });
    assert.equal(list.notifications.length, 1);
    assert.equal(list.unreadCount, 1);
    assert.match(calls[0].url, /\/notifications\?page=2&limit=10&isRead=false$/);
    assert.equal(calls[0].credentials, "include");

    const count = await fetchUnreadCountApi();
    assert.equal(count, 4);

    const readOne = await markNotificationReadApi("notif-1");
    assert.equal(readOne.notification.isRead, true);
    assert.equal(readOne.unreadCount, 2);

    const readAll = await markAllNotificationsReadApi();
    assert.equal(readAll.modifiedCount, 3);
    assert.equal(readAll.unreadCount, 0);

    const deleted = await deleteNotificationApi("notif-1");
    assert.equal(deleted.deletedId, "notif-1");

    const cleared = await clearAllNotificationsApi();
    assert.equal(cleared.deletedCount, 2);
    assert.equal(cleared.unreadCount, 0);

    assert.ok(calls.every((c) => c.credentials === "include"));
    assert.equal(API_ENDPOINTS.notifications.list, "/notifications");
  });
});

describe("Phase 14.8 – Localization, Badge Formatting, Deduplication & Safe Links", () => {
  it("formats unread badge cleanly including hidden 0 and 99+ cap", () => {
    assert.equal(formatUnreadBadge(0), null);
    assert.equal(formatUnreadBadge(-3), null);
    assert.equal(formatUnreadBadge(1), "1");
    assert.equal(formatUnreadBadge(99), "99");
    assert.equal(formatUnreadBadge(100), "99+");
    assert.equal(formatUnreadBadge(420), "99+");
  });

  it("sanitizes internal notification links and blocks external/unsafe schemes", () => {
    assert.equal(
      sanitizeNotificationLink("/account/orders/65f123"),
      "/account/orders/65f123",
    );
    assert.equal(sanitizeNotificationLink("https://evil.example/phish"), null);
    assert.equal(sanitizeNotificationLink("//evil.example/phish"), null);
    assert.equal(sanitizeNotificationLink("javascript:alert(1)"), null);
    assert.equal(sanitizeNotificationLink("/account\\orders"), null);
    assert.equal(sanitizeNotificationLink(null), null);
  });

  it("resolves dynamic EN & AR notification copy from Backend keys and handles unknown types safely", () => {
    const sample = makeSampleNotification();
    const enCopy = resolveNotificationCopy(sample, "en");
    const arCopy = resolveNotificationCopy(sample, "ar");

    assert.equal(enCopy.title, "Order Placed");
    assert.match(enCopy.message, /FW-20261214-AAAA1111/);
    assert.equal(arCopy.title, "تم استلام الطلب");
    assert.match(arCopy.message, /FW-20261214-AAAA1111/);
    assert.equal(getNotificationReference(sample), "FW-20261214-AAAA1111");

    // Unknown type/key falls back gracefully in both languages
    const unknown = makeSampleNotification({
      type: "future_custom_event",
      titleKey: "notifications.unknown.title",
      messageKey: "notifications.unknown.message",
      message: "Custom fallback message",
    });
    assert.equal(
      resolveNotificationCopy(unknown, "en").title,
      EN_DICTIONARY["notifications.fallback.title"],
    );
    assert.equal(
      resolveNotificationCopy(unknown, "ar").title,
      AR_DICTIONARY["notifications.fallback.title"],
    );
    assert.equal(
      resolveNotificationCopy(unknown, "ar").message,
      AR_DICTIONARY["notifications.fallback.message"],
    );
  });

  it("deduplicates and sorts notifications newest-first across Socket.IO and REST reconciliation", () => {
    const older = makeSampleNotification({
      id: "n-old",
      createdAt: "2026-12-14T10:00:00.000Z",
      isRead: false,
    });
    const newer = makeSampleNotification({
      id: "n-new",
      createdAt: "2026-12-14T12:00:00.000Z",
      isRead: false,
    });
    const updatedOlder = makeSampleNotification({
      id: "n-old",
      createdAt: "2026-12-14T10:00:00.000Z",
      isRead: true,
    });

    const merged = reconcileNotifications([older], [newer, updatedOlder]);
    assert.equal(merged.length, 2);
    assert.equal(merged[0].id, "n-new");
    assert.equal(merged[1].id, "n-old");
    assert.equal(merged[1].isRead, true);
  });

  it("formats relative notification timestamps in EN and AR", () => {
    const now = new Date("2026-12-14T18:00:00.000Z").getTime();
    assert.equal(
      formatRelativeNotificationTime("2026-12-14T17:59:40.000Z", "en", now),
      "Just now",
    );
    assert.equal(
      formatRelativeNotificationTime("2026-12-14T17:59:40.000Z", "ar", now),
      "الآن",
    );
    assert.equal(
      formatRelativeNotificationTime("2026-12-14T17:45:00.000Z", "en", now),
      "15m ago",
    );
    assert.equal(
      formatRelativeNotificationTime("2026-12-14T15:00:00.000Z", "ar", now),
      "منذ 3 س",
    );
  });

  it("verifies Provider, Bell, Header, Account Shell, and /account/notifications route wiring", () => {
    const root = process.cwd();
    const providerSrc = fs.readFileSync(
      path.join(root, "src/providers/notification-provider.tsx"),
      "utf8",
    );
    const bellSrc = fs.readFileSync(
      path.join(root, "src/features/notifications/components/notification-bell.tsx"),
      "utf8",
    );
    const headerSrc = fs.readFileSync(
      path.join(root, "src/components/layout/site-header.tsx"),
      "utf8",
    );
    const accountShellSrc = fs.readFileSync(
      path.join(root, "src/features/account/components/account-shell.tsx"),
      "utf8",
    );
    const pagePath = path.join(root, "src/app/account/notifications/page.tsx");

    assert.ok(fs.existsSync(pagePath), "Expected /account/notifications route");
    assert.match(providerSrc, /NOTIFICATION_NEW/);
    assert.match(providerSrc, /NOTIFICATION_READ/);
    assert.match(providerSrc, /NOTIFICATION_READ_ALL/);
    assert.match(providerSrc, /NOTIFICATION_DELETED/);
    assert.match(providerSrc, /NOTIFICATION_UNREAD_COUNT/);
    assert.match(providerSrc, /onReconnect/);
    assert.match(bellSrc, /sanitizeNotificationLink/);
    assert.match(bellSrc, /formatUnreadBadge/);
    assert.match(headerSrc, /NotificationBell/);
    assert.match(accountShellSrc, /\/account\/notifications/);
  });
});
