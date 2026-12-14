"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button, Select, Skeleton } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import {
  AdminDataTable,
  AdminEmptyState,
  AdminFilters,
  AdminPageHeader,
  AdminPagination,
  AdminSearch,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { useAuth } from "@/features/auth";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import { useTranslation } from "@/providers/settings-provider";
import { fetchAdminOrders } from "@/services/admin-order.service";
import {
  isApiError,
  type BackendOrderStatus,
  type BackendPagination,
} from "@/types/api";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Rejected", value: "rejected" },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function AdminOrdersView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const activeUserId = user?.id ?? null;

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BackendOrderStatus>(
    "all",
  );
  const [page, setPage] = useState(1);
  const [refreshToken, setRefreshToken] = useState(0);

  const requestKey = activeUserId
    ? `${activeUserId}::${statusFilter}::${page}::${refreshToken}`
    : "";

  const [loadState, setLoadState] = useState<{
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

    fetchAdminOrders({
      page,
      limit: PAGE_SIZE,
      status: statusFilter === "all" ? undefined : statusFilter,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          orders: res.orders,
          pagination: res.pagination,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          orders: [],
          pagination: { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 },
          error: isApiError(error)
            ? error.message
            : "Unable to load orders from the Backend.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, page, statusFilter, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const orders = useMemo(
    () => (loadState.key === requestKey ? loadState.orders : []),
    [loadState.key, loadState.orders, requestKey],
  );
  const pagination =
    loadState.key === requestKey
      ? loadState.pagination
      : { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 };
  const loadError = loadState.key === requestKey ? loadState.error : null;

  const displayedOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q),
    );
  }, [orders, query]);

  return (
    <div>
      <AdminPageHeader
        title={t("admin.ordersTitle")}
        description="Inspect live customer orders, filter by status, and execute verified fulfillment transitions."
      />

      <AdminFilters>
        <AdminSearch
          value={query}
          onChange={setQuery}
          placeholder={t("admin.searchPlaceholder")}
          className="w-full sm:w-64"
        />
        <div className="w-full sm:w-44">
          <Select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | BackendOrderStatus);
              setPage(1);
            }}
            options={STATUS_OPTIONS}
          />
        </div>
      </AdminFilters>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-6 text-center"
        >
          <p className="text-sm font-medium text-danger">{loadError}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setRefreshToken((t) => t + 1)}
          >
            Retry
          </Button>
        </div>
      ) : displayedOrders.length === 0 ? (
        <AdminEmptyState
          title="No matching orders"
          description="Try adjusting your search or status filter."
        />
      ) : (
        <>
          <AdminDataTable>
            <table className="w-full min-w-[48rem] text-start text-xs">
              <thead className="border-b border-border bg-background text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">{t("admin.col.orderNumber")}</th>
                  <th className="px-4 py-3">{t("admin.col.customer")}</th>
                  <th className="px-4 py-3">{t("admin.col.date")}</th>
                  <th className="px-4 py-3">{t("admin.col.items")}</th>
                  <th className="px-4 py-3">{t("admin.col.total")}</th>
                  <th className="px-4 py-3">{t("admin.col.stock")}</th>
                  <th className="px-4 py-3">{t("admin.col.status")}</th>
                  <th className="px-4 py-3 text-end">{t("admin.col.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {displayedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-heading">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-heading">
                        {order.customerName}
                      </p>
                      {order.customerEmail ? (
                        <p className="text-[11px] text-muted">
                          {order.customerEmail}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatDate(order.timestamps.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {order.itemCount}
                    </td>
                    <td className="px-4 py-3 font-semibold text-heading">
                      {formatEgp(order.totalEgp)}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-muted">
                      {order.inventoryRestored
                        ? "Restored"
                        : order.inventoryDeducted
                          ? "Deducted"
                          : "Pending"}
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium text-heading underline-offset-4 hover:text-brand-gold hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminDataTable>

          <AdminPagination
            page={pagination.page}
            totalPages={Math.max(1, pagination.totalPages)}
            totalItems={pagination.total}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
