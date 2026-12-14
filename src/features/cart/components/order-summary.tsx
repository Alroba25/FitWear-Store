"use client";

import Link from "next/link";
import { formatEgp } from "@/constants/homepage";
import { useCart } from "@/providers/cart-provider";
import { useTranslation } from "@/providers/settings-provider";

export function OrderSummary() {
  const { t } = useTranslation();
  const {
    itemCount,
    originalSubtotalEgp,
    subtotalEgp,
    discountEgp,
    totalEgp,
    unavailableItemCount,
  } = useCart();

  return (
    <aside
      aria-label={t("cart.orderSummary")}
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-6"
    >
      <h2 className="font-display text-xl font-medium tracking-tight text-heading">
        {t("cart.orderSummary")}
      </h2>

      {/* Authoritative Pricing Breakdown */}
      <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">
            {t("cart.subtotal")} ({itemCount}{" "}
            {itemCount === 1 ? t("cart.itemSingular") : t("cart.itemPlural")})
          </dt>
          <dd className="font-medium text-heading">
            {formatEgp(discountEgp > 0 ? originalSubtotalEgp : subtotalEgp)}
          </dd>
        </div>

        {discountEgp > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-success">{t("cart.savings")}</dt>
            <dd className="font-medium text-success">
              &minus;{formatEgp(discountEgp)}
            </dd>
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-2">
          <div>
            <dt className="text-muted">{t("checkout.shippingCost")}</dt>
            <p className="text-[11px] text-subtle">{t("cart.shippingNote")}</p>
          </div>
          <dd className="text-xs font-medium text-muted">
            {t("cart.checkout")}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-2 border-t border-border pt-4">
          <dt className="text-sm font-semibold tracking-[0.06em] uppercase text-heading">
            {t("cart.total")}
          </dt>
          <dd className="text-xl font-semibold text-brand-black">
            {formatEgp(totalEgp)}
          </dd>
        </div>
      </dl>

      {unavailableItemCount > 0 ? (
        <p className="mt-4 rounded-[var(--radius-sm)] border border-danger/30 bg-danger-bg px-3 py-2 text-xs text-danger">
          {t("cart.unavailableBanner", { count: unavailableItemCount })}
        </p>
      ) : null}

      {/* Actions */}
      <div className="mt-6 space-y-3">
        <Link
          href="/checkout"
          aria-disabled={unavailableItemCount > 0}
          className="inline-flex h-13 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-8 text-sm font-medium tracking-[0.08em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {t("cart.proceedToCheckout")}
        </Link>

        <Link
          href="/shop"
          className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-transparent px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          {t("cart.continueShopping")}
        </Link>
      </div>
    </aside>
  );
}
