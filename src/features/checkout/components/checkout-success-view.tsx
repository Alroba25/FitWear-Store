"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Badge, Button, Container, Skeleton } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import {
  getServerLastConfirmedOrder,
  readLastConfirmedOrder,
  subscribeLastConfirmedOrder,
  writeLastConfirmedOrder,
} from "@/lib/checkout-storage";
import { fetchOrderById } from "@/services/order.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

function subscribeHydration(): () => void {
  return () => {};
}

function formatStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function CheckoutSuccessView() {
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const orderIdParam = searchParams.get("orderId")?.trim() || null;

  const cachedOrder = useSyncExternalStore(
    subscribeLastConfirmedOrder,
    readLastConfirmedOrder,
    getServerLastConfirmedOrder,
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );

  const cachedMatchesParam =
    cachedOrder !== null &&
    (!orderIdParam || cachedOrder.id === orderIdParam);

  const [retryToken, setRetryToken] = useState(0);
  const fetchKey = orderIdParam ? `${orderIdParam}::${retryToken}` : "";
  const [fetchedState, setFetchedState] = useState<{
    key: string;
    order: AdaptedOrder | null;
    error: string | null;
  }>({ key: "", order: null, error: null });

  const shouldFetchFromBackend =
    isHydrated && Boolean(orderIdParam) && !cachedMatchesParam;

  useEffect(() => {
    if (!shouldFetchFromBackend || !orderIdParam) return;
    const controller = new AbortController();

    fetchOrderById(orderIdParam, controller.signal)
      .then((order) => {
        if (controller.signal.aborted) return;
        writeLastConfirmedOrder(order);
        setFetchedState({ key: fetchKey, order, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setFetchedState({
          key: fetchKey,
          order: null,
          error: isApiError(error)
            ? error.message
            : "Unable to load your order confirmation.",
        });
      });

    return () => controller.abort();
  }, [shouldFetchFromBackend, orderIdParam, fetchKey]);

  const isLoading =
    !isHydrated || (shouldFetchFromBackend && fetchedState.key !== fetchKey);
  const order = cachedMatchesParam
    ? cachedOrder
    : fetchedState.key === fetchKey
      ? fetchedState.order
      : null;
  const loadError =
    !cachedMatchesParam && fetchedState.key === fetchKey
      ? fetchedState.error
      : null;

  if (isLoading) {
    return (
      <main className="flex-1 bg-background py-12">
        <Container size="narrow">
          <Skeleton className="h-96 w-full" />
        </Container>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background py-16">
        <Container size="narrow" className="text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
            Order Confirmation
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium text-heading">
            Unable to Load Order
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            {loadError}
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              variant="primary"
              onClick={() => setRetryToken((t) => t + 1)}
            >
              {t("common.retry")}
            </Button>
            <Link
              href="/account/orders"
              className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:border-brand-black"
            >
              {t("nav.myOrders")}
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background py-16">
        <Container size="narrow" className="text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
            Order Confirmation
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium text-heading">
            No recent order found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Start exploring our collections and complete checkout to view your
            order confirmation summary here.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex h-12 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
          >
            Continue Shopping
          </Link>
        </Container>
      </main>
    );
  }

  const originalSubtotalEgp = order.subtotalEgp + order.discountEgp;

  return (
    <main className="flex-1 bg-background py-10 sm:py-14 lg:py-16">
      <Container size="narrow" className="space-y-8">
        {/* Success Hero Card */}
        <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 text-center shadow-editorial-xs sm:p-10">
          <span
            aria-hidden="true"
            className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-brand-gold/50 bg-accent-soft text-brand-gold"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
              <path
                d="M5 13L9.5 17.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <div className="mt-5 flex justify-center">
            <Badge variant="gold" dot>
              Status: {formatStatusLabel(order.status)}
            </Badge>
          </div>

          <h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-heading sm:text-4xl">
            {t("checkout.successTitle")}
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            {t("checkout.successEyebrow")}
          </p>

          <div className="mt-6 inline-flex flex-col items-center rounded-[var(--radius-md)] border border-border bg-background px-6 py-3">
            <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-subtle">
              {t("checkout.orderNumber")}
            </span>
            <span className="mt-1 font-mono text-base font-semibold tracking-wider text-heading">
              {order.orderNumber}
            </span>
          </div>
        </section>

        {/* Shipping Address & Order Summary */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Shipping Address */}
          <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 sm:p-6 md:col-span-5">
            <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              {t("checkout.step1")}
            </h2>
            <p className="mt-3 text-sm font-semibold text-heading">
              {order.shippingAddress.fullName}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {order.shippingAddress.phone}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-foreground">
              {order.shippingAddress.streetAddress},{" "}
              {order.shippingAddress.buildingNumber}
              {order.shippingAddress.apartmentFloor
                ? `, ${order.shippingAddress.apartmentFloor}`
                : ""}
              <br />
              {order.shippingAddress.cityArea},{" "}
              {order.shippingAddress.governorate}, Egypt
            </p>
            {order.shippingAddress.notes ? (
              <p className="mt-3 border-t border-border pt-3 text-xs text-muted">
                Note: {order.shippingAddress.notes}
              </p>
            ) : null}
            {order.estimatedDelivery ? (
              <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
                Estimated Delivery:{" "}
                <strong className="font-medium text-heading">
                  {order.estimatedDelivery}
                </strong>
              </p>
            ) : null}
          </section>

          {/* Ordered Items & Totals */}
          <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 sm:p-6 md:col-span-7">
            <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              {t("cart.orderSummary")} ({order.itemCount})
            </h2>

            <ul className="mt-4 divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-3 py-3 first:pt-0">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle">
                    {item.productImage ? (
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        fill
                        sizes="56px"
                        className="object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-surface-warm text-[9px] text-muted">
                        FW
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-heading">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.color} · Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-brand-black">
                    {formatEgp(item.lineSubtotalEgp)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t("cart.subtotal")}</dt>
                <dd className="font-medium text-heading">
                  {formatEgp(
                    order.discountEgp > 0
                      ? originalSubtotalEgp
                      : order.subtotalEgp,
                  )}
                </dd>
              </div>
              {order.discountEgp > 0 ? (
                <div className="flex items-center justify-between">
                  <dt className="text-success">{t("cart.savings")}</dt>
                  <dd className="font-medium text-success">
                    &minus;{formatEgp(order.discountEgp)}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between">
                <dt className="text-muted">
                  {t("checkout.shippingCost")} ({order.shippingZoneName})
                </dt>
                <dd className="font-medium text-heading">
                  {order.shippingEgp === 0 ? (
                    <span className="text-brand-gold">0 EGP</span>
                  ) : (
                    formatEgp(order.shippingEgp)
                  )}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-border pt-3">
                <dt className="text-xs font-semibold tracking-[0.1em] uppercase text-heading">
                  {t("cart.total")}
                </dt>
                <dd className="text-lg font-semibold text-brand-black">
                  {formatEgp(order.totalEgp)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Continue Shopping CTA */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/shop"
            className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:w-auto"
          >
            {t("cart.continueShopping")}
          </Link>
          <Link
            href="/"
            className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-7 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:border-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:w-auto"
          >
            {t("common.backHome")}
          </Link>
        </div>
      </Container>
    </main>
  );
}
