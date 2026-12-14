import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { validateShippingAddress } from "../../constants/egypt";
import { buildLoginUrl } from "../auth-redirect";
import {
  CHECKOUT_FIELD_ALIASES,
  createOrder,
  fetchOrderById,
} from "../../services/order.service";
import {
  clearShippingZonesCache,
  findShippingZoneByGovernorate,
  getPublicShippingZones,
} from "../../services/shipping.service";
import {
  ApiError,
  isNetworkError,
  isUnauthorizedError,
  isValidationError,
} from "../../types/api";
import type { BackendOrder, BackendShippingZone } from "../../types/backend-dto";
import type { ShippingAddress } from "../../types/checkout";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearShippingZonesCache();
});

const ZONE_CAIRO_ID = "65f500000000000000000001";
const ZONE_INACTIVE_ID = "65f500000000000000000002";
const ORDER_ID = "65f600000000000000000001";

const SAMPLE_ZONES: BackendShippingZone[] = [
  {
    _id: ZONE_CAIRO_ID,
    governorate: "Cairo",
    shippingCost: 75,
    estimatedDelivery: "2-3 business days",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    _id: ZONE_INACTIVE_ID,
    governorate: "Sinai",
    shippingCost: 150,
    estimatedDelivery: "5-7 business days",
    isActive: false,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
];

const SAMPLE_ADDRESS: ShippingAddress = {
  fullName: "Nour Hassan",
  phone: "01012345678",
  governorate: "Cairo",
  cityArea: "Maadi",
  streetAddress: "14 Road 233",
  buildingNumber: "Building 8",
  apartmentFloor: "Floor 3, Apt 11",
  notes: "Call 15 min prior",
};

const SAMPLE_BACKEND_ORDER: BackendOrder = {
  _id: ORDER_ID,
  orderNumber: "FW-20261214-A1B2C3D4",
  user: "65f100000000000000000001",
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
    apartment: "Floor 3, Apt 11",
    additionalDetails: "Call 15 min prior",
  },
  shippingZone: {
    _id: ZONE_CAIRO_ID,
    governorate: "Cairo",
    shippingCost: 75,
    estimatedDelivery: "2-3 business days",
  },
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

describe("Shipping Zones Service & Governorate Mapping", () => {
  it("loads active shipping zones from GET /shipping, filters inactive, and maps governorates", async () => {
    let fetchCount = 0;
    globalThis.fetch = (async () => {
      fetchCount += 1;
      return new Response(
        JSON.stringify({
          success: true,
          count: SAMPLE_ZONES.length,
          data: { shippingZones: SAMPLE_ZONES },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const zones = await getPublicShippingZones();
    assert.equal(zones.length, 1);
    assert.equal(zones[0].id, ZONE_CAIRO_ID);
    assert.equal(zones[0].costEgp, 75);
    assert.equal(zones[0].estimatedDelivery, "2-3 business days");

    // Second call uses cache
    await getPublicShippingZones();
    assert.equal(fetchCount, 1);

    // Governorate lookup (case-insensitive) + missing/inactive returns null
    const cairo = findShippingZoneByGovernorate(zones, "cairo");
    assert.equal(cairo?.id, ZONE_CAIRO_ID);
    assert.equal(findShippingZoneByGovernorate(zones, "Sinai"), null);
    assert.equal(findShippingZoneByGovernorate(zones, "Unknown"), null);
  });
});

describe("Checkout Validation, Guest Redirect & Order Creation", () => {
  it("validates address fields and preserves /checkout on guest redirect", () => {
    const emptyResult = validateShippingAddress({
      fullName: "",
      phone: "123",
      governorate: "",
      cityArea: "",
      streetAddress: "",
      buildingNumber: "",
      apartmentFloor: "",
      notes: "",
    });
    assert.equal(emptyResult.isValid, false);
    assert.ok(emptyResult.errors.fullName);
    assert.ok(emptyResult.errors.phone);
    assert.ok(emptyResult.errors.governorate);

    assert.equal(validateShippingAddress(SAMPLE_ADDRESS).isValid, true);
    assert.equal(buildLoginUrl("/checkout"), "/login?next=%2Fcheckout");
  });

  it("submits exact { shippingZoneId, shippingAddress } to POST /orders without client totals", async () => {
    let capturedUrl = "";
    let capturedMethod = "";
    let capturedBody = "";
    let capturedCreds: RequestCredentials | undefined;

    globalThis.fetch = (async (input, init) => {
      capturedUrl = String(input);
      capturedMethod = init?.method ?? "GET";
      capturedBody = String(init?.body ?? "");
      capturedCreds = init?.credentials;
      return new Response(
        JSON.stringify({
          success: true,
          message: "Order placed successfully",
          data: { order: SAMPLE_BACKEND_ORDER },
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const order = await createOrder({
      shippingZoneId: ZONE_CAIRO_ID,
      shippingAddress: SAMPLE_ADDRESS,
    });

    assert.equal(capturedUrl, "http://localhost:5000/orders");
    assert.equal(capturedMethod, "POST");
    assert.equal(capturedCreds, "include");

    const parsed = JSON.parse(capturedBody) as Record<string, unknown>;
    assert.deepEqual(Object.keys(parsed).sort(), [
      "shippingAddress",
      "shippingZoneId",
    ]);
    assert.equal(parsed.shippingZoneId, ZONE_CAIRO_ID);
    assert.deepEqual(parsed.shippingAddress, {
      fullName: "Nour Hassan",
      phone: "01012345678",
      governorate: "Cairo",
      city: "Maadi",
      street: "14 Road 233",
      building: "Building 8",
      apartment: "Floor 3, Apt 11",
      additionalDetails: "Call 15 min prior",
    });

    assert.equal(order.id, ORDER_ID);
    assert.equal(order.orderNumber, "FW-20261214-A1B2C3D4");
    assert.equal(order.status, "pending");
    assert.equal(order.shippingEgp, 75);
    assert.equal(order.totalEgp, 3855);
    assert.equal(order.inventoryDeducted, false);
  });

  it("maps Backend Zod validation errors and surfaces 401/400/network failures", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          success: false,
          message: "Validation failed",
          errors: [
            { field: "shippingAddress.city", message: "City is required" },
            { field: "shippingZoneId", message: "Invalid MongoDB ObjectId" },
          ],
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () =>
        createOrder({
          shippingZoneId: "bad",
          shippingAddress: SAMPLE_ADDRESS,
        }),
      (err: unknown) => {
        assert.ok(isValidationError(err));
        const mapped = err.toFieldErrors(CHECKOUT_FIELD_ALIASES);
        assert.deepEqual(mapped, {
          cityArea: "City is required",
          governorate: "Invalid MongoDB ObjectId",
        });
        return true;
      },
    );

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Authentication required" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () =>
        createOrder({
          shippingZoneId: ZONE_CAIRO_ID,
          shippingAddress: SAMPLE_ADDRESS,
        }),
      (err: unknown) => isUnauthorizedError(err),
    );

    globalThis.fetch = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;

    await assert.rejects(
      () =>
        createOrder({
          shippingZoneId: ZONE_CAIRO_ID,
          shippingAddress: SAMPLE_ADDRESS,
        }),
      (err: unknown) => isNetworkError(err),
    );
  });

  it("reloads verified order confirmation via GET /orders/:id without re-submitting POST /orders", async () => {
    let calledMethod = "";
    let calledUrl = "";

    globalThis.fetch = (async (input, init) => {
      calledUrl = String(input);
      calledMethod = init?.method ?? "GET";
      return new Response(
        JSON.stringify({ success: true, data: { order: SAMPLE_BACKEND_ORDER } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const reloaded = await fetchOrderById(ORDER_ID);
    assert.equal(calledMethod, "GET");
    assert.equal(calledUrl, `http://localhost:5000/orders/${ORDER_ID}`);
    assert.equal(reloaded.orderNumber, "FW-20261214-A1B2C3D4");

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Order not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchOrderById(ORDER_ID),
      (err: unknown) => err instanceof ApiError && err.status === 404,
    );
  });
});
