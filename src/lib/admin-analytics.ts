import type { AdaptedCategory } from "./adapters/category.adapter";
import type { AdaptedOrder } from "./adapters/order.adapter";
import type { AdaptedProduct } from "./adapters/product.adapter";
import type { BackendOrderStatus } from "../types/api";

export type AnalyticsDateRange = "7d" | "30d" | "90d" | "all";

export const ANALYTICS_DATE_RANGES: {
  id: AnalyticsDateRange;
  label: string;
  days: number | null;
}[] = [
  { id: "7d", label: "Last 7 Days", days: 7 },
  { id: "30d", label: "Last 30 Days", days: 30 },
  { id: "90d", label: "Last 90 Days", days: 90 },
  { id: "all", label: "All Available", days: null },
];

/**
 * Confirmed revenue includes only orders approved by Admin (stock reserved)
 * and moving through or completing fulfillment.
 * Pending, cancelled, and rejected orders are strictly excluded.
 */
export const CONFIRMED_REVENUE_STATUSES: ReadonlySet<BackendOrderStatus> =
  new Set<BackendOrderStatus>(["approved", "processing", "shipped", "delivered"]);

/**
 * Explicit variant-level low-stock threshold (units remaining).
 */
export const LOW_STOCK_THRESHOLD = 5;

export const ORDER_STATUS_LIST: readonly BackendOrderStatus[] = [
  "pending",
  "approved",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "rejected",
];

export interface DatasetScope {
  isComplete: boolean;
  fetchedCount: number;
  totalCount: number;
  fetchedPages: number;
  totalPages: number;
  failedPages: number;
}

export interface OrderMetrics {
  totalOrders: number;
  byStatus: Record<BackendOrderStatus, number>;
  confirmedOrderCount: number;
  confirmedRevenueEgp: number;
  pendingOrderValueEgp: number;
  averageOrderValueEgp: number;
  uniqueOrderingCustomers: number;
}

export interface ProductInventorySummary {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  inStockProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  lowStockItems: {
    id: string;
    name: string;
    sku: string;
    totalStock: number;
    lowestVariantStock: number;
    isActive: boolean;
  }[];
}

export interface CategoryMetrics {
  totalCategories: number;
  activeCategories: number;
  inactiveCategories: number;
}

export interface TimeSeriesPoint {
  dateKey: string; // YYYY-MM-DD
  label: string;
  orderCount: number;
  confirmedRevenueEgp: number;
}

export interface TopProductPerformance {
  productId: string;
  name: string;
  unitsSold: number;
  revenueEgp: number;
}

/**
 * Filters orders by date range using `order.createdAt`.
 */
export function filterOrdersByDateRange(
  orders: readonly AdaptedOrder[],
  range: AnalyticsDateRange,
  nowMs = Date.now(),
): AdaptedOrder[] {
  if (range === "all") return [...orders];
  const preset = ANALYTICS_DATE_RANGES.find((item) => item.id === range);
  if (!preset || preset.days === null) return [...orders];

  const cutoffMs = nowMs - preset.days * 24 * 60 * 60 * 1000;
  return orders.filter((order) => {
    const ts = Date.parse(order.timestamps.createdAt);
    return Number.isFinite(ts) && ts >= cutoffMs;
  });
}

/**
 * Aggregates real order KPIs, status counts, confirmed revenue, pending value,
 * average order value, and unique ordering customers from retrieved orders.
 */
export function computeOrderMetrics(orders: readonly AdaptedOrder[]): OrderMetrics {
  const byStatus: Record<BackendOrderStatus, number> = {
    pending: 0,
    approved: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    rejected: 0,
  };

  let confirmedOrderCount = 0;
  let confirmedRevenueEgp = 0;
  let pendingOrderValueEgp = 0;
  const uniqueCustomers = new Set<string>();

  for (const order of orders) {
    if (order.status in byStatus) {
      byStatus[order.status] += 1;
    }

    if (CONFIRMED_REVENUE_STATUSES.has(order.status)) {
      confirmedOrderCount += 1;
      confirmedRevenueEgp += order.totalEgp;
    } else if (order.status === "pending") {
      pendingOrderValueEgp += order.totalEgp;
    }

    const customerKey =
      order.userId || order.customerEmail?.trim().toLowerCase();
    if (customerKey) {
      uniqueCustomers.add(customerKey);
    }
  }

  const averageOrderValueEgp =
    confirmedOrderCount > 0
      ? Math.round(confirmedRevenueEgp / confirmedOrderCount)
      : 0;

  return {
    totalOrders: orders.length,
    byStatus,
    confirmedOrderCount,
    confirmedRevenueEgp,
    pendingOrderValueEgp,
    averageOrderValueEgp,
    uniqueOrderingCustomers: uniqueCustomers.size,
  };
}

/**
 * Evaluates product inventory health from actual variant stock counts.
 */
export function computeProductInventory(
  products: readonly AdaptedProduct[],
  lowStockThreshold = LOW_STOCK_THRESHOLD,
): ProductInventorySummary {
  let activeProducts = 0;
  let inactiveProducts = 0;
  let inStockProducts = 0;
  let lowStockProducts = 0;
  let outOfStockProducts = 0;

  const lowStockItems: ProductInventorySummary["lowStockItems"] = [];

  for (const product of products) {
    if (product.isActive) {
      activeProducts += 1;
    } else {
      inactiveProducts += 1;
    }

    const variantStocks = product.variants.map((v) => Math.max(0, v.stock));
    const totalStock = variantStocks.reduce((sum, s) => sum + s, 0);

    if (variantStocks.length === 0 || totalStock === 0) {
      outOfStockProducts += 1;
      lowStockItems.push({
        id: product.backendId,
        name: product.name,
        sku: product.sku,
        totalStock: 0,
        lowestVariantStock: 0,
        isActive: product.isActive,
      });
      continue;
    }

    const positiveStocks = variantStocks.filter((s) => s > 0);
    const lowestPositive =
      positiveStocks.length > 0 ? Math.min(...positiveStocks) : 0;
    const isLow =
      totalStock <= lowStockThreshold || lowestPositive <= lowStockThreshold;

    if (isLow) {
      lowStockProducts += 1;
      lowStockItems.push({
        id: product.backendId,
        name: product.name,
        sku: product.sku,
        totalStock,
        lowestVariantStock: lowestPositive,
        isActive: product.isActive,
      });
    } else {
      inStockProducts += 1;
    }
  }

  lowStockItems.sort((a, b) => a.totalStock - b.totalStock);

  return {
    totalProducts: products.length,
    activeProducts,
    inactiveProducts,
    inStockProducts,
    lowStockProducts,
    outOfStockProducts,
    lowStockItems,
  };
}

/**
 * Computes active/inactive category counts from real Backend categories.
 */
export function computeCategoryMetrics(
  categories: readonly AdaptedCategory[],
): CategoryMetrics {
  let activeCategories = 0;
  let inactiveCategories = 0;

  for (const category of categories) {
    if (category.isActive) {
      activeCategories += 1;
    } else {
      inactiveCategories += 1;
    }
  }

  return {
    totalCategories: categories.length,
    activeCategories,
    inactiveCategories,
  };
}

/**
 * Groups retrieved orders by calendar date (`YYYY-MM-DD`) in chronological order
 * for Orders Over Time and Confirmed Revenue Overview charts.
 */
export function buildOrderTimeSeries(
  orders: readonly AdaptedOrder[],
): TimeSeriesPoint[] {
  const buckets = new Map<
    string,
    { orderCount: number; confirmedRevenueEgp: number }
  >();

  for (const order of orders) {
    const parsed = new Date(order.timestamps.createdAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const dateKey = parsed.toISOString().slice(0, 10);

    const existing = buckets.get(dateKey) ?? {
      orderCount: 0,
      confirmedRevenueEgp: 0,
    };
    existing.orderCount += 1;
    if (CONFIRMED_REVENUE_STATUSES.has(order.status)) {
      existing.confirmedRevenueEgp += order.totalEgp;
    }
    buckets.set(dateKey, existing);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, value]) => {
      const parsed = new Date(`${dateKey}T00:00:00Z`);
      const label = parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
      return {
        dateKey,
        label,
        orderCount: value.orderCount,
        confirmedRevenueEgp: value.confirmedRevenueEgp,
      };
    });
}

/**
 * Computes top-performing products strictly from confirmed order item snapshots.
 */
export function computeTopProductsFromOrders(
  orders: readonly AdaptedOrder[],
  limit = 5,
): TopProductPerformance[] {
  const tally = new Map<string, TopProductPerformance>();

  for (const order of orders) {
    if (!CONFIRMED_REVENUE_STATUSES.has(order.status)) continue;
    for (const item of order.items) {
      const key = item.productId || item.productName;
      if (!key) continue;
      const existing = tally.get(key) ?? {
        productId: item.productId,
        name: item.productName,
        unitsSold: 0,
        revenueEgp: 0,
      };
      existing.unitsSold += item.quantity;
      existing.revenueEgp += item.lineSubtotalEgp;
      tally.set(key, existing);
    }
  }

  return Array.from(tally.values())
    .sort((a, b) => b.revenueEgp - a.revenueEgp || b.unitsSold - a.unitsSold)
    .slice(0, limit);
}
