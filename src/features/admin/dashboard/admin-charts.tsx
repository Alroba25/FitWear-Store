"use client";

import { useState } from "react";
import { formatEgp } from "@/constants/homepage";
import {
  LOW_STOCK_THRESHOLD,
  ORDER_STATUS_LIST,
  type ProductInventorySummary,
  type TimeSeriesPoint,
} from "@/lib/admin-analytics";
import { cn } from "@/lib/cn";
import type { BackendOrderStatus } from "@/types/api";

const STATUS_META: Record<
  BackendOrderStatus,
  { label: string; barClass: string }
> = {
  pending: { label: "Pending", barClass: "bg-brand-gold" },
  approved: { label: "Approved", barClass: "bg-brand-charcoal" },
  processing: { label: "Processing", barClass: "bg-info" },
  shipped: { label: "Shipped", barClass: "bg-brand-black" },
  delivered: { label: "Delivered", barClass: "bg-success" },
  cancelled: { label: "Cancelled", barClass: "bg-muted" },
  rejected: { label: "Rejected", barClass: "bg-danger" },
};

/* ==========================================================================
   1. Revenue & Orders Over Time Chart (Real Backend Order Dates)
   ========================================================================== */
export interface RevenueAndOrdersChartProps {
  series: TimeSeriesPoint[];
  isPartial: boolean;
}

export function RevenueAndOrdersChart({
  series,
  isPartial,
}: RevenueAndOrdersChartProps) {
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const visibleSeries = series.slice(-14);
  const maxVal = Math.max(
    1,
    ...visibleSeries.map((pt) =>
      metric === "revenue" ? pt.confirmedRevenueEgp : pt.orderCount,
    ),
  );

  const activePoint =
    hoveredIndex !== null ? visibleSeries[hoveredIndex] ?? null : null;

  return (
    <section
      aria-label="Confirmed revenue and orders over time"
      className="flex flex-col rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3.5">
        <div>
          <h3 className="text-sm font-semibold text-heading">
            {metric === "revenue"
              ? "Confirmed Revenue Over Time"
              : "Orders Over Time"}
          </h3>
          <p className="mt-0.5 text-[11px] text-muted">
            {metric === "revenue"
              ? "Approved, processing, shipped & delivered orders"
              : "All orders grouped by creation date"}
            {isPartial ? " (partial dataset)" : ""}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select chart metric"
          className="inline-flex rounded-[var(--radius-sm)] border border-border bg-background p-0.5"
        >
          <button
            type="button"
            onClick={() => setMetric("revenue")}
            aria-pressed={metric === "revenue"}
            className={cn(
              "rounded-[var(--radius-sm)] px-2.5 py-1 text-[11px] font-medium transition-editorial cursor-pointer",
              metric === "revenue"
                ? "bg-brand-black text-brand-white"
                : "text-muted hover:text-heading",
            )}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMetric("orders")}
            aria-pressed={metric === "orders"}
            className={cn(
              "rounded-[var(--radius-sm)] px-2.5 py-1 text-[11px] font-medium transition-editorial cursor-pointer",
              metric === "orders"
                ? "bg-brand-black text-brand-white"
                : "text-muted hover:text-heading",
            )}
          >
            Orders
          </button>
        </div>
      </div>

      {/* Live Tooltip Strip */}
      <div className="mt-3 flex min-h-6 items-center justify-between text-xs">
        {activePoint ? (
          <>
            <span className="font-medium text-heading">{activePoint.label}</span>
            <span className="font-semibold text-brand-gold">
              {formatEgp(activePoint.confirmedRevenueEgp)} ·{" "}
              {activePoint.orderCount}{" "}
              {activePoint.orderCount === 1 ? "order" : "orders"}
            </span>
          </>
        ) : (
          <span className="text-[11px] text-muted">
            {visibleSeries.length > 0
              ? `Showing latest ${visibleSeries.length} active ${visibleSeries.length === 1 ? "day" : "days"} — hover a bar for details`
              : "No order activity in the selected range"}
          </span>
        )}
      </div>

      {visibleSeries.length === 0 ? (
        <div className="mt-4 flex h-44 flex-col items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-border bg-background/60 px-4 text-center">
          <p className="text-xs font-medium text-heading">
            No order data in this period
          </p>
          <p className="mt-1 text-[11px] text-muted">
            Select a broader date range or wait for new customer orders.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex h-44 items-end gap-1.5 sm:gap-2">
          {visibleSeries.map((pt, index) => {
            const value =
              metric === "revenue" ? pt.confirmedRevenueEgp : pt.orderCount;
            const heightPct = Math.max(value > 0 ? 8 : 3, (value / maxVal) * 100);
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={pt.dateKey}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <button
                  type="button"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  aria-label={`${pt.label}: ${formatEgp(pt.confirmedRevenueEgp)} confirmed revenue, ${pt.orderCount} orders`}
                  className="flex h-full w-full items-end justify-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-gold rounded-t-[var(--radius-sm)] cursor-pointer"
                >
                  <span
                    style={{ height: `${heightPct}%` }}
                    className={cn(
                      "w-full max-w-[28px] rounded-t-[var(--radius-sm)] transition-all duration-200",
                      value === 0
                        ? "bg-brand-warm-beige/60"
                        : isHovered
                          ? "bg-brand-gold"
                          : metric === "revenue"
                            ? "bg-brand-black"
                            : "bg-brand-charcoal",
                    )}
                  />
                </button>
                <span className="max-w-full truncate text-[9px] text-muted">
                  {pt.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ==========================================================================
   2. Orders by Status Chart
   ========================================================================== */
export interface OrdersByStatusChartProps {
  byStatus: Record<BackendOrderStatus, number>;
  totalOrders: number;
}

export function OrdersByStatusChart({
  byStatus,
  totalOrders,
}: OrdersByStatusChartProps) {
  return (
    <section
      aria-label="Orders grouped by status"
      className="flex flex-col rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs"
    >
      <div className="border-b border-border pb-3.5">
        <h3 className="text-sm font-semibold text-heading">Orders by Status</h3>
        <p className="mt-0.5 text-[11px] text-muted">
          Distribution across all {totalOrders}{" "}
          {totalOrders === 1 ? "order" : "orders"} in range
        </p>
      </div>

      {totalOrders === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-border bg-background/60 px-4 py-10 text-center">
          <p className="text-xs font-medium text-heading">No orders yet</p>
          <p className="mt-1 text-[11px] text-muted">
            Status counts will populate once orders are created.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {ORDER_STATUS_LIST.map((status) => {
            const count = byStatus[status] ?? 0;
            const pct = totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;
            const meta = STATUS_META[status];

            return (
              <li key={status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-heading">{meta.label}</span>
                  <span className="text-muted">
                    <strong className="font-semibold text-heading">
                      {count}
                    </strong>{" "}
                    ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    style={{ width: `${pct}%` }}
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      meta.barClass,
                    )}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ==========================================================================
   3. Product Inventory Health Chart (Variant-Level)
   ========================================================================== */
export interface InventoryHealthChartProps {
  inventory: ProductInventorySummary;
}

export function InventoryHealthChart({ inventory }: InventoryHealthChartProps) {
  const total = inventory.totalProducts;
  const inStockPct =
    total > 0 ? Math.round((inventory.inStockProducts / total) * 100) : 0;
  const lowStockPct =
    total > 0 ? Math.round((inventory.lowStockProducts / total) * 100) : 0;
  const outOfStockPct =
    total > 0 ? Math.max(0, 100 - inStockPct - lowStockPct) : 0;

  return (
    <section
      aria-label="Product inventory health"
      className="flex flex-col rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs"
    >
      <div className="border-b border-border pb-3.5">
        <h3 className="text-sm font-semibold text-heading">
          Product Inventory Health
        </h3>
        <p className="mt-0.5 text-[11px] text-muted">
          Variant-level stock status (low stock ≤ {LOW_STOCK_THRESHOLD} units)
        </p>
      </div>

      {total === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-border bg-background/60 px-4 py-10 text-center">
          <p className="text-xs font-medium text-heading">No products found</p>
          <p className="mt-1 text-[11px] text-muted">
            Add products to track variant inventory health.
          </p>
        </div>
      ) : (
        <div className="mt-5 flex flex-1 flex-col justify-between space-y-5">
          {/* Segmented Bar */}
          <div>
            <div
              role="img"
              aria-label={`Inventory breakdown: ${inventory.inStockProducts} in stock, ${inventory.lowStockProducts} low stock, ${inventory.outOfStockProducts} out of stock`}
              className="flex h-3.5 w-full overflow-hidden rounded-full bg-surface-subtle"
            >
              {inStockPct > 0 ? (
                <div
                  style={{ width: `${inStockPct}%` }}
                  className="bg-success transition-all duration-300"
                />
              ) : null}
              {lowStockPct > 0 ? (
                <div
                  style={{ width: `${lowStockPct}%` }}
                  className="bg-brand-gold transition-all duration-300"
                />
              ) : null}
              {outOfStockPct > 0 ? (
                <div
                  style={{ width: `${outOfStockPct}%` }}
                  className="bg-danger transition-all duration-300"
                />
              ) : null}
            </div>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-heading">
                <span className="h-2.5 w-2.5 rounded-full bg-success" />
                In Stock (Healthy)
              </dt>
              <dd className="font-semibold text-heading">
                {inventory.inStockProducts} ({inStockPct}%)
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-heading">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-gold" />
                Low Stock (≤ {LOW_STOCK_THRESHOLD} units)
              </dt>
              <dd className="font-semibold text-heading">
                {inventory.lowStockProducts} ({lowStockPct}%)
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-heading">
                <span className="h-2.5 w-2.5 rounded-full bg-danger" />
                Out of Stock (0 units)
              </dt>
              <dd className="font-semibold text-heading">
                {inventory.outOfStockProducts} ({outOfStockPct}%)
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted">
            <span>Active: {inventory.activeProducts}</span>
            <span>Inactive: {inventory.inactiveProducts}</span>
          </div>
        </div>
      )}
    </section>
  );
}
