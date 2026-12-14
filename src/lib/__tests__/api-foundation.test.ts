import assert from "node:assert/strict";
import { describe, it, afterEach } from "node:test";

import {
  API_ENDPOINTS,
  buildApiUrl,
  normalizeApiBaseUrl,
} from "../../constants/api";
import {
  ApiError,
  hasHttpStatus,
  isForbiddenError,
  isNetworkError,
  isNotFoundError,
  isServerError,
  isUnauthorizedError,
  isValidationError,
} from "../../types/api";
import type {
  BackendCart,
  BackendCategory,
  BackendOrder,
  BackendProduct,
  BackendShippingZone,
  BackendUser,
} from "../../types/backend-dto";
import {
  apiClient,
  appendQueryParams,
  serializeQueryParams,
} from "../api-client";
import {
  adaptBackendCart,
  adaptBackendCategory,
  adaptBackendOrder,
  adaptBackendOrderToAdmin,
  adaptBackendProduct,
  adaptBackendProductToAdmin,
  adaptBackendShippingZone,
  adaptBackendUser,
  isCloudinaryUrl,
  normalizeProductImage,
  toBackendRegisterPayload,
  toBackendShippingAddress,
} from "../adapters/index";
import nextConfig from "../../../next.config";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function mockFetchOnce(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
) {
  globalThis.fetch = handler as typeof fetch;
}

describe("1. Base URL Normalization & Endpoint Constants", () => {
  it("strips trailing slashes and avoids duplicated slashes", () => {
    assert.equal(
      normalizeApiBaseUrl("http://localhost:5000///"),
      "http://localhost:5000",
    );
    assert.equal(
      buildApiUrl("///products//123", "http://localhost:5000/"),
      "http://localhost:5000/products/123",
    );
    assert.equal(
      buildApiUrl("login", "https://api.fitwear.eg/"),
      "https://api.fitwear.eg/login",
    );
  });

  it("throws a clear configuration error for missing or invalid URLs", () => {
    assert.throws(() => normalizeApiBaseUrl(""), /API base URL is missing/i);
    assert.throws(
      () => normalizeApiBaseUrl("not-a-url"),
      /Invalid API base URL/i,
    );
    assert.throws(
      () => normalizeApiBaseUrl("ftp://api.fitwear.eg"),
      /Unsupported API base URL protocol/i,
    );
  });

  it("builds verified dynamic endpoint paths safely", () => {
    assert.equal(API_ENDPOINTS.health.check, "/api/health");
    assert.equal(API_ENDPOINTS.auth.login, "/login");
    assert.equal(
      API_ENDPOINTS.products.deleteImage("prod1", "img 2"),
      "/products/prod1/images/img%202",
    );
    assert.equal(API_ENDPOINTS.cart.updateItem("item1"), "/cart/items/item1");
    assert.equal(API_ENDPOINTS.orders.approve("ord1"), "/orders/ord1/approve");
  });
});

describe("2. Query Parameter Serialization", () => {
  it("serializes primitives and arrays while omitting undefined/null", () => {
    const qs = serializeQueryParams({
      search: "linen coat",
      page: 2,
      limit: 12,
      isFeatured: true,
      size: ["M", "L"],
      minPrice: undefined,
      maxPrice: null,
    });

    assert.equal(
      qs,
      "search=linen+coat&page=2&limit=12&isFeatured=true&size=M&size=L",
    );
    assert.equal(
      appendQueryParams("http://localhost:5000/products?sort=newest", {
        page: 2,
      }),
      "http://localhost:5000/products?sort=newest&page=2",
    );
  });
});

describe("3-6. API Client Requests, FormData, Credentials & 204", () => {
  it("sends JSON requests with credentials: include and custom headers", async () => {
    let capturedUrl = "";
    let capturedInit: RequestInit | undefined;

    mockFetchOnce(async (input, init) => {
      capturedUrl = String(input);
      capturedInit = init;
      return new Response(JSON.stringify({ success: true, data: { ok: 1 } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const result = await apiClient.post<{ success: true; data: { ok: number } }>(
      API_ENDPOINTS.auth.login,
      { email: "a@b.com", password: "secret" },
      { headers: { "X-Client": "fitwear-web" }, params: { ref: "nav" } },
    );

    assert.equal(result.data.ok, 1);
    assert.equal(capturedUrl, "http://localhost:5000/login?ref=nav");
    assert.equal(capturedInit?.method, "POST");
    assert.equal(capturedInit?.credentials, "include");
    const headers = new Headers(capturedInit?.headers);
    assert.equal(headers.get("Content-Type"), "application/json");
    assert.equal(headers.get("X-Client"), "fitwear-web");
    assert.equal(
      capturedInit?.body,
      JSON.stringify({ email: "a@b.com", password: "secret" }),
    );
  });

  it("sends FormData without setting Content-Type header", async () => {
    let capturedHeaders: Headers | undefined;
    let capturedBody: BodyInit | null | undefined;

    mockFetchOnce(async (_input, init) => {
      capturedHeaders = new Headers(init?.headers);
      capturedBody = init?.body;
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const fd = new FormData();
    fd.append("alt", "Editorial look");

    await apiClient.post(API_ENDPOINTS.products.uploadImages("65f1"), fd, {
      headers: { "Content-Type": "application/json" },
    });

    assert.equal(capturedHeaders?.has("Content-Type"), false);
    assert.equal(capturedBody instanceof FormData, true);
  });

  it("handles 204 No Content empty responses cleanly", async () => {
    mockFetchOnce(async () => new Response(null, { status: 204 }));

    const result = await apiClient.delete<void>(API_ENDPOINTS.cart.clear);
    assert.equal(result, undefined);
  });
});

describe("7-10. Structured Error Parsing, Zod Mapping & Network Failures", () => {
  it("parses JSON errors and classifies status helpers", async () => {
    mockFetchOnce(
      async () =>
        new Response(
          JSON.stringify({ success: false, message: "Authentication required" }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
    );

    await assert.rejects(
      () => apiClient.get(API_ENDPOINTS.auth.me),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(isUnauthorizedError(err), true);
        assert.equal(hasHttpStatus(err, 401), true);
        assert.equal(err.message, "Authentication required");
        return true;
      },
    );

    const forbidden = new ApiError("Admin only", { status: 403 });
    const notFound = new ApiError("Missing", { status: 404 });
    const server = new ApiError("Crash", { status: 500 });
    assert.equal(isForbiddenError(forbidden), true);
    assert.equal(isNotFoundError(notFound), true);
    assert.equal(isServerError(server), true);
  });

  it("handles non-JSON error responses safely", async () => {
    mockFetchOnce(
      async () =>
        new Response("502 Bad Gateway", {
          status: 502,
          headers: { "Content-Type": "text/plain" },
        }),
    );

    await assert.rejects(
      () => apiClient.get(API_ENDPOINTS.products.list),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(err.status, 502);
        assert.equal(isServerError(err), true);
        assert.equal(err.rawBody, "502 Bad Gateway");
        assert.equal(err.message, "502 Bad Gateway");
        return true;
      },
    );
  });

  it("maps Backend Zod validation errors to Frontend form errors", async () => {
    mockFetchOnce(
      async () =>
        new Response(
          JSON.stringify({
            success: false,
            message: "Validation failed",
            errors: [
              { field: "name", message: "Name must be at least 3 characters" },
              {
                field: "shippingAddress.city",
                message: "City is required",
              },
            ],
          }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        ),
    );

    await assert.rejects(
      () => apiClient.post(API_ENDPOINTS.auth.register, {}),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(isValidationError(err), true);
        assert.equal(err.validationErrors.length, 2);
        const mapped = err.toFieldErrors({
          name: "fullName",
          "shippingAddress.city": "cityArea",
        });
        assert.deepEqual(mapped, {
          fullName: "Name must be at least 3 characters",
          cityArea: "City is required",
        });
        return true;
      },
    );
  });

  it("wraps fetch network failures in ApiError with isNetworkError = true", async () => {
    mockFetchOnce(async () => {
      throw new TypeError("Failed to fetch");
    });

    await assert.rejects(
      () => apiClient.get(API_ENDPOINTS.health.check),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(isNetworkError(err), true);
        assert.equal(err.status, 0);
        assert.match(err.message, /Failed to fetch/);
        return true;
      },
    );
  });
});

describe("11-14. DTO Adapters & Cloudinary Config", () => {
  it("adapts BackendProduct preserving variant-level pricing, stock, SKUs & Cloudinary images", () => {
    const dto: BackendProduct = {
      _id: "65f2a2b3c4d5e6f7a8b9c0d2",
      name: "Tailored Linen Trench Coat",
      slug: "tailored-linen-trench-coat",
      description: "Breathable Egyptian linen trench coat.",
      category: { _id: "65f0", name: "Women", slug: "women" },
      images: [
        {
          _id: "img1",
          url: "https://res.cloudinary.com/fitwear/image/upload/v1/trench.jpg",
          publicId: "fitwear/trench",
          alt: "Linen Trench Front",
        },
      ],
      variants: [
        {
          _id: "var1",
          size: "S",
          color: "Sand",
          colorCode: "#D6C5B0",
          price: 4000,
          stock: 0,
          sku: "FW-TRENCH-S",
          originalPrice: 4000,
          discountAmount: 400,
          finalPrice: 3600,
          discountPercentage: 10,
        },
        {
          _id: "var2",
          size: "M",
          color: "Sand",
          colorCode: "#D6C5B0",
          price: 4200,
          stock: 5,
          sku: "FW-TRENCH-M",
          originalPrice: 4200,
          discountAmount: 420,
          finalPrice: 3780,
          discountPercentage: 10,
        },
        {
          _id: "var3",
          size: "L",
          color: "Charcoal",
          colorCode: "#222222",
          price: 4500,
          stock: 3,
          sku: "FW-TRENCH-L",
          originalPrice: 4500,
          discountAmount: 450,
          finalPrice: 4050,
          discountPercentage: 10,
        },
      ],
      discount: { type: "percentage", value: 10, isActive: true },
      discountApplied: true,
      isFeatured: true,
      isActive: true,
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-02T10:00:00.000Z",
    };

    const adapted = adaptBackendProduct(dto);
    // Representative display price picks lowest IN-STOCK variant (var2: 3780, not out-of-stock var1: 3600)
    assert.equal(adapted.priceEgp, 3780);
    assert.equal(adapted.compareAtPriceEgp, 4200);
    assert.equal(adapted.minPriceEgp, 3600);
    assert.equal(adapted.maxPriceEgp, 4050);
    assert.equal(adapted.hasVariablePricing, true);
    assert.equal(adapted.stockCount, 8);
    assert.deepEqual(adapted.unavailableSizes, ["S"]);
    assert.equal(adapted.variants.length, 3);
    assert.equal(adapted.variants[2].sku, "FW-TRENCH-L");
    assert.equal(adapted.cloudinaryImages[0].publicId, "fitwear/trench");
    assert.equal(isCloudinaryUrl(adapted.image), true);
    assert.equal(isCloudinaryUrl("https://evil.example.com/x.jpg"), false);
    assert.equal(
      normalizeProductImage(dto.images[0], "Fallback").alt,
      "Linen Trench Front",
    );

    const adminProduct = adaptBackendProductToAdmin(dto);
    assert.equal(adminProduct.status, "active");
    assert.equal(adminProduct.variants.length, 3);
    assert.equal(adminProduct.discountType, "percentage");
  });

  it("adapts BackendCart preserving itemId, variantId, stockWarning & summary", () => {
    const dto: BackendCart = {
      items: [
        {
          itemId: "ci1",
          product: {
            id: "prod1",
            name: "Silk Blouse",
            slug: "silk-blouse",
            image: {
              _id: "img1",
              url: "https://res.cloudinary.com/fitwear/image/upload/blouse.jpg",
              alt: "Silk Blouse",
            },
            isActive: true,
          },
          variantId: "var1",
          size: "M",
          color: "Ivory",
          colorCode: "#FAF9F6",
          sku: "FW-BLOUSE-M",
          quantity: 2,
          available: true,
          inStock: true,
          availableStock: 6,
          stockWarning: null,
          originalUnitPrice: 2000,
          discountAmount: 200,
          discountPercentage: 10,
          finalUnitPrice: 1800,
          itemSubtotal: 3600,
          discountApplied: true,
        },
      ],
      summary: {
        originalSubtotal: 4000,
        totalDiscount: 400,
        cartSubtotal: 3600,
        totalItemCount: 2,
        unavailableItemCount: 0,
      },
    };

    const adapted = adaptBackendCart(dto);
    assert.equal(adapted.items[0].itemId, "ci1");
    assert.equal(adapted.items[0].variantId, "var1");
    assert.equal(adapted.items[0].finalUnitPriceEgp, 1800);
    assert.equal(adapted.summary.subtotalEgp, 3600);
    assert.equal(adapted.summary.totalDiscountEgp, 400);
  });

  it("adapts BackendOrder and maps shipping addresses bidirectionally", () => {
    const dto: BackendOrder = {
      _id: "ord1",
      orderNumber: "FW-20261214-ABCD1234",
      user: {
        _id: "usr1",
        name: "Nour Hassan",
        email: "nour@example.com",
        phone: "01012345678",
      },
      items: [
        {
          _id: "oi1",
          product: "prod1",
          variantId: "var1",
          productName: "Tailored Linen Trench Coat",
          productImage: "https://res.cloudinary.com/fitwear/trench.jpg",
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
        apartment: "Floor 3",
        additionalDetails: "Ring bell",
      },
      shippingZone: {
        _id: "zone1",
        governorate: "Cairo",
        shippingCost: 75,
        estimatedDelivery: "2-3 business days",
      },
      shippingCost: 75,
      subtotal: 3780,
      totalDiscount: 420,
      totalPrice: 3855,
      status: "approved",
      approvedAt: "2026-12-14T12:00:00.000Z",
      inventoryDeducted: true,
      inventoryRestored: false,
      createdAt: "2026-12-14T10:00:00.000Z",
      updatedAt: "2026-12-14T12:00:00.000Z",
    };

    const adapted = adaptBackendOrder(dto);
    assert.equal(adapted.orderNumber, "FW-20261214-ABCD1234");
    assert.equal(adapted.shippingAddress.cityArea, "Maadi");
    assert.equal(adapted.shippingAddress.streetAddress, "14 Road 233");
    assert.equal(adapted.shippingAddress.notes, "Ring bell");
    assert.equal(adapted.inventoryDeducted, true);
    assert.equal(adapted.timelineDates.approved, "2026-12-14T12:00:00.000Z");

    const backToBackend = toBackendShippingAddress(adapted.shippingAddress);
    assert.equal(backToBackend.city, "Maadi");
    assert.equal(backToBackend.additionalDetails, "Ring bell");

    const adminOrder = adaptBackendOrderToAdmin(dto);
    assert.equal(adminOrder.reference, "FW-20261214-ABCD1234");
    assert.equal(adminOrder.activity.length, 2);
  });

  it("adapts User, Category, ShippingZone DTOs and verifies Next Cloudinary config", () => {
    const userDto: BackendUser = {
      id: "usr1",
      name: "Nour Hassan",
      email: "nour@example.com",
      phone: "01012345678",
      role: "customer",
      isActive: true,
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-01T10:00:00.000Z",
    };
    const user = adaptBackendUser(userDto);
    assert.equal(user.fullName, "Nour Hassan");
    assert.equal(user.role, "customer");
    assert.equal(
      toBackendRegisterPayload({
        fullName: "Nour Hassan",
        email: "NOUR@Example.com",
        password: "Password123!",
        phone: "01012345678",
      }).name,
      "Nour Hassan",
    );

    const catDto: BackendCategory = {
      _id: "cat1",
      name: "Outerwear",
      slug: "outerwear",
      parentCategory: { _id: "cat0", name: "Women", slug: "women" },
      isActive: true,
      sortOrder: 2,
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    };
    const cat = adaptBackendCategory(catDto, 12);
    assert.equal(cat.parentId, "cat0");
    assert.equal(cat.parentCategoryName, "Women");
    assert.equal(cat.productCount, 12);

    const zoneDto: BackendShippingZone = {
      _id: "z1",
      governorate: "Cairo",
      shippingCost: 75,
      estimatedDelivery: "2-3 business days",
      isActive: true,
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    };
    const zone = adaptBackendShippingZone(zoneDto);
    assert.equal(zone.costEgp, 75);
    assert.equal(zone.status, "active");

    const patterns = nextConfig.images?.remotePatterns ?? [];
    assert.equal(patterns.length, 1);
    assert.equal(patterns[0].hostname, "res.cloudinary.com");
    assert.equal(patterns[0].protocol, "https");
  });
});
