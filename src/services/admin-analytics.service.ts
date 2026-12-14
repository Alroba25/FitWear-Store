import type { AdaptedCategory } from "../lib/adapters/category.adapter";
import type { AdaptedOrder } from "../lib/adapters/order.adapter";
import type { AdaptedProduct } from "../lib/adapters/product.adapter";
import type { DatasetScope } from "../lib/admin-analytics";
import type { BackendPagination } from "../types/api";
import { fetchAdminCategories } from "./admin-category.service";
import { fetchAdminOrders } from "./admin-order.service";
import { fetchAdminProducts } from "./admin-product.service";

/**
 * Verified Backend max page size (`order.validation.js` & `product.validation.js`).
 */
export const ANALYTICS_PAGE_LIMIT = 100;

/**
 * Bounded cap to prevent unbounded memory/network usage on very large stores.
 * If `totalPages > MAX_ANALYTICS_PAGES`, `scope.isComplete` is `false` and the UI
 * explicitly marks metrics as partial.
 */
export const MAX_ANALYTICS_PAGES = 10;

const PAGE_CONCURRENCY = 3;
const CACHE_TTL_MS = 45_000;

export interface PaginatedFetchOutcome<T> {
  items: T[];
  scope: DatasetScope;
}

export interface AdminDashboardDataset {
  orders: AdaptedOrder[];
  ordersScope: DatasetScope;
  products: AdaptedProduct[];
  productsScope: DatasetScope;
  categories: AdaptedCategory[];
  fetchedAt: number;
}

const cacheByUser = new Map<
  string,
  { data: AdminDashboardDataset; expiresAt: number }
>();
const inFlightByUser = new Map<string, Promise<AdminDashboardDataset>>();

/**
 * Clears cached Admin analytics data (call on logout, account switch, or mutations).
 */
export function clearAdminAnalyticsCache(userId?: string): void {
  if (userId) {
    cacheByUser.delete(userId);
    inFlightByUser.delete(userId);
    return;
  }
  cacheByUser.clear();
  inFlightByUser.clear();
}

/**
 * Generic bounded-concurrency paginated fetcher for verified Admin list endpoints.
 * Handles multi-page retrieval safely and accurately reports partial failures or caps.
 */
export async function fetchAllBoundedPages<T>(
  fetchPage: (page: number, limit: number) => Promise<{
    items: T[];
    pagination: BackendPagination;
  }>,
  options?: {
    limit?: number;
    maxPages?: number;
    concurrency?: number;
  },
): Promise<PaginatedFetchOutcome<T>> {
  const limit = Math.min(options?.limit ?? ANALYTICS_PAGE_LIMIT, 100);
  const maxPages = Math.max(1, options?.maxPages ?? MAX_ANALYTICS_PAGES);
  const concurrency = Math.max(1, options?.concurrency ?? PAGE_CONCURRENCY);

  const first = await fetchPage(1, limit);
  const totalPages = Math.max(1, first.pagination.totalPages);
  const totalCount = Math.max(first.pagination.total, first.items.length);
  const pagesToFetch = Math.min(totalPages, maxPages);

  const allItems: T[] = [...first.items];
  let fetchedPages = 1;
  let failedPages = 0;

  if (pagesToFetch > 1) {
    const remainingPages: number[] = [];
    for (let page = 2; page <= pagesToFetch; page += 1) {
      remainingPages.push(page);
    }

    for (let i = 0; i < remainingPages.length; i += concurrency) {
      const batch = remainingPages.slice(i, i + concurrency);
      const settled = await Promise.allSettled(
        batch.map((page) => fetchPage(page, limit)),
      );

      for (const result of settled) {
        if (result.status === "fulfilled") {
          allItems.push(...result.value.items);
          fetchedPages += 1;
        } else {
          failedPages += 1;
        }
      }
    }
  }

  const isComplete = failedPages === 0 && totalPages <= maxPages;

  return {
    items: allItems,
    scope: {
      isComplete,
      fetchedCount: allItems.length,
      totalCount,
      fetchedPages,
      totalPages,
      failedPages,
    },
  };
}

/**
 * Loads real Admin Dashboard datasets scoped strictly to the authenticated `userId`.
 * Deduplicates concurrent requests and caches in memory (never localStorage).
 */
export async function fetchAdminDashboardDataset(
  userId: string,
  options?: { forceRefresh?: boolean; signal?: AbortSignal },
): Promise<AdminDashboardDataset> {
  if (!options?.forceRefresh) {
    const cached = cacheByUser.get(userId);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }

    if (!options?.signal) {
      const existing = inFlightByUser.get(userId);
      if (existing) return existing;
    }
  }

  const request = Promise.all([
    fetchAllBoundedPages<AdaptedOrder>(async (page, limit) => {
      const res = await fetchAdminOrders({
        page,
        limit,
        signal: options?.signal,
      });
      return { items: res.orders, pagination: res.pagination };
    }),
    fetchAllBoundedPages<AdaptedProduct>(async (page, limit) => {
      const res = await fetchAdminProducts({
        page,
        limit,
        signal: options?.signal,
      });
      return { items: res.products, pagination: res.pagination };
    }),
    fetchAdminCategories(options?.signal),
  ])
    .then(([ordersOutcome, productsOutcome, categories]) => {
      const dataset: AdminDashboardDataset = {
        orders: ordersOutcome.items,
        ordersScope: ordersOutcome.scope,
        products: productsOutcome.items,
        productsScope: productsOutcome.scope,
        categories,
        fetchedAt: Date.now(),
      };

      cacheByUser.set(userId, {
        data: dataset,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return dataset;
    })
    .finally(() => {
      inFlightByUser.delete(userId);
    });

  if (!options?.signal) {
    inFlightByUser.set(userId, request);
  }

  return request;
}
