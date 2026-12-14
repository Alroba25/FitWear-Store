import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import {
  clearLastConfirmedOrder,
  readLastConfirmedOrder,
  writeLastConfirmedOrder,
} from "@/lib/checkout-storage";

describe("Phase 14.10 – Security, Logout State Isolation & RTL QA Regression Tests", () => {
  it("clears lastConfirmedOrder cleanly via clearLastConfirmedOrder()", () => {
    const sampleOrder = {
      id: "order-1",
      orderNumber: "FW-20261214-TEST",
    } as unknown as AdaptedOrder;

    writeLastConfirmedOrder(sampleOrder);
    clearLastConfirmedOrder();
    assert.equal(readLastConfirmedOrder(), null);
  });

  it("clears checkout draft, last confirmed order, and admin analytics cache on AuthProvider.logout()", () => {
    const root = process.cwd();
    const authProviderSrc = fs.readFileSync(
      path.join(root, "src/providers/auth-provider.tsx"),
      "utf8",
    );

    assert.match(authProviderSrc, /clearCheckoutDraft\(\)/);
    assert.match(authProviderSrc, /clearLastConfirmedOrder\(\)/);
    assert.match(authProviderSrc, /clearAdminAnalyticsCache\(\)/);
  });

  it("ensures NotificationBell and AdminNotificationBell use RTL-aware dropdown transform origin", () => {
    const root = process.cwd();
    const customerBellSrc = fs.readFileSync(
      path.join(root, "src/features/notifications/components/notification-bell.tsx"),
      "utf8",
    );
    const adminBellSrc = fs.readFileSync(
      path.join(root, "src/features/admin/notifications/admin-notification-bell.tsx"),
      "utf8",
    );

    assert.match(customerBellSrc, /ltr:origin-top-right rtl:origin-top-left/);
    assert.match(adminBellSrc, /ltr:origin-top-right rtl:origin-top-left/);
  });

  it("ensures Backend Socket.IO CORS configuration does not default to wildcard origin: true", () => {
    const socketConfigSrc = fs.readFileSync(
      path.resolve(process.cwd(), "../Backend/src/config/socket.js"),
      "utf8",
    );
    assert.equal(socketConfigSrc.includes("?? true"), false);
  });
});
