"use client";

import Image from "next/image";
import { Button } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import { useTranslation } from "@/providers/settings-provider";
import type { CartItem } from "@/types/cart";
import type { ShippingAddress } from "@/types/checkout";

export interface OrderReviewStepProps {
  address: ShippingAddress;
  selectedZone: AdaptedShippingZone;
  items: CartItem[];
  originalSubtotalEgp: number;
  subtotalEgp: number;
  discountEgp: number;
  shippingCostEgp: number;
  totalEgp: number;
  onEditAddress: () => void;
  onNext: () => void;
}

export function OrderReviewStep({
  address,
  selectedZone,
  items,
  originalSubtotalEgp,
  subtotalEgp,
  discountEgp,
  shippingCostEgp,
  totalEgp,
  onEditAddress,
  onNext,
}: OrderReviewStepProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-7">
      <div className="border-b border-border pb-4">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
          Step 2 of 3
        </p>
        <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-heading">
          {t("checkout.step2")}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Review your delivery address and selected pieces before final
          confirmation.
        </p>
      </div>

      {/* Shipping Destination Summary */}
      <div className="rounded-[var(--radius-md)] border border-border bg-background p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
              Delivering To
            </p>
            <p className="mt-1.5 text-sm font-semibold text-heading">
              {address.fullName}
            </p>
            <p className="mt-0.5 text-xs text-muted">{address.phone}</p>
            <p className="mt-2 text-sm text-foreground">
              {address.streetAddress}, {address.buildingNumber}
              {address.apartmentFloor ? `, ${address.apartmentFloor}` : ""}
            </p>
            <p className="text-sm text-foreground">
              {address.cityArea}, {address.governorate}, Egypt
            </p>
            {selectedZone.estimatedDelivery ? (
              <p className="mt-1.5 text-xs text-muted">
                Estimated delivery: {selectedZone.estimatedDelivery}
              </p>
            ) : null}
            {address.notes ? (
              <p className="mt-2 text-xs text-muted">
                Note: {address.notes}
              </p>
            ) : null}
          </div>

          <Button variant="outline" size="sm" onClick={onEditAddress}>
            {t("common.edit")}
          </Button>
        </div>
      </div>

      {/* Items List */}
      <div>
        <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
          Order Items ({items.reduce((sum, i) => sum + i.quantity, 0)})
        </h3>
        <ul className="mt-3 divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {items.map((item) => (
            <li key={item.key} className="flex gap-3.5 p-3.5 sm:gap-4 sm:p-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle sm:h-24 sm:w-20">
                {item.product.image ? (
                  <Image
                    src={item.product.image}
                    alt={item.product.imageAlt}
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
                  <p className="truncate text-sm font-medium text-heading">
                    {item.product.name}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {item.color} · Size {item.size} · Qty {item.quantity}
                  </p>
                  <p className="mt-0.5 text-xs text-subtle">
                    Unit price: {formatEgp(item.unitPriceEgp)}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-sm font-semibold text-brand-black">
                    {formatEgp(item.lineSubtotalEgp)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Pricing Summary */}
      <dl className="space-y-2.5 rounded-[var(--radius-md)] border border-border bg-background p-4 text-sm sm:p-5">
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
        <div className="flex items-start justify-between gap-2">
          <div>
            <dt className="text-muted">
              {t("checkout.shippingCost")} ({selectedZone.governorate})
            </dt>
            {selectedZone.estimatedDelivery ? (
              <p className="text-[11px] text-subtle">
                {selectedZone.estimatedDelivery}
              </p>
            ) : null}
          </div>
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
          <dd className="text-lg font-semibold text-brand-black">
            {formatEgp(totalEgp)}
          </dd>
        </div>
      </dl>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="outline"
          size="md"
          onClick={onEditAddress}
          className="w-full sm:w-auto"
        >
          {t("checkout.back")}
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={onNext}
          className="w-full sm:w-auto"
        >
          {t("checkout.continue")}
        </Button>
      </div>
    </div>
  );
}
