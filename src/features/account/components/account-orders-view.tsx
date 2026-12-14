"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge, Button, Select, Skeleton, SlideUp } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { ORDER_STATUS_META } from "@/features/account/data/mock-account";
import type { OrderStatus } from "@/features/account/types/account";
import { useAuth } from "@/features/auth";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import { fetchMyOrders } from "@/services/order.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError, type BackendPagination } from "@/types/api";

const PAGE_SIZE = 10;

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Rejected", value: "rejected" },
];

const ORDER_SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
];

function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function AccountOrdersView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const activeUserId = user?.id ?? null;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [retryToken, setRetryToken] = useState(0);

  const requestKey = activeUserId
    ? `${activeUserId}::${statusFilter}::${page}::${retryToken}`
    : "";

  const [fetchState, setFetchState] = useState<{
    key: string;
    orders: AdaptedOrder[];
    pagination: BackendPagination;
    error: string | null;
  }>({
    key: "",
    orders: [],
    pagination: { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 },
    error: null,
  });

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchMyOrders({
      page,
      limit: PAGE_SIZE,
      status: statusFilter === "all" ? undefined : statusFilter,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          orders: result.orders,
          pagination: result.pagination,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          orders: [],
          pagination: { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 },
          error: isApiError(error)
            ? error.message
            : "Unable to load your orders right now. Please try again.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, page, statusFilter, requestKey]);

  const isLoading = Boolean(activeUserId) && fetchState.key !== requestKey;
  const liveOrders = useMemo(
    () => (fetchState.key === requestKey ? fetchState.orders : []),
    [fetchState.key, fetchState.orders, requestKey],
  );
  const pagination =
    fetchState.key === requestKey
      ? fetchState.pagination
      : { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 };
  const errorMessage = fetchState.key === requestKey ? fetchState.error : null;

  const displayedOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = q
      ? liveOrders.filter((order) =>
          order.orderNumber.toLowerCase().includes(q),
        )
      : liveOrders;

    return [...matched].sort((a, b) => {
      const diff =
        new Date(b.timestamps.createdAt).getTime() -
        new Date(a.timestamps.createdAt).getTime();
      return sortOrder === "newest" ? diff : -diff;
    });
  }, [liveOrders, searchQuery, sortOrder]);

  const hasFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <SlideUp className="space-y-6">
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-editorial-xs sm:p-8">
        <div className="border-b border-border pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
                {t("account.nav.orders")}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {t("account.ordersTitle")}
              </p>
            </div>
            {!isLoading && !errorMessage ? (
              <Badge variant="outline">
                {pagination.total} {pagination.total === 1 ? "order" : "orders"}
              </Badge>
            ) : null}
          </div>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <label htmlFor="orders-search" className="sr-only">
              Search by order number
            </label>
            <input
              id="orders-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order number (e.g. FW-2026...)"
              className="h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-background px-3.5 text-sm text-brand-black placeholder:text-subtle transition-editorial focus:border-brand-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
          </div>

          <div className="sm:col-span-4">
            <Select
              aria-label="Filter by order status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | OrderStatus);
                setPage(1);
              }}
              options={STATUS_FILTER_OPTIONS}
            />
          </div>

          <div className="sm:col-span-3">
            <Select
              aria-label="Sort orders"
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value as "newest" | "oldest")
              }
              options={ORDER_SORT_OPTIONS}
            />
          </div>
        </div>

        {/* Order List States */}
        {isLoading ? (
          <div aria-busy="true" className="mt-6 space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-6 py-12 text-center"
          >
            <p className="font-display text-xl font-medium text-heading">
              Unable to load orders
            </p>
            <p className="mt-2 max-w-sm text-sm text-danger">{errorMessage}</p>
            <Button
              variant="primary"
              size="sm"
              className="mt-5"
              onClick={() => setRetryToken((t) => t + 1)}
            >
              Try Again
            </Button>
          </div>
        ) : displayedOrders.length > 0 ? (
          <>
            <ul className="mt-6 space-y-4">
              {displayedOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <li
                    key={order.id}
                    className="rounded-[var(--radius-md)] border border-border bg-background p-4 transition-editorial hover:border-border-strong sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-semibold text-heading">
                            {order.orderNumber}
                          </span>
                          <Badge variant={meta.badgeVariant} size="sm" dot>
                            {meta.label}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span>
                            Placed {formatOrderDate(order.timestamps.createdAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {order.itemCount}{" "}
                            {order.itemCount === 1 ? "item" : "items"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{order.shippingAddress.governorate}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:border-t-0 sm:pt-0">
                        <div className="sm:text-right">
                          <p className="text-[11px] uppercase tracking-[0.08em] text-subtle">
                            Total
                          </p>
                          <p className="text-base font-semibold text-brand-black">
                            {formatEgp(order.totalEgp)}
                          </p>
                        </div>

                        <Link
                          href={`/account/orders/${order.id}`}
                          className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-4 text-xs font-medium tracking-[0.08em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Server-Side Pagination */}
            {pagination.totalPages > 1 ? (
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <p className="text-xs text-muted">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-border bg-background px-6 py-12 text-center">
            <p className="font-display text-xl font-medium text-heading">
              {hasFilters ? "No matching orders found" : "No orders yet"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              {hasFilters
                ? "Try clearing your status filter or searching for a different order number."
                : "When you place a FitWear order, it will appear here with live status updates."}
            </p>
            {hasFilters ? (
              <Button
                variant="outline"
                size="sm"
                className="mt-5"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            ) : (
              <Link
                href="/shop"
                className="mt-5 inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
              >
                Explore Shop
              </Link>
            )}
          </div>
        )}
      </section>
    </SlideUp>
  );
}
