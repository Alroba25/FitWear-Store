import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from "../../services/admin-category.service";
import {
  fetchAdminOrders,
  getAllowedAdminOrderActions,
  performAdminOrderAction,
} from "../../services/admin-order.service";
import {
  createAdminProduct,
  deleteAdminProduct,
  deleteAdminProductImage,
  fetchAdminProducts,
  updateAdminProduct,
  updateAdminProductStatus,
  uploadAdminProductImages,
  validateProductImageFiles,
} from "../../services/admin-product.service";
import {
  createAdminShippingZone,
  deleteAdminShippingZone,
  fetchAdminShippingZones,
  updateAdminShippingZone,
} from "../../services/admin-shipping.service";
import {
  ApiError,
  isForbiddenError,
  isUnauthorizedError,
} from "../../types/api";
import type {
  BackendCategory,
  BackendOrder,
  BackendProduct,
  BackendShippingZone,
} from "../../types/backend-dto";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const SAMPLE_CAT: BackendCategory = {
  _id: "65f000000000000000000001",
  name: "Women",
  slug: "women",
  parentCategory: null,
  isActive: true,
  sortOrder: 1,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const SAMPLE_PROD: BackendProduct = {
  _id: "65f100000000000000000001",
  name: "Tailored Linen Trench",
  slug: "tailored-linen-trench",
  description: "Breathable linen trench coat.",
  category: { _id: SAMPLE_CAT._id, name: "Women", slug: "women" },
  images: [
    {
      _id: "65f200000000000000000001",
      url: "https://res.cloudinary.com/fitwear/image/upload/trench.jpg",
      publicId: "fitwear/trench",
      alt: "Trench",
    },
  ],
  variants: [
    {
      _id: "65f300000000000000000001",
      size: "M",
      color: "Sand",
      colorCode: "#D6C5B0",
      price: 4200,
      stock: 5,
      sku: "FW-TRENCH-M",
      originalPrice: 4200,
      discountAmount: 0,
      finalPrice: 4200,
      discountPercentage: 0,
    },
  ],
  discount: null,
  discountApplied: false,
  isFeatured: true,
  isActive: true,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const SAMPLE_ZONE: BackendShippingZone = {
  _id: "65f500000000000000000001",
  governorate: "Cairo",
  shippingCost: 75,
  estimatedDelivery: "2-3 business days",
  isActive: true,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const SAMPLE_ORDER: BackendOrder = {
  _id: "65f600000000000000000001",
  orderNumber: "FW-20261214-ABCD1234",
  user: { _id: "u1", name: "Nour", email: "nour@example.com", phone: "01012345678" },
  items: [],
  shippingAddress: {
    fullName: "Nour",
    phone: "01012345678",
    governorate: "Cairo",
    city: "Maadi",
    street: "14 Road 9",
    building: "8",
  },
  shippingZone: SAMPLE_ZONE._id,
  shippingCost: 75,
  subtotal: 4200,
  totalDiscount: 0,
  totalPrice: 4275,
  status: "pending",
  inventoryDeducted: false,
  inventoryRestored: false,
  createdAt: "2026-12-14T10:00:00.000Z",
  updatedAt: "2026-12-14T10:00:00.000Z",
};

describe("Admin Products Service & Image Upload Validation", () => {
  it("validates image file count, MIME type, and 5 MB limit", () => {
    assert.match(validateProductImageFiles([]) ?? "", /at least one/i);

    const validFile = new File(["abc"], "look.jpg", { type: "image/jpeg" });
    assert.equal(validateProductImageFiles([validFile]), null);

    const tooMany = Array.from({ length: 6 }, (_, i) =>
      new File(["a"], `img-${i}.jpg`, { type: "image/jpeg" }),
    );
    assert.match(validateProductImageFiles(tooMany) ?? "", /at most 5/i);

    const badMime = new File(["a"], "doc.pdf", { type: "application/pdf" });
    assert.match(validateProductImageFiles([badMime]) ?? "", /unsupported format/i);

    const oversized = new File([new Uint8Array(6 * 1024 * 1024)], "big.png", {
      type: "image/png",
    });
    assert.match(validateProductImageFiles([oversized]) ?? "", /5 MB/i);
  });

  it("handles list, create, update, status, FormData image upload, image delete, and delete", async () => {
    const calls: { url: string; method: string; isFormData: boolean }[] = [];

    globalThis.fetch = (async (input, init) => {
      calls.push({
        url: String(input),
        method: init?.method ?? "GET",
        isFormData: init?.body instanceof FormData,
      });

      if (String(input).includes("/products?")) {
        return new Response(
          JSON.stringify({
            success: true,
            count: 1,
            pagination: { total: 1, page: 1, limit: 12, totalPages: 1 },
            data: { products: [SAMPLE_PROD] },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({ success: true, data: { product: SAMPLE_PROD } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const list = await fetchAdminProducts({ page: 1, limit: 12 });
    assert.equal(list.products.length, 1);
    assert.ok(calls[0].url.includes("includeInactive=true"));

    await createAdminProduct({
      name: "Tailored Linen Trench",
      description: "Breathable linen trench coat.",
      category: SAMPLE_CAT._id,
      variants: [
        { size: "M", color: "Sand", price: 4200, stock: 5, sku: "FW-TRENCH-M" },
      ],
    });
    await updateAdminProduct(SAMPLE_PROD._id, { isFeatured: false });
    await updateAdminProductStatus(SAMPLE_PROD._id, false);
    await uploadAdminProductImages(
      SAMPLE_PROD._id,
      [new File(["img"], "front.webp", { type: "image/webp" })],
      "Front view",
    );
    await deleteAdminProductImage(SAMPLE_PROD._id, "65f200000000000000000001");
    await deleteAdminProduct(SAMPLE_PROD._id);

    assert.equal(calls[3].method, "PATCH");
    assert.ok(calls[3].url.endsWith(`/products/${SAMPLE_PROD._id}/status`));
    assert.equal(calls[4].method, "POST");
    assert.equal(calls[4].isFormData, true);
    assert.equal(calls[5].method, "DELETE");
    assert.ok(
      calls[5].url.endsWith(`/products/${SAMPLE_PROD._id}/images/65f200000000000000000001`),
    );
    assert.equal(calls[6].method, "DELETE");
  });
});

describe("Admin Categories & Shipping Services", () => {
  it("performs CRUD and surfaces 409 referenced deletion conflicts", async () => {
    globalThis.fetch = (async (input, init) => {
      const url = String(input);
      if (init?.method === "DELETE") {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Cannot delete because referenced by existing records",
          }),
          { status: 409, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.includes("/categories")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: url.includes("includeInactive")
              ? { categories: [SAMPLE_CAT] }
              : { category: SAMPLE_CAT },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: url.includes("includeInactive")
            ? { shippingZones: [SAMPLE_ZONE] }
            : { shippingZone: SAMPLE_ZONE },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const cats = await fetchAdminCategories();
    assert.equal(cats[0].name, "Women");
    await createAdminCategory({ name: "Women" });
    await updateAdminCategory(SAMPLE_CAT._id, { status: "inactive" });
    await assert.rejects(
      () => deleteAdminCategory(SAMPLE_CAT._id),
      (err: unknown) => err instanceof ApiError && err.status === 409,
    );

    const zones = await fetchAdminShippingZones();
    assert.equal(zones[0].costEgp, 75);
    await createAdminShippingZone({
      governorate: "Cairo",
      costEgp: 75,
      estimatedDelivery: "2-3 days",
    });
    await updateAdminShippingZone(SAMPLE_ZONE._id, { costEgp: 85 });
    await assert.rejects(
      () => deleteAdminShippingZone(SAMPLE_ZONE._id),
      (err: unknown) => err instanceof ApiError && err.status === 409,
    );
  });
});

describe("Admin Orders Transitions & Authorization Security", () => {
  it("enforces exact Backend transitions and calls dedicated action endpoints", async () => {
    assert.deepEqual(getAllowedAdminOrderActions("pending"), [
      "approve",
      "reject",
      "cancel",
    ]);
    assert.deepEqual(getAllowedAdminOrderActions("approved"), [
      "process",
      "cancel",
    ]);
    assert.deepEqual(getAllowedAdminOrderActions("processing"), ["ship"]);
    assert.deepEqual(getAllowedAdminOrderActions("shipped"), ["deliver"]);
    assert.deepEqual(getAllowedAdminOrderActions("delivered"), []);

    const endpoints: string[] = [];
    let rejectBody = "";

    globalThis.fetch = (async (input, init) => {
      const url = String(input);
      endpoints.push(url);
      if (url.endsWith("/reject")) {
        rejectBody = String(init?.body ?? "");
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: url.endsWith("/orders")
            ? { orders: [SAMPLE_ORDER] }
            : { order: { ...SAMPLE_ORDER, status: "approved" } },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const list = await fetchAdminOrders();
    assert.equal(list.orders.length, 1);

    await performAdminOrderAction(SAMPLE_ORDER._id, "approve");
    await performAdminOrderAction(
      SAMPLE_ORDER._id,
      "reject",
      "Out of stock in warehouse",
    );
    await performAdminOrderAction(SAMPLE_ORDER._id, "process");
    await performAdminOrderAction(SAMPLE_ORDER._id, "ship");
    await performAdminOrderAction(SAMPLE_ORDER._id, "deliver");

    assert.ok(endpoints[1].endsWith(`/orders/${SAMPLE_ORDER._id}/approve`));
    assert.ok(endpoints[2].endsWith(`/orders/${SAMPLE_ORDER._id}/reject`));
    assert.deepEqual(JSON.parse(rejectBody), {
      rejectionReason: "Out of stock in warehouse",
    });
    assert.ok(endpoints[3].endsWith(`/orders/${SAMPLE_ORDER._id}/process`));
    assert.ok(endpoints[4].endsWith(`/orders/${SAMPLE_ORDER._id}/ship`));
    assert.ok(endpoints[5].endsWith(`/orders/${SAMPLE_ORDER._id}/deliver`));
  });

  it("handles 401 unauthenticated and 403 non-admin authorization errors", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Authentication required" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchAdminOrders(),
      (err: unknown) => isUnauthorizedError(err),
    );

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Forbidden: admin only" }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => fetchAdminOrders(),
      (err: unknown) => isForbiddenError(err),
    );
  });
});
