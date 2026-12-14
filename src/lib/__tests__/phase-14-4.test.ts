import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { AdaptedCategory } from "../adapters/category.adapter";
import type { AdaptedOrder } from "../adapters/order.adapter";
import type { AdaptedProduct } from "../adapters/product.adapter";
import {
  buildOrderTimeSeries,
  computeCategoryMetrics,
  computeOrderMetrics,
  computeProductInventory,
  computeTopProductsFromOrders,
  filterOrdersByDateRange,
  LOW_STOCK_THRESHOLD,
} from "../admin-analytics";
import {
  clearAdminAnalyticsCache,
  fetchAllBoundedPages,
} from "../../services/admin-analytics.service";
import type { BackendOrderStatus } from "../../types/api";

function makeOrder(
  id: string,
  status: BackendOrderStatus,
  totalEgp: number,
  createdAt: string,
  userId = "user-1",
  items: AdaptedOrder["items"] = [],
): AdaptedOrder {
  return {
    id,
    orderNumber: `FW-${id}`,
    reference: `FW-${id}`,
    userId,
    customerName: "Test Customer",
    customerEmail: `${userId}@example.com`,
    customerPhone: "01012345678",
    status,
    items,
    itemCount: items.reduce((s, i) => s + i.quantity, 0),
    shippingAddress: {
      fullName: "Test Customer",
      phone: "01012345678",
      governorate: "Cairo",
      cityArea: "Maadi",
      streetAddress: "Street 9",
      buildingNumber: "12",
      apartmentFloor: "",
      notes: "",
    },
    shippingZoneId: "zone-1",
    shippingZoneName: "Cairo",
    estimatedDelivery: "2-3 days",
    subtotalEgp: totalEgp,
    discountEgp: 0,
    shippingEgp: 0,
    totalEgp,
    rejectionReason: null,
    cancellationReason: null,
    inventoryDeducted: status !== "pending" && status !== "rejected",
    inventoryRestored: false,
    timestamps: {
      createdAt,
      updatedAt: createdAt,
      approvedAt: null,
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      rejectedAt: null,
    },
    timelineDates: { placed: createdAt },
  };
}

function makeProduct(
  id: string,
  isActive: boolean,
  variantStocks: number[],
): AdaptedProduct {
  return {
    id,
    backendId: id,
    slug: `prod-${id}`,
    sku: `SKU-${id}`,
    name: `Product ${id}`,
    description: "Desc",
    category: "Men",
    categoryId: "cat-1",
    categorySlug: "men",
    categoryName: "Men",
    categorySlugs: ["men"],
    priceEgp: 1000,
    minPriceEgp: 1000,
    maxPriceEgp: 1000,
    hasVariablePricing: false,
    discountApplied: false,
    href: `/products/prod-${id}`,
    image: "",
    imageAlt: "",
    gallery: [],
    cloudinaryImages: [],
    colors: [],
    sizes: [],
    variants: variantStocks.map((stock, idx) => ({
      id: `v-${id}-${idx}`,
      sku: `SKU-${id}-${idx}`,
      size: "M",
      color: "Black",
      colorHex: "#111111",
      originalPriceEgp: 1000,
      finalPriceEgp: 1000,
      discountAmountEgp: 0,
      discountPercentage: 0,
      stock,
      inStock: stock > 0,
    })),
    discount: null,
    isFeatured: false,
    isActive,
    inStock: variantStocks.some((s) => s > 0),
    stockCount: variantStocks.reduce((a, b) => a + b, 0),
    createdAt: "2026-12-01T10:00:00Z",
    updatedAt: "2026-12-01T10:00:00Z",
  };
}

describe("Phase 14.4 – Admin Analytics KPIs & Revenue Eligibility", () => {
  it("computes confirmed revenue strictly from approved/processing/shipped/delivered orders", () => {
    const orders: AdaptedOrder[] = [
      makeOrder("1", "pending", 1000, "2026-12-10T10:00:00Z", "u1"),
      makeOrder("2", "approved", 2000, "2026-12-10T12:00:00Z", "u1"),
      makeOrder("3", "processing", 1500, "2026-12-11T10:00:00Z", "u2"),
      makeOrder("4", "shipped", 2500, "2026-12-12T10:00:00Z", "u3"),
      makeOrder("5", "delivered", 4000, "2026-12-13T10:00:00Z", "u2"),
      makeOrder("6", "cancelled", 3000, "2026-12-13T11:00:00Z", "u4"),
      makeOrder("7", "rejected", 500, "2026-12-13T12:00:00Z", "u5"),
    ];

    const metrics = computeOrderMetrics(orders);
    assert.equal(metrics.totalOrders, 7);
    assert.equal(metrics.confirmedOrderCount, 4);
    assert.equal(metrics.confirmedRevenueEgp, 10_000);
    assert.equal(metrics.pendingOrderValueEgp, 1000);
    assert.equal(metrics.averageOrderValueEgp, 2500);
    assert.equal(metrics.uniqueOrderingCustomers, 5);
    assert.equal(metrics.byStatus.pending, 1);
    assert.equal(metrics.byStatus.delivered, 1);
    assert.equal(metrics.byStatus.cancelled, 1);
    assert.equal(metrics.byStatus.rejected, 1);
  });

  it("handles empty datasets cleanly without NaN", () => {
    const orderMetrics = computeOrderMetrics([]);
    assert.equal(orderMetrics.totalOrders, 0);
    assert.equal(orderMetrics.confirmedRevenueEgp, 0);
    assert.equal(orderMetrics.averageOrderValueEgp, 0);

    const inv = computeProductInventory([]);
    assert.equal(inv.totalProducts, 0);
    assert.equal(inv.outOfStockProducts, 0);

    const cats = computeCategoryMetrics([]);
    assert.equal(cats.totalCategories, 0);
  });

  it("evaluates variant-level product inventory using LOW_STOCK_THRESHOLD", () => {
    assert.equal(LOW_STOCK_THRESHOLD, 5);
    const products = [
      makeProduct("healthy", true, [12, 8]),
      makeProduct("low-variant", true, [15, 3]),
      makeProduct("out", true, [0, 0]),
      makeProduct("inactive-healthy", false, [20]),
    ];

    const summary = computeProductInventory(products);
    assert.equal(summary.totalProducts, 4);
    assert.equal(summary.activeProducts, 3);
    assert.equal(summary.inactiveProducts, 1);
    assert.equal(summary.inStockProducts, 2);
    assert.equal(summary.lowStockProducts, 1);
    assert.equal(summary.outOfStockProducts, 1);
    assert.equal(summary.lowStockItems.length, 2);
    assert.equal(summary.lowStockItems[0].id, "out");
    assert.equal(summary.lowStockItems[1].id, "low-variant");
  });

  it("computes category active/inactive counts, date filters, time series, and top products", () => {
    const categories: AdaptedCategory[] = [
      {
        id: "c1",
        name: "Men",
        slug: "men",
        description: "",
        image: "",
        parentId: null,
        parentCategoryName: null,
        parentCategorySlug: null,
        isActive: true,
        status: "active",
        sortOrder: 0,
        productCount: 4,
        createdAt: "2026-12-01T00:00:00Z",
        updatedAt: "2026-12-01T00:00:00Z",
      },
      {
        id: "c2",
        name: "Archive",
        slug: "archive",
        description: "",
        image: "",
        parentId: null,
        parentCategoryName: null,
        parentCategorySlug: null,
        isActive: false,
        status: "inactive",
        sortOrder: 1,
        productCount: 0,
        createdAt: "2026-12-01T00:00:00Z",
        updatedAt: "2026-12-01T00:00:00Z",
      },
    ];
    const catMetrics = computeCategoryMetrics(categories);
    assert.equal(catMetrics.totalCategories, 2);
    assert.equal(catMetrics.activeCategories, 1);
    assert.equal(catMetrics.inactiveCategories, 1);

    const nowMs = Date.parse("2026-12-14T00:00:00Z");
    const orders = [
      makeOrder("old", "delivered", 1200, "2026-10-01T10:00:00Z", "u1", [
        {
          id: "oi-1",
          productId: "p1",
          variantId: "v1",
          productName: "Linen Shirt",
          productImage: "",
          sku: "LS-1",
          size: "M",
          color: "White",
          originalUnitPriceEgp: 1200,
          discountAmountEgp: 0,
          finalUnitPriceEgp: 1200,
          quantity: 1,
          lineSubtotalEgp: 1200,
        },
      ]),
      makeOrder("recent", "approved", 3000, "2026-12-12T10:00:00Z", "u2", [
        {
          id: "oi-2",
          productId: "p2",
          variantId: "v2",
          productName: "Wool Coat",
          productImage: "",
          sku: "WC-1",
          size: "L",
          color: "Black",
          originalUnitPriceEgp: 1500,
          discountAmountEgp: 0,
          finalUnitPriceEgp: 1500,
          quantity: 2,
          lineSubtotalEgp: 3000,
        },
      ]),
      makeOrder("pending-recent", "pending", 9000, "2026-12-13T10:00:00Z", "u3", [
        {
          id: "oi-3",
          productId: "p3",
          variantId: "v3",
          productName: "Pending Bag",
          productImage: "",
          sku: "PB-1",
          size: "OS",
          color: "Tan",
          originalUnitPriceEgp: 9000,
          discountAmountEgp: 0,
          finalUnitPriceEgp: 9000,
          quantity: 1,
          lineSubtotalEgp: 9000,
        },
      ]),
    ];

    const last7 = filterOrdersByDateRange(orders, "7d", nowMs);
    assert.equal(last7.length, 2);

    const series = buildOrderTimeSeries(last7);
    assert.equal(series.length, 2);
    assert.equal(series[0].confirmedRevenueEgp, 3000);
    assert.equal(series[1].confirmedRevenueEgp, 0);

    const top = computeTopProductsFromOrders(last7, 5);
    assert.equal(top.length, 1);
    assert.equal(top[0].name, "Wool Coat");
    assert.equal(top[0].unitsSold, 2);
  });
});

describe("Phase 14.4 – Bounded Pagination & Mock Removal", () => {
  it("retrieves multiple pages cleanly and reports partial scope on cap or failure", async () => {
    clearAdminAnalyticsCache();

    const complete = await fetchAllBoundedPages<number>(
      async (page) => ({
        items: [page * 10 + 1, page * 10 + 2],
        pagination: { total: 6, page, limit: 2, totalPages: 3 },
      }),
      { limit: 2, maxPages: 5, concurrency: 2 },
    );
    assert.equal(complete.scope.isComplete, true);
    assert.equal(complete.items.length, 6);
    assert.equal(complete.scope.fetchedPages, 3);

    const capped = await fetchAllBoundedPages<number>(
      async (page) => ({
        items: [page],
        pagination: { total: 5, page, limit: 1, totalPages: 5 },
      }),
      { limit: 1, maxPages: 2, concurrency: 2 },
    );
    assert.equal(capped.scope.isComplete, false);
    assert.equal(capped.items.length, 2);
    assert.equal(capped.scope.totalCount, 5);

    const partialFail = await fetchAllBoundedPages<number>(
      async (page) => {
        if (page === 2) throw new Error("Temporary network drop");
        return {
          items: [page],
          pagination: { total: 3, page, limit: 1, totalPages: 3 },
        };
      },
      { limit: 1, maxPages: 5, concurrency: 2 },
    );
    assert.equal(partialFail.scope.isComplete, false);
    assert.equal(partialFail.scope.failedPages, 1);
    assert.deepEqual(partialFail.items, [1, 3]);
  });

  it("removes Demo Mode default and mock analytics imports from AdminDashboardView", () => {
    const dashboardSource = fs.readFileSync(
      path.join(
        process.cwd(),
        "src/features/admin/dashboard/admin-dashboard-view.tsx",
      ),
      "utf8",
    );
    assert.doesNotMatch(dashboardSource, /MOCK_REVENUE_SERIES/);
    assert.doesNotMatch(dashboardSource, /MOCK_ADMIN_CUSTOMERS/);
    assert.doesNotMatch(dashboardSource, /Sample Analytics/);

    const primitivesSource = fs.readFileSync(
      path.join(
        process.cwd(),
        "src/features/admin/components/admin-primitives.tsx",
      ),
      "utf8",
    );
    assert.doesNotMatch(primitivesSource, /badge = "Demo Mode"/);
  });
});
