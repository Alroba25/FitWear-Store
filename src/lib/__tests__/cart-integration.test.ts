import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  addBackendCartItem,
  clearBackendCart,
  fetchBackendCart,
  removeBackendCartItem,
  updateBackendCartItem,
} from "../../services/cart.service";
import {
  isValidObjectId,
  migrateGuestCartToBackend,
} from "../cart-migration";
import type { AdaptedCart } from "../adapters/cart.adapter";
import {
  ApiError,
  isNetworkError,
  isUnauthorizedError,
} from "../../types/api";
import type { BackendCart } from "../../types/backend-dto";
import type { StoredCartItem } from "../../types/cart";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const PROD_1 = "65f100000000000000000001";
const VAR_1 = "65f200000000000000000001";
const PROD_2 = "65f100000000000000000002";
const VAR_2 = "65f200000000000000000002";
const ITEM_1 = "65f300000000000000000001";

const SAMPLE_BACKEND_CART: BackendCart = {
  items: [
    {
      itemId: ITEM_1,
      product: {
        id: PROD_1,
        name: "Tailored Linen Trench Coat",
        slug: "tailored-linen-trench-coat",
        image: {
          _id: "img1",
          url: "https://res.cloudinary.com/fitwear/image/upload/trench.jpg",
          alt: "Trench",
        },
        isActive: true,
      },
      variantId: VAR_1,
      size: "M",
      color: "Sand",
      colorCode: "#D6C5B0",
      sku: "FW-TRENCH-M",
      quantity: 2,
      available: true,
      inStock: true,
      availableStock: 5,
      stockWarning: null,
      unavailableReason: null,
      originalUnitPrice: 4200,
      discountAmount: 420,
      discountPercentage: 10,
      finalUnitPrice: 3780,
      itemSubtotal: 7560,
      discountApplied: true,
    },
  ],
  summary: {
    originalSubtotal: 8400,
    totalDiscount: 840,
    cartSubtotal: 7560,
    totalItemCount: 2,
    unavailableItemCount: 0,
  },
};

function makeAdaptedCart(items: AdaptedCart["items"] = []): AdaptedCart {
  return {
    items,
    summary: {
      originalSubtotalEgp: items.reduce(
        (s, i) => s + i.originalUnitPriceEgp * i.quantity,
        0,
      ),
      totalDiscountEgp: items.reduce(
        (s, i) => s + i.discountAmountEgp * i.quantity,
        0,
      ),
      subtotalEgp: items.reduce((s, i) => s + i.lineSubtotalEgp, 0),
      totalItemCount: items.reduce((s, i) => s + i.quantity, 0),
      unavailableItemCount: items.filter((i) => !i.available).length,
    },
  };
}

describe("Backend Cart Service (GET, POST, PATCH, DELETE)", () => {
  it("loads authenticated cart via GET /cart with credentials: include", async () => {
    let capturedUrl = "";
    let capturedCreds: RequestCredentials | undefined;

    globalThis.fetch = (async (input, init) => {
      capturedUrl = String(input);
      capturedCreds = init?.credentials;
      return new Response(
        JSON.stringify({ success: true, data: { cart: SAMPLE_BACKEND_CART } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const cart = await fetchBackendCart();
    assert.equal(capturedUrl, "http://localhost:5000/cart");
    assert.equal(capturedCreds, "include");
    assert.equal(cart.items[0].itemId, ITEM_1);
    assert.equal(cart.summary.subtotalEgp, 7560);
    assert.equal(cart.summary.totalDiscountEgp, 840);
  });

  it("sends exact { productId, variantId, quantity } to POST /cart/items and uses itemId for PATCH/DELETE", async () => {
    const calls: { url: string; method: string; body?: string }[] = [];

    globalThis.fetch = (async (input, init) => {
      calls.push({
        url: String(input),
        method: init?.method ?? "GET",
        body: init?.body ? String(init.body) : undefined,
      });
      return new Response(
        JSON.stringify({ success: true, data: { cart: SAMPLE_BACKEND_CART } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    await addBackendCartItem({
      productId: PROD_1,
      variantId: VAR_1,
      quantity: 1,
    });
    await updateBackendCartItem(ITEM_1, 3);
    await removeBackendCartItem(ITEM_1);
    await clearBackendCart();

    assert.equal(calls[0].url, "http://localhost:5000/cart/items");
    assert.equal(calls[0].method, "POST");
    assert.deepEqual(JSON.parse(calls[0].body ?? "{}"), {
      productId: PROD_1,
      variantId: VAR_1,
      quantity: 1,
    });

    assert.equal(calls[1].url, `http://localhost:5000/cart/items/${ITEM_1}`);
    assert.equal(calls[1].method, "PATCH");
    assert.deepEqual(JSON.parse(calls[1].body ?? "{}"), { quantity: 3 });

    assert.equal(calls[2].url, `http://localhost:5000/cart/items/${ITEM_1}`);
    assert.equal(calls[2].method, "DELETE");

    assert.equal(calls[3].url, "http://localhost:5000/cart");
    assert.equal(calls[3].method, "DELETE");
  });

  it("handles unavailable/deleted cart items and API errors cleanly", async () => {
    const cartWithUnavailable: BackendCart = {
      items: [
        {
          itemId: ITEM_1,
          product: null,
          variantId: VAR_1,
          size: null,
          color: null,
          colorCode: null,
          sku: null,
          quantity: 1,
          available: false,
          inStock: false,
          availableStock: 0,
          unavailableReason: "Product no longer exists",
          originalUnitPrice: 0,
          discountAmount: 0,
          discountPercentage: 0,
          finalUnitPrice: 0,
          itemSubtotal: 0,
        },
      ],
      summary: {
        originalSubtotal: 0,
        totalDiscount: 0,
        cartSubtotal: 0,
        totalItemCount: 0,
        unavailableItemCount: 1,
      },
    };

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: true, data: { cart: cartWithUnavailable } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    const cart = await fetchBackendCart();
    assert.equal(cart.items[0].available, false);
    assert.equal(cart.items[0].unavailableReason, "Product no longer exists");
    assert.equal(cart.summary.unavailableItemCount, 1);

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Authentication required" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchBackendCart(),
      (err: unknown) => isUnauthorizedError(err),
    );

    globalThis.fetch = (async () => {
      throw new TypeError("Offline");
    }) as typeof fetch;

    await assert.rejects(
      () => fetchBackendCart(),
      (err: unknown) => isNetworkError(err),
    );
  });
});

describe("Guest-to-Authenticated Cart Migration", () => {
  it("validates ObjectIds and merges duplicate variants respecting stock limits", async () => {
    assert.equal(isValidObjectId(PROD_1), true);
    assert.equal(isValidObjectId("legacy-slug-id"), false);

    const existingCart = makeAdaptedCart([
      {
        itemId: ITEM_1,
        productId: PROD_1,
        variantId: VAR_1,
        slug: "trench",
        name: "Trench Coat",
        image: "",
        imageAlt: "Trench",
        isProductActive: true,
        size: "M",
        color: "Sand",
        colorHex: "#D6C5B0",
        sku: "FW-1",
        quantity: 3,
        available: true,
        inStock: true,
        availableStock: 5,
        stockWarning: null,
        unavailableReason: null,
        originalUnitPriceEgp: 4000,
        discountAmountEgp: 0,
        discountPercentage: 0,
        finalUnitPriceEgp: 4000,
        lineSubtotalEgp: 12000,
        discountApplied: false,
      },
    ]);

    const addedPayloads: {
      productId: string;
      variantId: string;
      quantity: number;
    }[] = [];

    const guestItems: StoredCartItem[] = [
      // Duplicate of PROD_1+VAR_1: wants +4, but only 2 remaining (5 - 3 = 2)
      {
        productId: PROD_1,
        variantId: VAR_1,
        color: "Sand",
        size: "M",
        quantity: 4,
      },
      // New variant PROD_2+VAR_2: adds 2
      {
        productId: PROD_2,
        variantId: VAR_2,
        color: "Black",
        size: "L",
        quantity: 2,
      },
    ];

    const result = await migrateGuestCartToBackend(guestItems, {
      fetchCart: async () => existingCart,
      addItem: async (payload) => {
        addedPayloads.push(payload);
        return existingCart;
      },
    });

    assert.equal(result.success, true);
    assert.equal(result.migratedCount, 2);
    assert.equal(result.warnings.length, 1);
    assert.deepEqual(addedPayloads, [
      { productId: PROD_1, variantId: VAR_1, quantity: 2 },
      { productId: PROD_2, variantId: VAR_2, quantity: 2 },
    ]);
  });

  it("retries once with capped stock when Backend returns 400 Insufficient stock", async () => {
    const attempts: number[] = [];
    const emptyCart = makeAdaptedCart([]);

    const result = await migrateGuestCartToBackend(
      [
        {
          productId: PROD_2,
          variantId: VAR_2,
          color: "Black",
          size: "L",
          quantity: 6,
        },
      ],
      {
        fetchCart: async () => emptyCart,
        addItem: async (payload) => {
          attempts.push(payload.quantity);
          if (payload.quantity > 2) {
            throw new ApiError("Insufficient stock. Available stock: 2", {
              status: 400,
            });
          }
          return emptyCart;
        },
      },
    );

    assert.equal(result.success, true);
    assert.deepEqual(attempts, [6, 2]);
    assert.equal(result.migratedCount, 1);
    assert.equal(result.warnings.length, 1);
  });

  it("preserves guest cart (returns success: false) on network/server migration failure", async () => {
    const emptyCart = makeAdaptedCart([]);

    const result = await migrateGuestCartToBackend(
      [
        {
          productId: PROD_1,
          variantId: VAR_1,
          color: "Sand",
          size: "M",
          quantity: 1,
        },
      ],
      {
        fetchCart: async () => emptyCart,
        addItem: async () => {
          throw new ApiError("Network error: offline", {
            status: 0,
            isNetworkError: true,
          });
        },
      },
    );

    assert.equal(result.success, false);
    assert.match(result.error ?? "", /offline/i);
  });
});
