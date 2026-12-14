"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Modal, Skeleton } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import {
  AdminPageHeader,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import { clearAdminAnalyticsCache } from "@/services/admin-analytics.service";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import {
  fetchAdminOrderById,
  getAllowedAdminOrderActions,
  performAdminOrderAction,
  type AdminOrderAction,
} from "@/services/admin-order.service";
import { isApiError, isNotFoundError } from "@/types/api";

export interface AdminOrderDetailsViewProps {
  orderId: string;
}

const ACTION_META: Record<
  AdminOrderAction,
  {
    label: string;
    description: string;
    requiresReason?: boolean;
    optionalReason?: boolean;
    destructive?: boolean;
  }
> = {
  approve: {
    label: "Approve Order",
    description:
      "Approving this order will atomically deduct variant stock in the Backend database.",
  },
  reject: {
    label: "Reject Order",
    description:
      "Rejecting a pending order requires a reason (minimum 3 characters). No stock is deducted.",
    requiresReason: true,
    destructive: true,
  },
  process: {
    label: "Start Processing",
    description: "Mark this approved order as currently being prepared for shipment.",
  },
  ship: {
    label: "Mark Shipped",
    description: "Mark this order as handed over for delivery.",
  },
  deliver: {
    label: "Mark Delivered",
    description: "Mark this shipped order as delivered to the customer.",
  },
  cancel: {
    label: "Cancel Order",
    description:
      "Cancel this order. If the order was already approved, the Backend will atomically restore deducted inventory.",
    optionalReason: true,
    destructive: true,
  },
};

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminOrderDetailsView({ orderId }: AdminOrderDetailsViewProps) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const activeUserId = user?.id ?? null;

  const [refreshToken, setRefreshToken] = useState(0);
  const requestKey = activeUserId ? `${activeUserId}::${orderId}::${refreshToken}` : "";

  const [loadState, setLoadState] = useState<{
    key: string;
    order: AdaptedOrder | null;
    notFound: boolean;
    error: string | null;
  }>({ key: "", order: null, notFound: false, error: null });

  const [pendingAction, setPendingAction] = useState<AdminOrderAction | null>(
    null,
  );
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);
  const mutatingRef = useRef(false);

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchAdminOrderById(orderId, controller.signal)
      .then((order) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          order,
          notFound: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (
          isNotFoundError(error) ||
          (isApiError(error) && error.status === 400)
        ) {
          setLoadState({
            key: requestKey,
            order: null,
            notFound: true,
            error: error.message,
          });
          return;
        }
        setLoadState({
          key: requestKey,
          order: null,
          notFound: false,
          error: isApiError(error)
            ? error.message
            : "Unable to load order details.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, orderId, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const order = loadState.key === requestKey ? loadState.order : null;
  const notFound = loadState.key === requestKey ? loadState.notFound : false;
  const loadError = loadState.key === requestKey ? loadState.error : null;

  const handleConfirmAction = async () => {
    if (!order || !pendingAction || mutatingRef.current) return;

    const meta = ACTION_META[pendingAction];
    const trimmed = reason.trim();

    if (meta.requiresReason && trimmed.length < 3) {
      setReasonError(t("validation.cancelReasonMin"));
      return;
    }
    if (meta.optionalReason && trimmed.length > 0 && trimmed.length < 3) {
      setReasonError(t("validation.cancelReasonMin"));
      return;
    }

    mutatingRef.current = true;
    setIsMutating(true);
    setReasonError(null);
    setFeedback(null);

    try {
      const updated = await performAdminOrderAction(
        order.id,
        pendingAction,
        trimmed || undefined,
      );
      setLoadState({
        key: requestKey,
        order: updated,
        notFound: false,
        error: null,
      });
      setPendingAction(null);
      setReason("");
      clearAdminAnalyticsCache();
      toast.success(
        `${updated.orderNumber} → ${updated.status}`,
        {
          title: t("toast.orderUpdatedTitle"),
          dedupeKey: `admin-order-${updated.id}-${updated.status}`,
        },
      );
      setFeedback({
        variant: "success",
        message: `Order ${updated.orderNumber} updated to "${updated.status}".`,
      });
    } catch (error) {
      setPendingAction(null);
      toast.apiError(
        error,
        "Unable to execute order action. Please try again.",
        { dedupeKey: `admin-order-err-${order.id}` },
      );
      setFeedback({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to execute order action. Please try again.",
      });
    } finally {
      mutatingRef.current = false;
      setIsMutating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-[var(--radius-md)] border border-border bg-surface p-8 text-center">
        <p className="font-display text-xl font-medium text-heading">
          Order not found
        </p>
        <p className="mt-1 text-xs text-muted">{loadError}</p>
        <Link
          href="/admin/orders"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium uppercase tracking-wider text-brand-white"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div
        role="alert"
        className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-8 text-center"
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
    );
  }

  const allowedActions = getAllowedAdminOrderActions(order.status);
  const originalSubtotalEgp = order.subtotalEgp + order.discountEgp;

  const timelineEvents: { label: string; timestamp: string }[] = [
    { label: "Order placed", timestamp: formatDate(order.timestamps.createdAt) },
    ...(order.timestamps.approvedAt
      ? [
          {
            label: "Order approved (inventory deducted)",
            timestamp: formatDate(order.timestamps.approvedAt),
          },
        ]
      : []),
    ...(order.timestamps.shippedAt
      ? [
          {
            label: "Order shipped",
            timestamp: formatDate(order.timestamps.shippedAt),
          },
        ]
      : []),
    ...(order.timestamps.deliveredAt
      ? [
          {
            label: "Order delivered",
            timestamp: formatDate(order.timestamps.deliveredAt),
          },
        ]
      : []),
    ...(order.timestamps.cancelledAt
      ? [
          {
            label: order.cancellationReason
              ? `Order cancelled: ${order.cancellationReason}`
              : "Order cancelled",
            timestamp: formatDate(order.timestamps.cancelledAt),
          },
        ]
      : []),
    ...(order.timestamps.rejectedAt
      ? [
          {
            label: order.rejectionReason
              ? `Order rejected: ${order.rejectionReason}`
              : "Order rejected",
            timestamp: formatDate(order.timestamps.rejectedAt),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`${t("admin.orderDetails.title")} · ${order.orderNumber}`}
        description={formatDate(order.timestamps.createdAt)}
        actions={
          <Link
            href="/admin/orders"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-4 text-xs font-medium uppercase tracking-wider text-brand-charcoal hover:border-brand-black"
          >
            {t("admin.orderDetails.backToOrders")}
          </Link>
        }
      />

      {feedback ? (
        <div
          role={feedback.variant === "error" ? "alert" : "status"}
          className={
            feedback.variant === "error"
              ? "rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-medium text-danger"
              : "rounded-[var(--radius-md)] border border-brand-gold/40 bg-accent-soft px-4 py-3 text-xs font-medium text-heading"
          }
        >
          {feedback.message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Items + Lifecycle Timeline */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
              <h3 className="text-sm font-semibold text-heading">
                {t("admin.orderDetails.orderItems")} ({order.itemCount})
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-muted">
                  Inventory:{" "}
                  {order.inventoryRestored
                    ? "Restored"
                    : order.inventoryDeducted
                      ? "Deducted"
                      : "Not deducted"}
                </span>
                <AdminStatusBadge status={order.status} />
              </div>
            </div>

            <ul className="mt-3 divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-3.5 py-3.5">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle">
                    {item.productImage ? (
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-surface-warm text-[9px] text-muted">
                        FW
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-heading">
                        {item.productName}
                      </p>
                      <p className="text-xs text-muted">
                        SKU: {item.sku} · {item.color} · Size {item.size} · Qty{" "}
                        {item.quantity}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-sm font-semibold text-heading">
                        {formatEgp(item.lineSubtotalEgp)}
                      </p>
                      <p className="text-[11px] text-subtle">
                        {formatEgp(item.finalUnitPriceEgp)} each
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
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
                <div className="flex justify-between">
                  <dt className="text-success">Product Discounts</dt>
                  <dd className="font-medium text-success">
                    &minus;{formatEgp(order.discountEgp)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-medium text-heading">
                  {order.shippingEgp === 0 ? "Free" : formatEgp(order.shippingEgp)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2.5 text-base font-semibold text-heading">
                <dt>Total</dt>
                <dd>{formatEgp(order.totalEgp)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
            <h3 className="border-b border-border pb-3 text-sm font-semibold text-heading">
              Order Lifecycle Timestamps
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              {timelineEvents.map((event, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 border-b border-border/60 pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="font-medium text-heading">{event.label}</span>
                  <span className="text-muted">{event.timestamp}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Actions + Customer & Address */}
        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
            <h3 className="border-b border-border pb-3 text-sm font-semibold text-heading">
              Fulfillment Actions
            </h3>
            {allowedActions.length === 0 ? (
              <p className="mt-3 text-xs text-muted">
                This order is in a terminal state ({order.status}). No further
                transitions are permitted.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-2.5">
                {allowedActions.map((action) => {
                  const meta = ACTION_META[action];
                  return (
                    <Button
                      key={action}
                      type="button"
                      variant={meta.destructive ? "outline" : "primary"}
                      size="sm"
                      fullWidth
                      disabled={isMutating}
                      onClick={() => {
                        setReason("");
                        setReasonError(null);
                        setPendingAction(action);
                      }}
                      className={
                        meta.destructive
                          ? "border-danger/40 text-danger hover:border-danger hover:bg-danger-bg"
                          : undefined
                      }
                    >
                      {meta.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
            <h3 className="border-b border-border pb-3 text-sm font-semibold text-heading">
              Customer &amp; Shipping
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              <p className="font-semibold text-heading">{order.customerName}</p>
              {order.customerEmail ? (
                <p className="text-muted">{order.customerEmail}</p>
              ) : null}
              <p className="text-muted">{order.customerPhone}</p>
              <div className="border-t border-border pt-2.5 text-foreground leading-relaxed">
                {order.shippingAddress.streetAddress},{" "}
                {order.shippingAddress.buildingNumber}
                {order.shippingAddress.apartmentFloor
                  ? `, ${order.shippingAddress.apartmentFloor}`
                  : ""}
                <br />
                {order.shippingAddress.cityArea},{" "}
                {order.shippingAddress.governorate}, Egypt
              </div>
              {order.shippingAddress.notes ? (
                <p className="text-muted">Note: {order.shippingAddress.notes}</p>
              ) : null}
            </div>
          </section>
        </div>
      </div>

      {/* Action Confirmation Modal */}
      <Modal
        isOpen={Boolean(pendingAction)}
        onClose={() => {
          if (!isMutating) setPendingAction(null);
        }}
        title={pendingAction ? ACTION_META[pendingAction].label : "Confirm Action"}
        description={
          pendingAction ? ACTION_META[pendingAction].description : undefined
        }
        size="sm"
      >
        {pendingAction ? (
          <div className="space-y-4">
            {ACTION_META[pendingAction].requiresReason ||
            ACTION_META[pendingAction].optionalReason ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-order-reason"
                  className="text-xs font-medium uppercase tracking-wider text-brand-charcoal"
                >
                  {ACTION_META[pendingAction].requiresReason
                    ? "Rejection Reason *"
                    : "Cancellation Reason (Optional)"}
                </label>
                <textarea
                  id="admin-order-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (reasonError) setReasonError(null);
                  }}
                  placeholder="Enter reason (minimum 3 characters)..."
                  className="w-full rounded-[var(--radius-sm)] border border-border-strong bg-background px-3 py-2 text-sm text-brand-black"
                />
                {reasonError ? (
                  <p role="alert" className="text-xs text-danger">
                    {reasonError}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isMutating}
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isMutating}
                loadingText="Updating..."
                onClick={() => void handleConfirmAction()}
                className={
                  ACTION_META[pendingAction].destructive
                    ? "bg-danger hover:bg-danger/90"
                    : undefined
                }
              >
                Confirm
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
