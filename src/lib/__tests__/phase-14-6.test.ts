import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { API_ENDPOINTS } from "../../constants/api";
import { adaptWishlist } from "../adapters/wishlist.adapter";
import {
  isMongoObjectId,
  sanitizeGuestWishlistIds,
  WISHLIST_STORAGE_KEY,
} from "../wishlist-storage";
import {
  addBackendWishlistItem,
  clearBackendWishlist,
  fetchBackendWishlist,
  migrateGuestWishlistToBackend,
  removeBackendWishlistItem,
} from "../../services/wishlist.service";

const PROD_1 = "65f1a2b3c4d5e6f7a8b9c0d1";
const PROD_2 = "65f1a2b3c4d5e6f7a8b9c0d2";
const PROD_3 = "65f1a2b3c4d5e6f7a8b9c0d3";

function makeBackendProduct(id: string, name: string) {
  return {
    _id: id,
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    description: `${name} description`,
    category: { _id: "65f1a2b3c4d5e6f7a8b9c099", name: "Women", slug: "women" },
    images: [{ _id: "img1", url: "/images/home/product-linen-trench.jpg", alt: name }],
    variants: [
      {
        _id: "65f1a2b3c4d5e6f7a8b9c0aa",
        size: "M",
        color: "Warm Sand",
        colorCode: "#E8E1D8",
        price: 2000,
        originalPrice: 2000,
        finalPrice: 1800,
        discountAmount: 200,
        discountApplied: true,
        stock: 6,
        sku: "FW-TST-001",
      },
    ],
    discount: { type: "percentage" as const, value: 10, isActive: true },
    discountActive: true,
    isFeatured: false,
    isActive: true,
    createdAt: "2026-12-14T00:00:00.000Z",
    updatedAt: "2026-12-14T00:00:00.000Z",
  };
}

describe("Phase 14.6 – Guest Wishlist Storage & Adapter", () => {
  it("preserves storage key fitwear_wishlist_v1 and sanitizes IDs safely", () => {
    assert.equal(WISHLIST_STORAGE_KEY, "fitwear_wishlist_v1");
    assert.equal(isMongoObjectId(PROD_1), true);
    assert.equal(isMongoObjectId("not-an-object-id"), false);

    const sanitized = sanitizeGuestWishlistIds([
      PROD_1,
      PROD_1,
      "linen-trench",
      "bad id with spaces!",
      123,
      null,
    ]);
    assert.deepEqual(sanitized, [PROD_1, "linen-trench"]);
  });

  it("adapts BackendWishlist with both available products and unavailable/deleted items", () => {
    const adapted = adaptWishlist({
      items: [
        {
          productId: PROD_1,
          addedAt: "2026-12-14T00:00:00.000Z",
          available: true,
          unavailableReason: null,
          product: makeBackendProduct(PROD_1, "Tailored Linen Trench"),
        },
        {
          productId: PROD_2,
          addedAt: "2026-12-13T00:00:00.000Z",
          available: false,
          unavailableReason: "Product no longer exists",
          product: null,
        },
      ],
      summary: {
        totalItemCount: 2,
        availableItemCount: 1,
        unavailableItemCount: 1,
      },
    });

    assert.equal(adapted.totalItemCount, 2);
    assert.equal(adapted.availableItemCount, 1);
    assert.equal(adapted.unavailableItemCount, 1);
    assert.deepEqual(adapted.productIds, [PROD_1, PROD_2]);
    assert.equal(adapted.availableProducts[0].priceEgp, 1800);
    assert.equal(adapted.unavailableItems[0].unavailableReason, "Product no longer exists");
  });
});

describe("Phase 14.6 – Wishlist API Service & Guest-to-User Migration", () => {
  it("calls GET, POST, DELETE item, and DELETE clear with credentials: include", async () => {
    const calls: { url: string; method: string; credentials?: string }[] = [];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({
        url: String(input),
        method: init?.method ?? "GET",
        credentials: init?.credentials,
      });

      const items =
        init?.method === "DELETE"
          ? []
          : [
              {
                productId: PROD_1,
                addedAt: "2026-12-14T00:00:00.000Z",
                available: true,
                unavailableReason: null,
                product: makeBackendProduct(PROD_1, "Tailored Linen Trench"),
              },
            ];

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            wishlist: {
              items,
              summary: {
                totalItemCount: items.length,
                availableItemCount: items.length,
                unavailableItemCount: 0,
              },
            },
            alreadyExists: false,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    try {
      assert.equal(API_ENDPOINTS.wishlist.get, "/wishlist");
      assert.equal(API_ENDPOINTS.wishlist.addItem, "/wishlist/items");
      assert.equal(API_ENDPOINTS.wishlist.removeItem(PROD_1), `/wishlist/items/${PROD_1}`);
      assert.equal(API_ENDPOINTS.wishlist.clear, "/wishlist");

      const fetched = await fetchBackendWishlist();
      assert.equal(fetched.totalItemCount, 1);

      const added = await addBackendWishlistItem(PROD_1);
      assert.equal(added.wishlist.totalItemCount, 1);

      const removed = await removeBackendWishlistItem(PROD_1);
      assert.equal(removed.totalItemCount, 0);

      const cleared = await clearBackendWishlist();
      assert.equal(cleared.totalItemCount, 0);

      assert.equal(calls.length, 4);
      assert.ok(calls.every((c) => c.credentials === "include"));
      assert.equal(calls[0].method, "GET");
      assert.equal(calls[1].method, "POST");
      assert.equal(calls[2].method, "DELETE");
      assert.equal(calls[3].method, "DELETE");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("migrates guest items cleanly, skips duplicates & 404s, and preserves failed IDs on partial failure", async () => {
    const originalFetch = globalThis.fetch;
    const requestedProductIds: string[] = [];

    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { productId?: string };
      const pid = body.productId ?? "";
      requestedProductIds.push(pid);

      if (pid === PROD_2) {
        return new Response(
          JSON.stringify({ success: false, message: "Product not found" }),
          { status: 404, headers: { "Content-Type": "application/json" } },
        );
      }
      if (pid === PROD_3) {
        return new Response(
          JSON.stringify({ success: false, message: "Internal server error" }),
          { status: 500, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            wishlist: {
              items: [
                {
                  productId: pid,
                  addedAt: "2026-12-14T00:00:00.000Z",
                  available: true,
                  unavailableReason: null,
                  product: makeBackendProduct(pid, "Migrated Piece"),
                },
              ],
              summary: {
                totalItemCount: 1,
                availableItemCount: 1,
                unavailableItemCount: 0,
              },
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    try {
      const existingBackend = adaptWishlist({
        items: [
          {
            productId: PROD_1,
            addedAt: "2026-12-14T00:00:00.000Z",
            available: true,
            unavailableReason: null,
            product: makeBackendProduct(PROD_1, "Already Saved"),
          },
        ],
        summary: {
          totalItemCount: 1,
          availableItemCount: 1,
          unavailableItemCount: 0,
        },
      });

      const result = await migrateGuestWishlistToBackend(
        [PROD_1, PROD_2, PROD_3, "legacy-slug-id"],
        existingBackend,
      );

      // PROD_1 was already in Backend so it must NOT trigger a duplicate POST
      assert.deepEqual(requestedProductIds, [PROD_2, PROD_3]);
      assert.deepEqual(result.migratedIds, [PROD_1]);
      assert.deepEqual(result.skippedUnavailableIds, [PROD_2, "legacy-slug-id"]);
      assert.deepEqual(result.failedIds, [PROD_3]);
      assert.equal(result.hadPartialFailure, true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("verifies WishlistProvider account isolation and UI synchronization wiring", () => {
    const providerSrc = fs.readFileSync(
      path.join(process.cwd(), "src/providers/wishlist-provider.tsx"),
      "utf8",
    );
    const cardSrc = fs.readFileSync(
      path.join(process.cwd(), "src/features/home/components/product-card.tsx"),
      "utf8",
    );
    const infoSrc = fs.readFileSync(
      path.join(process.cwd(), "src/features/product/components/product-info-panel.tsx"),
      "utf8",
    );
    const accountWishlistSrc = fs.readFileSync(
      path.join(process.cwd(), "src/features/account/components/account-wishlist-view.tsx"),
      "utf8",
    );

    assert.match(providerSrc, /backendState\.userId === activeUserId/);
    assert.match(providerSrc, /migrateGuestWishlistToBackend/);
    assert.match(providerSrc, /clearGuestWishlistIds/);
    assert.match(cardSrc, /isProductPending/);
    assert.match(infoSrc, /isProductPending/);
    assert.match(accountWishlistSrc, /unavailableItems/);
    assert.match(accountWishlistSrc, /refreshWishlist/);
    assert.match(accountWishlistSrc, /retryMigration/);
  });
});
