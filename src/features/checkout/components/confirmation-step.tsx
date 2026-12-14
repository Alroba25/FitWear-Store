"use client";

import { Button } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import { useTranslation } from "@/providers/settings-provider";
import type { ShippingAddress } from "@/types/checkout";

export interface ConfirmationStepProps {
  address: ShippingAddress;
  selectedZone: AdaptedShippingZone;
  itemCount: number;
  originalSubtotalEgp: number;
  subtotalEgp: number;
  discountEgp: number;
  shippingCostEgp: number;
  totalEgp: number;
  isSubmitting: boolean;
  submitError: string | null;
  onBack: () => void;
  onConfirmOrder: () => void;
}

export function ConfirmationStep({
  address,
  selectedZone,
  itemCount,
  originalSubtotalEgp,
  subtotalEgp,
  discountEgp,
  shippingCostEgp,
  totalEgp,
  isSubmitting,
  submitError,
  onBack,
  onConfirmOrder,
}: ConfirmationStepProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-7">
      <div className="border-b border-border pb-4">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
          Step 3 of 3
        </p>
        <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-heading">
          {t("checkout.step3")}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Confirm your delivery details below to place your FitWear order.
        </p>
      </div>

      {/* Confirmation Summary Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
            Shipping Destination
          </p>
          <p className="mt-2 text-sm font-semibold text-heading">
            {address.fullName}
          </p>
          <p className="text-xs text-muted">{address.phone}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-foreground">
            {address.streetAddress}, {address.buildingNumber}
            {address.apartmentFloor ? `, ${address.apartmentFloor}` : ""}
            <br />
            {address.cityArea}, {address.governorate}, Egypt
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
            Delivery &amp; Fulfillment
          </p>
          <p className="mt-2 text-sm font-semibold text-heading">
            {selectedZone.governorate} · {formatEgp(shippingCostEgp)}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {itemCount} {itemCount === 1 ? "piece" : "pieces"}
            {selectedZone.estimatedDelivery
              ? ` · ${selectedZone.estimatedDelivery}`
              : ""}
          </p>
          <p className="mt-2 text-[11px] text-subtle">
            Orders are submitted with Pending status and confirmed upon review.
          </p>
        </div>
      </div>

      {/* Final Total Breakdown */}
      <dl className="space-y-2 rounded-[var(--radius-md)] border border-border bg-background p-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted">{t("cart.subtotal")}</dt>
          <dd className="font-medium text-heading">
            {formatEgp(discountEgp > 0 ? originalSubtotalEgp : subtotalEgp)}
          </dd>
        </div>
        {discountEgp > 0 ? (
          <div className="flex items-center justify-between">
            <dt className="text-success">{t("cart.savings")}</dt>
            <dd className="font-medium text-success">
              &minus;{formatEgp(discountEgp)}
            </dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between">
          <dt className="text-muted">
            {t("checkout.shippingCost")} ({selectedZone.governorate})
          </dt>
          <dd className="font-medium text-heading">
            {shippingCostEgp === 0 ? (
              <span className="text-brand-gold">0 EGP</span>
            ) : (
              formatEgp(shippingCostEgp)
            )}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <dt className="text-xs font-semibold tracking-[0.1em] uppercase text-heading">
            {t("cart.total")}
          </dt>
          <dd className="text-xl font-semibold text-brand-black">
            {formatEgp(totalEgp)}
          </dd>
        </div>
      </dl>

      {submitError ? (
        <p
          role="alert"
          className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-medium text-danger"
        >
          {submitError}
        </p>
      ) : null}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="outline"
          size="md"
          disabled={isSubmitting}
          onClick={onBack}
          className="w-full sm:w-auto"
        >
          {t("checkout.back")}
        </Button>

        <Button
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          loadingText={t("checkout.placingOrder")}
          onClick={onConfirmOrder}
          className="w-full sm:w-auto"
        >
          {t("checkout.placeOrder")}
        </Button>
      </div>
    </div>
  );
}
