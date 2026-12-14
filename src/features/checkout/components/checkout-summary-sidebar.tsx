"use client";

import Image from "next/image";
import { formatEgp } from "@/constants/homepage";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import type { CartItem } from "@/types/cart";

export interface CheckoutSummarySidebarProps {
  items: CartItem[];
  itemCount: number;
  originalSubtotalEgp: number;
  subtotalEgp: number;
  discountEgp: number;
  selectedZone: AdaptedShippingZone | null;
  totalEgp: number;
}

export function CheckoutSummarySidebar({
  items,
  itemCount,
  originalSubtotalEgp,
  subtotalEgp,
  discountEgp,
  selectedZone,
  totalEgp,
}: CheckoutSummarySidebarProps) {
  return (
    <aside
      aria-label="Checkout order summary"
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h2 className="font-display text-xl font-medium tracking-tight text-heading">
          Order Summary
        </h2>
        <span className="text-xs font-medium text-muted">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Compact Item Preview */}
      <ul className="mt-4 max-h-64 divide-y divide-border overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-3 py-3 first:pt-0">
            <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle">
              {item.product.image ? (
                <Image
                  src={item.product.image}
                  alt={item.product.imageAlt}
                  fill
                  sizes="48px"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-surface-warm text-[9px] text-muted">
                  FW
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-heading">
                {item.product.name}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                {item.color} · {item.size} · ×{item.quantity}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-brand-black">
              {formatEgp(item.lineSubtotalEgp)}
            </span>
          </li>
        ))}
      </ul>

      {/* Totals */}
      <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="font-medium text-heading">
            {formatEgp(discountEgp > 0 ? originalSubtotalEgp : subtotalEgp)}
          </dd>
        </div>

        {discountEgp > 0 ? (
          <div className="flex items-center justify-between">
            <dt className="text-success">Product Discounts</dt>
            <dd className="font-medium text-success">
              &minus;{formatEgp(discountEgp)}
            </dd>
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-2">
          <div>
            <dt className="text-muted">Shipping</dt>
            {selectedZone?.estimatedDelivery ? (
              <p className="text-[11px] text-subtle">
                {selectedZone.estimatedDelivery}
              </p>
            ) : (
              <p className="text-[11px] text-subtle">
                Select governorate to calculate
              </p>
            )}
          </div>
          <dd className="font-medium text-heading">
            {selectedZone ? (
              selectedZone.costEgp === 0 ? (
                <span className="text-brand-gold">Free</span>
              ) : (
                formatEgp(selectedZone.costEgp)
              )
            ) : (
              <span className="text-xs text-muted">—</span>
            )}
          </dd>
        </div>

        <div className="flex items-baseline justify-between border-t border-border pt-3.5">
          <dt className="text-xs font-semibold tracking-[0.1em] uppercase text-heading">
            {selectedZone ? "Total" : "Subtotal"}
          </dt>
          <dd className="text-lg font-semibold text-brand-black">
            {formatEgp(totalEgp)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
