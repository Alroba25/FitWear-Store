"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge, Button, Modal, Skeleton, SlideUp } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { ORDER_STATUS_META } from "@/features/account/data/mock-account";
import { OrderTrackingTimeline } from "@/features/account/components/order-tracking-timeline";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import {
  cancelOrderById,
  canCustomerCancelOrder,
  fetchOrderById,
} from "@/services/order.service";
import {
  isApiError,
  isForbiddenError,
  isNotFoundError,
} from "@/types/api";

export interface AccountOrderDetailsViewProps {
  orderId: string;
}

function formatDateTime(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildStatusNote(order: AdaptedOrder): string {
  switch (order.status) {
    case "pending":
      return "Your order has been received and is awaiting review and approval.";
    case "approved":
      return "Your order has been approved and inventory has been reserved for preparation.";
    case "processing":
      return "Your order is being prepared and packed for dispatch.";
    case "shipped":
      return "Your order has been handed over for delivery.";
    case "delivered":
      return "Your order has been marked as delivered.";
    case "cancelled":
      return order.cancellationReason
        ? `Order cancelled: ${order.cancellationReason}`
        : "This order has been cancelled.";
    case "rejected":
      return order.rejectionReason
        ? `Order rejected: ${order.rejectionReason}`
        : "This order was rejected during review.";
  }
}

export function AccountOrderDetailsView({
  orderId,
}: AccountOrderDetailsViewProps) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const activeUserId = user?.id ?? null;

  const [retryToken, setRetryToken] = useState(0);
  const requestKey = activeUserId ? `${activeUserId}::${orderId}::${retryToken}` : "";

  const [fetchState, setFetchState] = useState<{
    key: string;
    order: AdaptedOrder | null;
    errorKind: "not_found" | "forbidden" | "error" | null;
    errorMessage: string | null;
  }>({ key: "", order: null, errorKind: null, errorMessage: null });

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelReasonError, setCancelReasonError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelFeedback, setCancelFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);
  const cancellingRef = useRef(false);

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchOrderById(orderId, controller.signal)
      .then((order) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          order,
          errorKind: null,
          errorMessage: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (isForbiddenError(error)) {
          setFetchState({
            key: requestKey,
            order: null,
            errorKind: "forbidden",
            errorMessage: error.message,
          });
          return;
        }
        if (
          isNotFoundError(error) ||
          (isApiError(error) && error.status === 400)
        ) {
          setFetchState({
            key: requestKey,
            order: null,
            errorKind: "not_found",
            errorMessage: error.message,
          });
          return;
        }
        setFetchState({
          key: requestKey,
          order: null,
          errorKind: "error",
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load this order right now.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, orderId, requestKey]);

  const isLoading = Boolean(activeUserId) && fetchState.key !== requestKey;
  const order = fetchState.key === requestKey ? fetchState.order : null;
  const errorKind = fetchState.key === requestKey ? fetchState.errorKind : null;
  const errorMessage =
    fetchState.key === requestKey ? fetchState.errorMessage : null;

  const handleConfirmCancel = async () => {
    if (!order || cancellingRef.current) return;

    const trimmed = cancelReason.trim();
    if (trimmed.length > 0 && trimmed.length < 3) {
      setCancelReasonError(t("validation.cancelReasonMin"));
      return;
    }

    cancellingRef.current = true;
    setIsCancelling(true);
    setCancelReasonError(null);
    setCancelFeedback(null);

    try {
      const updatedOrder = await cancelOrderById(
        order.id,
        trimmed || undefined,
      );
      setFetchState({
        key: requestKey,
        order: updatedOrder,
        errorKind: null,
        errorMessage: null,
      });
      setIsCancelModalOpen(false);
      setCancelReason("");
      toast.success(
        t("toast.orderCancelledMsg", { orderNumber: updatedOrder.orderNumber }),
        {
          title: t("toast.orderCancelledTitle"),
          dedupeKey: `order-cancel-${updatedOrder.id}`,
        },
      );
      setCancelFeedback({
        variant: "success",
        message: t("toast.orderCancelledMsg", {
          orderNumber: updatedOrder.orderNumber,
        }),
      });
    } catch (error) {
      toast.apiError(
        error,
        "Unable to cancel this order right now. Please try again.",
        { dedupeKey: `order-cancel-error-${order.id}` },
      );
      setCancelFeedback({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to cancel this order right now. Please try again.",
      });
      setIsCancelModalOpen(false);
    } finally {
      cancellingRef.current = false;
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-6">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-[460px] w-full rounded-[var(--radius-lg)]" />
      </div>
    );
  }

  if (errorKind === "forbidden") {
    return (
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center shadow-editorial-xs">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
          403 · Access Restricted
        </p>
        <h1 className="mt-2 font-display text-2xl font-medium text-heading">
          Unable to View Order
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          {errorMessage ?? "You do not have permission to view this order."}
        </p>
        <Link
          href="/account/orders"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  if (errorKind === "not_found" || (!order && !errorKind)) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center shadow-editorial-xs">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
          404 · Order Not Found
        </p>
        <h1 className="mt-2 font-display text-2xl font-medium text-heading">
          Order Record Unavailable
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          {errorMessage ??
            "We could not find an order matching this ID in your FitWear account."}
        </p>
        <Link
          href="/account/orders"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  if (errorKind === "error" || !order) {
    return (
      <div
        role="alert"
        className="rounded-[var(--radius-lg)] border border-danger/30 bg-danger-bg p-8 text-center"
      >
        <h1 className="font-display text-2xl font-medium text-heading">
          Unable to Load Order
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-danger">
          {errorMessage}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="primary"
            onClick={() => setRetryToken((t) => t + 1)}
          >
            Try Again
          </Button>
          <Link
            href="/account/orders"
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-black"
          >
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const canCancel = canCustomerCancelOrder(order.status, user?.role);
  const originalSubtotalEgp = order.subtotalEgp + order.discountEgp;
  const formattedTimelineDates = {
    placed: formatDateTime(order.timestamps.createdAt),
    approved: formatDateTime(order.timestamps.approvedAt),
    shipped: formatDateTime(order.timestamps.shippedAt),
    delivered: formatDateTime(order.timestamps.deliveredAt),
  };

  return (
    <SlideUp className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] uppercase text-muted transition-editorial hover:text-heading"
        >
          ← {t("account.backToOrders")}
        </Link>

        {canCancel ? (
          <Button
            variant="outline"
            size="sm"
            disabled={isCancelling}
            onClick={() => {
              setCancelReasonError(null);
              setIsCancelModalOpen(true);
            }}
            className="border-danger/40 text-danger hover:border-danger hover:bg-danger-bg"
          >
            {t("account.cancelOrder")}
          </Button>
        ) : null}
      </div>

      {cancelFeedback ? (
        <div
          role={cancelFeedback.variant === "error" ? "alert" : "status"}
          className={
            cancelFeedback.variant === "error"
              ? "rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger"
              : "rounded-[var(--radius-md)] border border-brand-gold/40 bg-accent-soft px-4 py-3 text-sm text-heading"
          }
        >
          {cancelFeedback.message}
        </div>
      ) : null}

      <section className="space-y-6 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              {t("checkout.orderNumber")}
            </p>
            <h1 className="mt-1 font-mono text-2xl font-semibold text-heading sm:text-3xl">
              {order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-muted">
              Placed on {formatDateTime(order.timestamps.createdAt)} ·{" "}
              {order.itemCount} {order.itemCount === 1 ? "piece" : "pieces"}
            </p>
          </div>

          <Badge variant={statusMeta.badgeVariant} size="md" dot>
            {statusMeta.label}
          </Badge>
        </div>

        {/* Status Timeline (strictly from real Backend timestamps) */}
        <OrderTrackingTimeline
          status={order.status}
          statusNote={buildStatusNote(order)}
          timelineDates={formattedTimelineDates}
        />

        {/* Products */}
        <div>
          <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
            Ordered Pieces
          </h2>
          <ul className="mt-3 divide-y divide-border rounded-[var(--radius-md)] border border-border bg-background">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-3.5 p-4 sm:gap-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle sm:h-24 sm:w-20">
                  {item.productImage ? (
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      sizes="80px"
                      className="object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface-warm text-[10px] text-muted">
                      FitWear
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-heading">
                      {item.productName}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {item.color} · Size {item.size} · Qty {item.quantity}
                    </p>
                    <p className="mt-0.5 text-xs text-subtle">
                      SKU: {item.sku} · Unit price:{" "}
                      {formatEgp(item.finalUnitPriceEgp)}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-semibold text-brand-black">
                    {formatEgp(item.lineSubtotalEgp)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Shipping Address & Totals */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-[var(--radius-md)] border border-border bg-background p-5">
            <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              Shipping Address
            </h2>
            <p className="mt-3 text-sm font-semibold text-heading">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-xs text-muted">{order.shippingAddress.phone}</p>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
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
          </div>

          <dl className="space-y-2.5 rounded-[var(--radius-md)] border border-border bg-background p-5 text-sm">
            <h2 className="mb-3 text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              Order Totals
            </h2>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Subtotal</dt>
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
                <dt className="text-success">Product Discounts</dt>
                <dd className="font-medium text-success">
                  &minus;{formatEgp(order.discountEgp)}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd className="font-medium text-heading">
                {order.shippingEgp === 0 ? (
                  <span className="text-brand-gold">Free</span>
                ) : (
                  formatEgp(order.shippingEgp)
                )}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-border pt-3">
              <dt className="text-xs font-semibold tracking-[0.1em] uppercase text-heading">
                Final Total
              </dt>
              <dd className="text-lg font-semibold text-brand-black">
                {formatEgp(order.totalEgp)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Cancel Order Confirmation Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => {
          if (!isCancelling) setIsCancelModalOpen(false);
        }}
        title="Cancel Order"
        description={`Are you sure you want to cancel order ${order.orderNumber}? This action cannot be undone.`}
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cancel-order-reason"
              className="text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal"
            >
              Reason (Optional)
            </label>
            <textarea
              id="cancel-order-reason"
              rows={3}
              value={cancelReason}
              onChange={(e) => {
                setCancelReason(e.target.value);
                if (cancelReasonError) setCancelReasonError(null);
              }}
              placeholder="Optional note (at least 3 characters if provided)..."
              className="w-full rounded-[var(--radius-sm)] border border-border-strong bg-background px-3 py-2 text-sm text-brand-black placeholder:text-subtle focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
            {cancelReasonError ? (
              <p role="alert" className="text-xs text-danger">
                {cancelReasonError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              size="md"
              disabled={isCancelling}
              onClick={() => setIsCancelModalOpen(false)}
            >
              Keep Order
            </Button>
            <Button
              variant="primary"
              size="md"
              isLoading={isCancelling}
              loadingText="Cancelling..."
              onClick={() => void handleConfirmCancel()}
              className="bg-danger hover:bg-danger/90"
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>
    </SlideUp>
  );
}
