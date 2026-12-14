import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  formatUnreadBadge,
  matchesAdminTypeFilter,
  resolveAdminNotificationLink,
  resolveNotificationCopy,
} from "@/lib/notifications";
import { SocketManager, type ManagedSocketLike } from "@/lib/socket-client";
import {
  SOCKET_NOTIFICATION_EVENTS,
  type AppNotification,
} from "@/types/notification";

interface FakeSocket extends ManagedSocketLike {
  disconnected: boolean;
  trigger: (event: string, ...args: unknown[]) => void;
}

function createFakeSocket(): FakeSocket {
  const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  const sock: FakeSocket = {
    connected: false,
    disconnected: false,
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
      for (const fn of [...set]) fn(...args);
    },
  };
  return sock;
}

function makeAdminNotification(
  overrides: Partial<AppNotification>,
): AppNotification {
  return {
    id: "admin-notif-1",
    audience: "admin",
    type: "admin_new_order",
    title: "New Customer Order",
    message: "New order FW-20261214-9999 placed (3200 EGP).",
    titleKey: "notifications.adminNewOrder.title",
    messageKey: "notifications.adminNewOrder.message",
    variables: { orderNumber: "FW-20261214-9999", totalPrice: 3200 },
    data: { orderId: "65f000000000000000000001", orderNumber: "FW-20261214-9999" },
    link: "/admin/orders/65f000000000000000000001",
    isRead: false,
    readAt: null,
    createdAt: "2026-12-14T19:00:00.000Z",
    updatedAt: "2026-12-14T19:00:00.000Z",
    ...overrides,
  };
}

describe("Phase 14.9 – Admin Notification Destinations, Filters & Localization", () => {
  it("resolves safe Admin internal destinations for all 5 Admin notification types and blocks unsafe links", () => {
    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "admin_new_order",
          link: null,
          data: { orderId: "ord-123" },
        }),
      ),
      "/admin/orders/ord-123",
    );

    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "admin_order_cancelled",
          link: null,
          data: { orderId: "ord-456" },
        }),
      ),
      "/admin/orders/ord-456",
    );

    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "admin_low_stock",
          link: null,
          data: { productId: "prod-789" },
        }),
      ),
      "/admin/products/prod-789/edit",
    );

    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "admin_out_of_stock",
          link: null,
          data: { productId: "prod-999" },
        }),
      ),
      "/admin/products/prod-999/edit",
    );

    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "admin_new_customer",
          link: null,
          data: { userId: "cust-1" },
        }),
      ),
      "/admin/customers",
    );

    // Unsafe external link is rejected and falls back cleanly to safe route
    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "admin_new_order",
          link: "https://evil.example/steal",
          data: { orderId: "ord-safe" },
        }),
      ),
      "/admin/orders/ord-safe",
    );

    assert.equal(
      resolveAdminNotificationLink(
        makeAdminNotification({
          type: "unknown_type",
          link: "javascript:alert(1)",
          data: {},
        }),
      ),
      null,
    );
  });

  it("filters Admin notifications accurately by type category", () => {
    const newOrder = makeAdminNotification({ type: "admin_new_order" });
    const cancelled = makeAdminNotification({ type: "admin_order_cancelled" });
    const lowStock = makeAdminNotification({ type: "admin_low_stock" });
    const outOfStock = makeAdminNotification({ type: "admin_out_of_stock" });
    const newCustomer = makeAdminNotification({ type: "admin_new_customer" });

    assert.equal(matchesAdminTypeFilter(newOrder, "orders"), true);
    assert.equal(matchesAdminTypeFilter(cancelled, "orders"), true);
    assert.equal(matchesAdminTypeFilter(lowStock, "orders"), false);

    assert.equal(matchesAdminTypeFilter(lowStock, "inventory"), true);
    assert.equal(matchesAdminTypeFilter(outOfStock, "inventory"), true);
    assert.equal(matchesAdminTypeFilter(newCustomer, "inventory"), false);

    assert.equal(matchesAdminTypeFilter(newCustomer, "customers"), true);
    assert.equal(matchesAdminTypeFilter(newOrder, "customers"), false);
    assert.equal(matchesAdminTypeFilter(outOfStock, "all"), true);
  });

  it("renders dynamic EN and AR localized copy for all 5 Admin notification types", () => {
    const cases: Array<{
      item: AppNotification;
      enTitle: string;
      arTitle: string;
      variableCheck: RegExp;
    }> = [
      {
        item: makeAdminNotification({
          type: "admin_new_order",
          titleKey: "notifications.adminNewOrder.title",
          messageKey: "notifications.adminNewOrder.message",
          variables: { orderNumber: "FW-1001", totalPrice: 2800 },
        }),
        enTitle: "New Customer Order",
        arTitle: "طلب عميل جديد",
        variableCheck: /FW-1001/,
      },
      {
        item: makeAdminNotification({
          type: "admin_order_cancelled",
          titleKey: "notifications.adminOrderCancelled.title",
          messageKey: "notifications.adminOrderCancelled.message",
          variables: { orderNumber: "FW-1002" },
        }),
        enTitle: "Customer Cancelled Order",
        arTitle: "إلغاء طلب من العميل",
        variableCheck: /FW-1002/,
      },
      {
        item: makeAdminNotification({
          type: "admin_new_customer",
          titleKey: "notifications.adminNewCustomer.title",
          messageKey: "notifications.adminNewCustomer.message",
          variables: { customerName: "Omar Hassan" },
        }),
        enTitle: "New Customer Registered",
        arTitle: "تسجيل عميل جديد",
        variableCheck: /Omar Hassan/,
      },
      {
        item: makeAdminNotification({
          type: "admin_low_stock",
          titleKey: "notifications.adminLowStock.title",
          messageKey: "notifications.adminLowStock.message",
          variables: { productName: "Linen Trench", sku: "LT-BLK-M", stock: 3 },
        }),
        enTitle: "Low Inventory Alert",
        arTitle: "تنبيه انخفاض المخزون",
        variableCheck: /LT-BLK-M/,
      },
      {
        item: makeAdminNotification({
          type: "admin_out_of_stock",
          titleKey: "notifications.adminOutOfStock.title",
          messageKey: "notifications.adminOutOfStock.message",
          variables: { productName: "Suede Sneaker", sku: "SS-TAN-42", stock: 0 },
        }),
        enTitle: "Product Out of Stock",
        arTitle: "نفاد مخزون المنتج",
        variableCheck: /SS-TAN-42/,
      },
    ];

    for (const c of cases) {
      const en = resolveNotificationCopy(c.item, "en");
      const ar = resolveNotificationCopy(c.item, "ar");
      assert.equal(en.title, c.enTitle);
      assert.equal(ar.title, c.arTitle);
      assert.match(en.message, c.variableCheck);
      assert.match(ar.message, c.variableCheck);
    }

    assert.equal(formatUnreadBadge(125), "99+");
  });
});

describe("Phase 14.9 – Admin Socket Reuse, Isolation & UI Integration", () => {
  it("isolates Admin A and Admin B sessions and never creates duplicate sockets", () => {
    const sockets: FakeSocket[] = [];
    const manager = new SocketManager({
      url: "http://localhost:5000",
      factory: () => {
        const s = createFakeSocket();
        sockets.push(s);
        return s;
      },
    });

    const receivedForActiveAdmin: string[] = [];
    manager.subscribe<{ notification: { id: string } }>(
      SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW,
      (payload) => receivedForActiveAdmin.push(payload.notification.id),
    );

    // Admin A connects
    manager.syncUser("admin-A");
    manager.syncUser("admin-A"); // idempotent -> no duplicate socket
    assert.equal(sockets.length, 1);
    sockets[0].trigger("connect");
    sockets[0].trigger(SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW, {
      notification: { id: "notif-admin-A" },
    });
    assert.deepEqual(receivedForActiveAdmin, ["notif-admin-A"]);

    // Switch to Admin B -> Admin A socket disconnected, fresh socket opened for Admin B
    manager.syncUser("admin-B");
    assert.equal(sockets[0].disconnected, true);
    assert.equal(sockets.length, 2);
    sockets[1].trigger("connect");
    sockets[1].trigger(SOCKET_NOTIFICATION_EVENTS.NOTIFICATION_NEW, {
      notification: { id: "notif-admin-B" },
    });
    assert.deepEqual(receivedForActiveAdmin, ["notif-admin-A", "notif-admin-B"]);

    // Logout disconnects Admin B cleanly
    manager.syncUser(null);
    assert.equal(sockets[1].disconnected, true);
    assert.equal(manager.getStatus().activeUserId, null);
  });

  it("verifies Admin Bell, Sidebar, /admin/notifications route, zero duplicate socket clients, and Customer regression safety", () => {
    const root = process.cwd();
    const adminHeaderSrc = fs.readFileSync(
      path.join(root, "src/features/admin/components/admin-header.tsx"),
      "utf8",
    );
    const adminSidebarSrc = fs.readFileSync(
      path.join(root, "src/features/admin/components/admin-sidebar.tsx"),
      "utf8",
    );
    const adminBellSrc = fs.readFileSync(
      path.join(root, "src/features/admin/notifications/admin-notification-bell.tsx"),
      "utf8",
    );
    const adminPageViewSrc = fs.readFileSync(
      path.join(root, "src/features/admin/notifications/admin-notifications-view.tsx"),
      "utf8",
    );
    const adminRoutePath = path.join(root, "src/app/admin/notifications/page.tsx");
    const customerRoutePath = path.join(root, "src/app/account/notifications/page.tsx");

    assert.ok(fs.existsSync(adminRoutePath), "Expected /admin/notifications route");
    assert.ok(fs.existsSync(customerRoutePath), "Expected /account/notifications route preserved");

    // AdminHeader uses real AdminNotificationBell and removed Demo Alerts / MOCK_RECENT_ACTIVITY
    assert.match(adminHeaderSrc, /AdminNotificationBell/);
    assert.equal(adminHeaderSrc.includes("MOCK_RECENT_ACTIVITY"), false);
    assert.equal(adminHeaderSrc.includes("Demo Alerts"), false);

    // AdminSidebar links to /admin/notifications with unread badge
    assert.match(adminSidebarSrc, /\/admin\/notifications/);
    assert.match(adminSidebarSrc, /useNotifications/);

    // Admin components reuse useNotifications() and NEVER instantiate a second Socket.IO connection
    assert.match(adminBellSrc, /useNotifications/);
    assert.match(adminPageViewSrc, /useNotifications/);
    assert.equal(adminBellSrc.includes("socket.io-client"), false);
    assert.equal(adminPageViewSrc.includes("socket.io-client"), false);
    assert.match(adminBellSrc, /resolveAdminNotificationLink/);
    assert.match(adminPageViewSrc, /resolveAdminNotificationLink/);
  });
});
