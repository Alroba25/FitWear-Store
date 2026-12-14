import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  cancelOrderById,
  canCustomerCancelOrder,
  fetchMyOrders,
  fetchOrderById,
} from "../../services/order.service";
import {
  ApiError,
  isForbiddenError,
  isNetworkError,
  isNotFoundError,
} from "../../types/api";
import type { BackendOrder, BackendOrderStatus } from "../../types/backend-dto";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const ORDER_ID = "65f600000000000000000001";

const SAMPLE_ORDER: BackendOrder = {
  _id: ORDER_ID,
  orderNumber: "FW-20261214-CAFE1234",
  user: {
    _id: "65f100000000000000000001",
    name: "Nour Hassan",
    email: "nour@example.com",
    phone: "01012345678",
  },
  items: [
    {
      _id: "65f700000000000000000001",
      product: "65f200000000000000000001",
      variantId: "65f300000000000000000001",
      productName: "Tailored Linen Trench Coat",
      productImage: "https://res.cloudinary.com/fitwear/image/upload/trench.jpg",
      size: "M",
      color: "Sand",
      SKU: "FW-TRENCH-M",
      quantity: 1,
      originalUnitPrice: 4200,
      discountAmount: 420,
      finalUnitPrice: 3780,
      itemSubtotal: 3780,
    },
  ],
  shippingAddress: {
    fullName: "Nour Hassan",
    phone: "01012345678",
    governorate: "Cairo",
    city: "Maadi",
    street: "14 Road 233",
    building: "Building 8",
  },
  shippingZone: "65f500000000000000000001",
  shippingCost: 75,
  subtotal: 3780,
  totalDiscount: 420,
  totalPrice: 3855,
  status: "pending",
  inventoryDeducted: false,
  inventoryRestored: false,
  createdAt: "2026-12-14T10:00:00.000Z",
  updatedAt: "2026-12-14T10:00:00.000Z",
};

describe("Customer Orders List & Details Service", () => {
  it("loads paginated customer orders from GET /orders/my-orders with status filter", async () => {
    let capturedUrl = "";
    let capturedCreds: RequestCredentials | undefined;

    globalThis.fetch = (async (input, init) => {
      capturedUrl = String(input);
      capturedCreds = init?.credentials;
      return new Response(
        JSON.stringify({
          success: true,
          count: 1,
          pagination: { total: 12, page: 2, limit: 10, totalPages: 2 },
          data: { orders: [SAMPLE_ORDER] },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const result = await fetchMyOrders({
      page: 2,
      limit: 10,
      status: "pending",
    });

    assert.equal(
      capturedUrl,
      "http://localhost:5000/orders/my-orders?page=2&limit=10&status=pending",
    );
    assert.equal(capturedCreds, "include");
    assert.equal(result.orders.length, 1);
    assert.equal(result.orders[0].orderNumber, "FW-20261214-CAFE1234");
    assert.equal(result.pagination.total, 12);
    assert.equal(result.pagination.totalPages, 2);
  });

  it("handles 400 invalid ID, 404 not found, and 403 forbidden on GET /orders/:id", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Invalid Order ID" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchOrderById("not-an-objectid"),
      (err: unknown) => err instanceof ApiError && err.status === 400,
    );

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Order not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchOrderById(ORDER_ID),
      (err: unknown) => isNotFoundError(err),
    );

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          success: false,
          message: "You do not have permission to view this order",
        }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchOrderById(ORDER_ID),
      (err: unknown) => isForbiddenError(err),
    );
  });
});

describe("Order Cancellation Eligibility & PATCH /orders/:id/cancel", () => {
  it("enforces source-verified cancellation eligibility by status and role", () => {
    const allStatuses: BackendOrderStatus[] = [
      "pending",
      "approved",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "rejected",
    ];

    const customerAllowed = allStatuses.filter((s) =>
      canCustomerCancelOrder(s, "customer"),
    );
    const adminAllowed = allStatuses.filter((s) =>
      canCustomerCancelOrder(s, "admin"),
    );

    assert.deepEqual(customerAllowed, ["pending"]);
    assert.deepEqual(adminAllowed, ["pending", "approved"]);
  });

  it("sends PATCH /orders/:id/cancel with optional reason and returns updated order", async () => {
    const bodies: string[] = [];

    globalThis.fetch = (async (_input, init) => {
      bodies.push(String(init?.body ?? ""));
      return new Response(
        JSON.stringify({
          success: true,
          message: "Order cancelled successfully",
          data: {
            order: {
              ...SAMPLE_ORDER,
              status: "cancelled",
              cancelledAt: "2026-12-14T11:00:00.000Z",
              cancellationReason: "Changed my mind",
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const cancelledWithReason = await cancelOrderById(
      ORDER_ID,
      "Changed my mind",
    );
    assert.equal(cancelledWithReason.status, "cancelled");
    assert.equal(cancelledWithReason.cancellationReason, "Changed my mind");
    assert.deepEqual(JSON.parse(bodies[0]), {
      cancellationReason: "Changed my mind",
    });

    await cancelOrderById(ORDER_ID, "   ");
    assert.deepEqual(JSON.parse(bodies[1]), {});
  });

  it("surfaces 403, 409, and network errors on failed cancellation", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          success: false,
          message:
            "Customers can only cancel pending orders. Please contact support for approved orders.",
        }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => cancelOrderById(ORDER_ID),
      (err: unknown) => isForbiddenError(err),
    );

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          success: false,
          message: "Order could not be cancelled because its status changed",
        }),
        { status: 409, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => cancelOrderById(ORDER_ID),
      (err: unknown) => err instanceof ApiError && err.status === 409,
    );

    globalThis.fetch = (async () => {
      throw new TypeError("Offline");
    }) as typeof fetch;

    await assert.rejects(
      () => cancelOrderById(ORDER_ID),
      (err: unknown) => isNetworkError(err),
    );
  });
});
