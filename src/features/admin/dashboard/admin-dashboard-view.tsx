"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  ServiceUnavailableState,
  Skeleton,
} from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import {
  InventoryHealthChart,
  OrdersByStatusChart,
  RevenueAndOrdersChart,
} from "@/features/admin/dashboard/admin-charts";
import { useAuth } from "@/features/auth";
import {
  ANALYTICS_DATE_RANGES,
  buildOrderTimeSeries,
  computeCategoryMetrics,
  computeOrderMetrics,
  computeProductInventory,
  computeTopProductsFromOrders,
  filterOrdersByDateRange,
  LOW_STOCK_THRESHOLD,
  type AnalyticsDateRange,
} from "@/lib/admin-analytics";
import { cn } from "@/lib/cn";
import { useTranslation } from "@/providers/settings-provider";
import {
  clearAdminAnalyticsCache,
  fetchAdminDashboardDataset,
  type AdminDashboardDataset,
} from "@/services/admin-analytics.service";
import { isApiError } from "@/types/api";

function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const UNAVAILABLE_METRICS = [
  "Website traffic & sessions",
  "Storefront conversion rate",
  "Abandoned cart recovery rate",
  "Customer lifetime value (CLV)",
  "Product view impressions",
  "Marketing campaign attribution",
];

export function AdminDashboardView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const activeUserId = user?.id ?? null;

  const [dateRange, setDateRange] = useState<AnalyticsDateRange>("30d");
  const [refreshToken, setRefreshToken] = useState(0);
  const requestKey = activeUserId ? `${activeUserId}::${refreshToken}` : "";

  const [loadState, setLoadState] = useState<{
    key: string;
    dataset: AdminDashboardDataset | null;
    errorMessage: string | null;
  }>({
    key: "",
    dataset: null,
    errorMessage: null,
  });

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchAdminDashboardDataset(activeUserId, {
      forceRefresh: refreshToken > 0,
      signal: controller.signal,
    })
      .then((dataset) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          dataset,
          errorMessage: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          dataset: null,
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load store analytics from the Backend.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, refreshToken, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const dataset = loadState.key === requestKey ? loadState.dataset : null;
  const errorMessage =
    loadState.key === requestKey ? loadState.errorMessage : null;

  const filteredOrders = useMemo(() => {
    if (!dataset) return [];
    return filterOrdersByDateRange(dataset.orders, dateRange, dataset.fetchedAt);
  }, [dataset, dateRange]);

  const orderMetrics = useMemo(
    () => computeOrderMetrics(filteredOrders),
    [filteredOrders],
  );

  const inventorySummary = useMemo(
    () => computeProductInventory(dataset?.products ?? []),
    [dataset],
  );

  const categoryMetrics = useMemo(
    () => computeCategoryMetrics(dataset?.categories ?? []),
    [dataset],
  );

  const timeSeries = useMemo(
    () => buildOrderTimeSeries(filteredOrders),
    [filteredOrders],
  );

  const topProducts = useMemo(
    () => computeTopProductsFromOrders(filteredOrders, 5),
    [filteredOrders],
  );

  const recentOrders = useMemo(() => {
    if (!dataset) return [];
    return [...dataset.orders]
      .sort(
        (a, b) =>
          Date.parse(b.timestamps.createdAt) -
          Date.parse(a.timestamps.createdAt),
      )
      .slice(0, 6);
  }, [dataset]);

  const handleRefresh = () => {
    if (!activeUserId) return;
    clearAdminAnalyticsCache(activeUserId);
    setRefreshToken((t) => t + 1);
  };

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-6">
        <Skeleton className="h-14 w-full rounded-[var(--radius-md)]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-[var(--radius-md)]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-[var(--radius-md)]" />
          ))}
        </div>
      </div>
    );
  }

  if (errorMessage || !dataset) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          title={t("admin.storeOverview")}
          description={t("admin.storeOverviewDesc")}
        />
        <ServiceUnavailableState
          compact
          title="Unable to Load Dashboard Data"
          description={
            errorMessage ??
            "Could not load live metrics from the FitWear Backend."
          }
          onRetry={handleRefresh}
          retryLabel="Retry Loading"
          showHomeAction={false}
        />
      </div>
    );
  }

  const isOrdersPartial = !dataset.ordersScope.isComplete;
  const isProductsPartial = !dataset.productsScope.isComplete;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={t("admin.storeOverview")}
        description={t("admin.storeOverviewDesc")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
            >
              {t("admin.refreshData")}
            </Button>
            <Link
              href="/admin/products/new"
              className="inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-4 text-xs font-medium tracking-[0.08em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
            >
              {t("admin.addProduct")}
            </Link>
          </div>
        }
      />

      {/* Date Range Filter Strip */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 shadow-editorial-xs sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter order metrics by date range"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ANALYTICS_DATE_RANGES.map((range) => {
            const isSelected = dateRange === range.id;
            return (
              <button
                key={range.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setDateRange(range.id)}
                className={cn(
                  "inline-flex h-8 items-center justify-center rounded-[var(--radius-sm)] px-3 text-xs font-medium transition-editorial cursor-pointer",
                  isSelected
                    ? "bg-brand-black text-brand-white"
                    : "text-muted hover:bg-surface-subtle hover:text-heading",
                )}
              >
                {range.label}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-muted">
          Dataset: {dataset.ordersScope.fetchedCount} of{" "}
          {dataset.ordersScope.totalCount} orders ·{" "}
          {dataset.productsScope.fetchedCount} of{" "}
          {dataset.productsScope.totalCount} products
        </p>
      </div>

      {/* Partial Dataset Warning (Only shown if capped or a page failed) */}
      {isOrdersPartial || isProductsPartial ? (
        <div
          role="status"
          className="rounded-[var(--radius-md)] border border-brand-gold/50 bg-warning-bg px-4 py-3 text-xs text-heading"
        >
          <p className="font-semibold">Partial Dataset Notice</p>
          <p className="mt-0.5 text-muted">
            {isOrdersPartial
              ? `Orders metrics reflect ${dataset.ordersScope.fetchedCount} of ${dataset.ordersScope.totalCount} orders (${dataset.ordersScope.fetchedPages}/${dataset.ordersScope.totalPages} pages). `
              : ""}
            {isProductsPartial
              ? `Product inventory reflects ${dataset.productsScope.fetchedCount} of ${dataset.productsScope.totalCount} products (${dataset.productsScope.fetchedPages}/${dataset.productsScope.totalPages} pages).`
              : ""}
          </p>
        </div>
      ) : null}

      {/* Primary KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label={t("admin.kpi.confirmedRevenue")}
          value={formatEgp(orderMetrics.confirmedRevenueEgp)}
          trend={`AOV: ${formatEgp(orderMetrics.averageOrderValueEgp)} · ${orderMetrics.confirmedOrderCount} confirmed`}
          trendPositive={orderMetrics.confirmedOrderCount > 0}
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M10 3V17M13.5 6.2C13.5 4.9 11.9 4.2 10 4.2C8.1 4.2 6.75 5 6.75 6.3C6.75 9.5 13.5 8.5 13.5 12.6C13.5 14 12 15.2 10 15.2C8 15.2 6.5 14.3 6.5 13"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          }
        />

        <AdminStatCard
          label={t("admin.kpi.ordersInRange")}
          value={String(orderMetrics.totalOrders)}
          trend={`${orderMetrics.byStatus.pending} pending (${formatEgp(orderMetrics.pendingOrderValueEgp)}) · ${orderMetrics.byStatus.delivered} delivered`}
          trendPositive={orderMetrics.byStatus.pending === 0}
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M4.25 6.75H15.75L14.95 15.5C14.88 16.22 14.28 16.75 13.56 16.75H6.44C5.72 16.75 5.12 16.22 5.05 15.5L4.25 6.75Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          }
        />

        <AdminStatCard
          label={t("admin.kpi.productsStock")}
          value={String(inventorySummary.totalProducts)}
          trend={`${inventorySummary.activeProducts} active · ${inventorySummary.lowStockProducts} low · ${inventorySummary.outOfStockProducts} out`}
          trendPositive={
            inventorySummary.lowStockProducts === 0 &&
            inventorySummary.outOfStockProducts === 0
          }
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M10 2.75L16.5 6.25V13.75L10 17.25L3.5 13.75V6.25L10 2.75Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          }
        />

        <AdminStatCard
          label={t("admin.kpi.categories")}
          value={String(categoryMetrics.totalCategories)}
          trend={`${categoryMetrics.activeCategories} active · ${orderMetrics.uniqueOrderingCustomers} ordering customers`}
          trendPositive={categoryMetrics.activeCategories > 0}
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M3 5.5A1.5 1.5 0 0 1 4.5 4H8.2L9.8 5.75H15.5A1.5 1.5 0 0 1 17 7.25V14.5A1.5 1.5 0 0 1 15.5 16H4.5A1.5 1.5 0 0 1 3 14.5V5.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          }
        />
      </div>

      {/* Real Data Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <RevenueAndOrdersChart
          series={timeSeries}
          isPartial={isOrdersPartial}
        />
        <OrdersByStatusChart
          byStatus={orderMetrics.byStatus}
          totalOrders={orderMetrics.totalOrders}
        />
        <InventoryHealthChart inventory={inventorySummary} />
      </div>

      {/* Recent Orders + Top Performing Products */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs xl:col-span-8">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h3 className="text-sm font-semibold text-heading">
                {t("admin.recentOrders")}
              </h3>
              <p className="mt-0.5 text-[11px] text-muted">
                {t("admin.ordersTitle")}
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-brand-gold hover:underline"
            >
              {t("admin.viewAllOrders")}
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-xs font-medium text-heading">
                No orders recorded yet
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Customer orders placed at checkout will appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[36rem] text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted">
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 pr-3">Total</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-3 font-mono font-semibold text-heading">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-3 text-foreground">
                        {order.customerName || order.shippingAddress.fullName}
                      </td>
                      <td className="py-3 pr-3 text-muted">
                        {formatShortDate(order.timestamps.createdAt)}
                      </td>
                      <td className="py-3 pr-3 font-medium text-heading">
                        {formatEgp(order.totalEgp)}
                      </td>
                      <td className="py-3 pr-3">
                        <AdminStatusBadge status={order.status} />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-medium text-brand-black underline-offset-4 hover:text-brand-gold hover:underline"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs xl:col-span-4">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h3 className="text-sm font-semibold text-heading">
                Top Performing Products
              </h3>
              <p className="mt-0.5 text-[11px] text-muted">
                Derived from confirmed order snapshots
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-brand-gold hover:underline"
            >
              Manage
            </Link>
          </div>

          {topProducts.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-xs font-medium text-heading">
                No confirmed product sales in this range
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Rankings update once orders are approved or delivered.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {topProducts.map((product, index) => (
                <li
                  key={`${product.productId || product.name}-${index}`}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-heading">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {product.unitsSold}{" "}
                      {product.unitsSold === 1 ? "unit" : "units"} sold
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-brand-black">
                    {formatEgp(product.revenueEgp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Low Stock Alerts + Unavailable Metrics Disclosure */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h3 className="text-sm font-semibold text-heading">
                Low &amp; Out-of-Stock Alerts
              </h3>
              <p className="mt-0.5 text-[11px] text-muted">
                Variant stock threshold: ≤ {LOW_STOCK_THRESHOLD} units
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-brand-gold hover:underline"
            >
              All Products
            </Link>
          </div>

          {inventorySummary.lowStockItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs font-medium text-heading">
                All product variants are well stocked
              </p>
              <p className="mt-1 text-[11px] text-muted">
                No variants are currently at or below {LOW_STOCK_THRESHOLD}{" "}
                units.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {inventorySummary.lowStockItems.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-medium text-heading">
                        {item.name}
                      </p>
                      {item.totalStock === 0 ? (
                        <Badge variant="danger" size="sm">
                          Out of Stock
                        </Badge>
                      ) : (
                        <Badge variant="gold" size="sm">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted">
                      SKU: {item.sku || "—"} · Total: {item.totalStock} · Lowest
                      variant: {item.lowestVariantStock}
                    </p>
                  </div>
                  <Link
                    href={`/admin/products/${item.id}/edit`}
                    className="shrink-0 text-xs font-medium text-brand-gold hover:underline"
                  >
                    Restock
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div>
              <h3 className="text-sm font-semibold text-heading">
                Unavailable Business Analytics
              </h3>
              <p className="mt-0.5 text-[11px] text-muted">
                Requires dedicated Backend analytics &amp; telemetry APIs
              </p>
            </div>
            <Badge variant="outline" size="sm">
              Not Connected
            </Badge>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted">
            To keep dashboard reporting accurate, the following metrics are not
            fabricated and remain unavailable until dedicated Backend endpoints
            are added:
          </p>

          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {UNAVAILABLE_METRICS.map((label) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-border/70 bg-background px-3 py-2 text-xs text-muted"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-warm-beige-dark"
                />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
