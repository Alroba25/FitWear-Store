"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button, Card, Skeleton, SlideUp } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { ORDER_STATUS_META } from "@/features/account/data/mock-account";
import { useSavedAddresses } from "@/features/account/hooks/use-account-store";
import { useAuth } from "@/features/auth";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import { useTranslation } from "@/providers/settings-provider";
import { useWishlist } from "@/providers/wishlist-provider";
import { fetchMyOrders } from "@/services/order.service";
import { isApiError } from "@/types/api";

function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function AccountOverviewView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const activeUserId = user?.id ?? null;
  const { addresses } = useSavedAddresses();
  const { count: wishlistCount } = useWishlist();

  const [retryToken, setRetryToken] = useState(0);
  const requestKey = activeUserId ? `${activeUserId}::${retryToken}` : "";
  const [ordersState, setOrdersState] = useState<{
    key: string;
    orders: AdaptedOrder[];
    total: number;
    error: string | null;
  }>({ key: "", orders: [], total: 0, error: null });

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchMyOrders({ page: 1, limit: 20, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setOrdersState({
          key: requestKey,
          orders: res.orders,
          total: res.pagination.total,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setOrdersState({
          key: requestKey,
          orders: [],
          total: 0,
          error: isApiError(error)
            ? error.message
            : "Unable to load recent orders.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, requestKey]);

  const isOrdersLoading =
    Boolean(activeUserId) && ordersState.key !== requestKey;
  const orders = ordersState.key === requestKey ? ordersState.orders : [];
  const totalOrders = ordersState.key === requestKey ? ordersState.total : 0;
  const ordersError =
    ordersState.key === requestKey ? ordersState.error : null;

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "pending" ||
      order.status === "approved" ||
      order.status === "processing",
  ).length;
  const recentOrders = orders.slice(0, 3);

  const displayName = user?.fullName ?? "Member";
  const defaultAddress =
    addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;

  return (
    <SlideUp className="space-y-8">
      {/* Welcome Banner */}
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-editorial-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="gold" dot>
            {user?.role === "admin" ? "Administrator Account" : "FitWear Member"}
          </Badge>
          {user?.memberSince ? (
            <Badge variant="outline">Since {user.memberSince}</Badge>
          ) : null}
        </div>

        <h1 className="mt-4 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
          {t("account.welcome", { name: displayName })}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          You are signed in as{" "}
          <span className="font-medium text-heading">{user?.email}</span>. Track
          your live FitWear orders, review delivery details, and access your
          saved wishlist and local addresses below.
        </p>
      </section>

      {/* Quick Statistics */}
      <section aria-label={t("account.nav.overview")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card padding="md">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
              {t("account.nav.orders")}
            </p>
            {isOrdersLoading ? (
              <Skeleton className="mt-2 h-9 w-16" />
            ) : (
              <p className="mt-2 font-display text-3xl font-medium text-heading">
                {totalOrders}
              </p>
            )}
            <p className="mt-1 text-xs text-subtle">
              {t("account.ordersTitle")}
            </p>
          </Card>

          <Card padding="md">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
              {t("admin.kpi.ordersInRange")}
            </p>
            {isOrdersLoading ? (
              <Skeleton className="mt-2 h-9 w-16" />
            ) : (
              <p className="mt-2 font-display text-3xl font-medium text-brand-gold">
                {pendingOrders}
              </p>
            )}
            <p className="mt-1 text-xs text-subtle">
              {t("common.active")}
            </p>
          </Card>

          <Card padding="md">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
              {t("account.nav.wishlist")}
            </p>
            <p className="mt-2 font-display text-3xl font-medium text-heading">
              {wishlistCount}
            </p>
            <p className="mt-1 text-xs text-subtle">
              {t("account.wishlistTitle")}
            </p>
          </Card>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-display text-xl font-medium text-heading">
              Recent Orders
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Your latest FitWear orders and current statuses
            </p>
          </div>
          <Link
            href="/account/orders"
            className="text-xs font-medium tracking-[0.08em] uppercase text-brand-black underline-offset-4 transition-editorial hover:text-brand-gold hover:underline"
          >
            View All
          </Link>
        </div>

        {isOrdersLoading ? (
          <div className="mt-4 space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : ordersError ? (
          <div role="alert" className="py-6 text-center">
            <p className="text-sm text-danger">{ordersError}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setRetryToken((t) => t + 1)}
            >
              Retry
            </Button>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted">
              You haven&apos;t placed any orders yet.
            </p>
            <Link
              href="/shop"
              className="mt-4 inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {recentOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <li
                  key={order.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-heading">
                        {order.orderNumber}
                      </span>
                      <Badge variant={meta.badgeVariant} size="sm">
                        {meta.label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {formatOrderDate(order.timestamps.createdAt)} ·{" "}
                      {order.itemCount}{" "}
                      {order.itemCount === 1 ? "item" : "items"} ·{" "}
                      <strong className="font-medium text-heading">
                        {formatEgp(order.totalEgp)}
                      </strong>
                    </p>
                  </div>

                  <Link
                    href={`/account/orders/${order.id}`}
                    className="inline-flex h-9 w-fit items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-4 text-xs font-medium text-brand-black transition-editorial hover:border-brand-black hover:bg-brand-black hover:text-brand-white"
                  >
                    View Details
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Quick Links & Account Summary */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card padding="md" className="flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              Profile Summary
            </p>
            <h2 className="mt-2 font-display text-lg font-medium text-heading">
              {displayName}
            </h2>
            <p className="mt-1 text-sm text-muted">{user?.email ?? "—"}</p>
            <p className="mt-0.5 text-sm text-muted">{user?.phone ?? "—"}</p>
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <Link
              href="/account/profile"
              className="text-xs font-medium tracking-[0.08em] uppercase text-brand-black underline-offset-4 hover:text-brand-gold hover:underline"
            >
              View Profile →
            </Link>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              Default Delivery Address
            </p>
            {defaultAddress ? (
              <>
                <h2 className="mt-2 font-display text-lg font-medium text-heading">
                  {defaultAddress.label} · {defaultAddress.governorate}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {defaultAddress.streetAddress}, {defaultAddress.buildingNumber}
                </p>
                <p className="text-sm text-muted">
                  {defaultAddress.cityArea}, {defaultAddress.governorate}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">
                No saved addresses yet.
              </p>
            )}
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <Link
              href="/account/addresses"
              className="text-xs font-medium tracking-[0.08em] uppercase text-brand-black underline-offset-4 hover:text-brand-gold hover:underline"
            >
              Manage Addresses ({addresses.length}) →
            </Link>
          </div>
        </Card>
      </div>
    </SlideUp>
  );
}
