import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  clearCategoryCache,
  getPublicCategories,
  resolveCategoryBySlug,
} from "../../services/category.service";
import {
  buildPublicProductsQueryParams,
  clearProductCache,
  getPublicProducts,
  mapFrontendSortToBackend,
  resolveProductBySlug,
} from "../../services/product.service";
import {
  findMatchingVariant,
  getAuthoritativeVariantPricing,
  getAvailableColors,
  getAvailableSizesForColor,
  isCombinationAvailable,
} from "../product-variants";
import { adaptBackendProduct } from "../adapters/product.adapter";
import type { BackendCategory, BackendProduct } from "../../types/backend-dto";
import { isNetworkError, isServerError } from "../../types/api";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearCategoryCache();
  clearProductCache();
});

const SAMPLE_CATEGORIES: BackendCategory[] = [
  {
    _id: "65f000000000000000000001",
    name: "Women",
    slug: "women",
    description: "Refined womenswear",
    image: "https://res.cloudinary.com/fitwear/image/upload/women.jpg",
    parentCategory: null,
    isActive: true,
    sortOrder: 1,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    _id: "65f000000000000000000002",
    name: "Outerwear",
    slug: "outerwear",
    parentCategory: {
      _id: "65f000000000000000000001",
      name: "Women",
      slug: "women",
    },
    isActive: true,
    sortOrder: 2,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
];

const SAMPLE_PRODUCT: BackendProduct = {
  _id: "65f100000000000000000010",
  name: "Tailored Linen Trench Coat",
  slug: "tailored-linen-trench-coat",
  description: "Breathable linen trench coat.",
  category: {
    _id: "65f000000000000000000001",
    name: "Women",
    slug: "women",
  },
  images: [
    {
      _id: "img1",
      url: "https://res.cloudinary.com/fitwear/image/upload/trench.jpg",
      publicId: "fitwear/trench",
      alt: "Trench Coat",
    },
  ],
  variants: [
    {
      _id: "v1",
      size: "S",
      color: "Sand",
      colorCode: "#D6C5B0",
      price: 4000,
      stock: 0,
      sku: "FW-TRENCH-SND-S",
      originalPrice: 4000,
      discountAmount: 400,
      finalPrice: 3600,
      discountPercentage: 10,
    },
    {
      _id: "v2",
      size: "M",
      color: "Sand",
      colorCode: "#D6C5B0",
      price: 4200,
      stock: 3,
      sku: "FW-TRENCH-SND-M",
      originalPrice: 4200,
      discountAmount: 420,
      finalPrice: 3780,
      discountPercentage: 10,
    },
    {
      _id: "v3",
      size: "L",
      color: "Charcoal",
      colorCode: "#222222",
      price: 4600,
      stock: 7,
      sku: "FW-TRENCH-CHR-L",
      originalPrice: 4600,
      discountAmount: 0,
      finalPrice: 4600,
      discountPercentage: 0,
    },
  ],
  discount: { type: "percentage", value: 10, isActive: true },
  discountApplied: true,
  isFeatured: true,
  isActive: true,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-02T10:00:00.000Z",
};

describe("Category Service & Slug Resolution", () => {
  it("fetches, adapts, caches categories, and resolves slugs (including not-found)", async () => {
    let callCount = 0;
    globalThis.fetch = (async () => {
      callCount += 1;
      return new Response(
        JSON.stringify({
          success: true,
          count: SAMPLE_CATEGORIES.length,
          data: { categories: SAMPLE_CATEGORIES },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const list = await getPublicCategories();
    assert.equal(list.length, 2);
    assert.equal(list[1].parentCategoryName, "Women");

    // Second call uses cache (no duplicate network request)
    const found = await resolveCategoryBySlug("women");
    assert.equal(found?.id, "65f000000000000000000001");
    assert.equal(callCount, 1);

    const missing = await resolveCategoryBySlug("non-existent-category");
    assert.equal(missing, null);
  });
});

describe("Product Service, Query Mapping, Pagination & Slug Resolution", () => {
  it("maps Frontend sort and filter params to verified Backend query params", () => {
    assert.equal(mapFrontendSortToBackend("price-asc"), "price_asc");
    assert.equal(mapFrontendSortToBackend("price-desc"), "price_desc");
    assert.equal(mapFrontendSortToBackend("oldest"), "oldest");
    assert.equal(mapFrontendSortToBackend("newest"), "newest");

    const params = buildPublicProductsQueryParams({
      page: 2,
      limit: 12,
      search: "linen",
      category: "65f000000000000000000001",
      isFeatured: true,
      minPrice: 1000,
      maxPrice: 5000,
      size: "M",
      color: "Sand",
      sort: "price-asc",
    });

    assert.deepEqual(params, {
      page: 2,
      limit: 12,
      search: "linen",
      category: "65f000000000000000000001",
      isFeatured: "true",
      minPrice: 1000,
      maxPrice: 5000,
      size: "M",
      color: "Sand",
      sort: "price_asc",
    });
  });

  it("maps Backend pagination, handles empty responses, and resolves slug to ObjectId detail", async () => {
    const requestedUrls: string[] = [];
    globalThis.fetch = (async (input) => {
      const url = String(input);
      requestedUrls.push(url);

      if (url.includes(`/products/${SAMPLE_PRODUCT._id}`)) {
        return new Response(
          JSON.stringify({ success: true, data: { product: SAMPLE_PRODUCT } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          count: 1,
          pagination: { total: 1, page: 1, limit: 12, totalPages: 1 },
          data: { products: [SAMPLE_PRODUCT] },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const listRes = await getPublicProducts({ page: 1, limit: 12 });
    assert.equal(listRes.pagination.total, 1);
    assert.equal(listRes.products[0].slug, "tailored-linen-trench-coat");

    // Slug is now cached -> resolves directly via GET /products/:id without re-scanning list
    const resolved = await resolveProductBySlug("tailored-linen-trench-coat");
    assert.equal(resolved?.backendId, SAMPLE_PRODUCT._id);
    assert.equal(requestedUrls.length, 2);
    assert.ok(requestedUrls[1].endsWith(`/products/${SAMPLE_PRODUCT._id}`));
  });

  it("returns null for missing or inactive (404) product slugs and handles empty list", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          success: true,
          count: 0,
          pagination: { total: 0, page: 1, limit: 100, totalPages: 1 },
          data: { products: [] },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    const emptyRes = await getPublicProducts();
    assert.equal(emptyRes.products.length, 0);
    assert.equal(emptyRes.pagination.total, 0);

    const missing = await resolveProductBySlug("archived-product");
    assert.equal(missing, null);
  });

  it("surfaces API 500 and network errors without silently returning mock data", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ success: false, message: "Internal server error" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      )) as typeof fetch;

    await assert.rejects(
      () => getPublicProducts(),
      (err: unknown) => isServerError(err),
    );

    globalThis.fetch = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;

    await assert.rejects(
      () => getPublicCategories({ forceRefresh: true }),
      (err: unknown) => isNetworkError(err),
    );
  });
});

describe("Authoritative Product Variant Selection, Pricing & Stock", () => {
  it("resolves exact variant, authoritative pricing, stock, and unavailable combinations", () => {
    const adapted = adaptBackendProduct(SAMPLE_PRODUCT);

    // Available colors & sizes per color
    const availableColors = getAvailableColors(adapted.variants);
    assert.equal(availableColors.has("Sand"), true);
    assert.equal(availableColors.has("Charcoal"), true);

    const sandSizes = getAvailableSizesForColor(adapted.variants, "Sand");
    assert.equal(sandSizes.has("S"), false); // stock === 0
    assert.equal(sandSizes.has("M"), true); // stock === 3

    assert.equal(isCombinationAvailable(adapted.variants, "Sand", "S"), false);
    assert.equal(isCombinationAvailable(adapted.variants, "Sand", "M"), true);
    assert.equal(
      isCombinationAvailable(adapted.variants, "Charcoal", "L"),
      true,
    );

    // Selecting Sand + M yields authoritative discounted price 3780 & low stock 3
    const variantM = findMatchingVariant(adapted.variants, "Sand", "M");
    assert.equal(variantM?.id, "v2");
    const pricingM = getAuthoritativeVariantPricing(adapted, variantM);
    assert.equal(pricingM.isExactVariant, true);
    assert.equal(pricingM.priceEgp, 3780);
    assert.equal(pricingM.compareAtPriceEgp, 4200);
    assert.equal(pricingM.discountPercentage, 10);
    assert.equal(pricingM.sku, "FW-TRENCH-SND-M");
    assert.equal(pricingM.maxStock, 3);
    assert.equal(pricingM.isLowStock, true);

    // Selecting Charcoal + L yields authoritative higher variant price 4600 (not product min 3780)
    const variantL = findMatchingVariant(adapted.variants, "Charcoal", "L");
    const pricingL = getAuthoritativeVariantPricing(adapted, variantL);
    assert.equal(pricingL.priceEgp, 4600);
    assert.equal(pricingL.compareAtPriceEgp, undefined);
    assert.equal(pricingL.maxStock, 7);
    assert.equal(pricingL.isLowStock, false);

    // Selecting out-of-stock Sand + S marks out of stock
    const variantS = findMatchingVariant(adapted.variants, "Sand", "S");
    const pricingS = getAuthoritativeVariantPricing(adapted, variantS);
    assert.equal(pricingS.isOutOfStock, true);
    assert.equal(pricingS.maxStock, 0);
  });
});
