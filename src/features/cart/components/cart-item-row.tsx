"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { useTranslation } from "@/providers/settings-provider";
import type { CartItem } from "@/types/cart";

export interface CartItemRowProps {
  item: CartItem;
  disabled?: boolean;
  onUpdateQuantity: (key: string, quantity: number) => void | Promise<void>;
  onRemove: (key: string) => void | Promise<void>;
}

export function CartItemRow({
  item,
  disabled = false,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const { t } = useTranslation();
  const atMaxStock = item.quantity >= item.maxStock;
  const productHref = item.product.slug
    ? `/products/${item.product.slug}`
    : "/shop";

  return (
    <article className="flex gap-4 rounded-[var(--radius-md)] border border-border bg-surface p-4 transition-editorial sm:gap-5 sm:p-5">
      {/* Product Image */}
      <Link
        href={productHref}
        className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle sm:w-28"
      >
        {item.product.image ? (
          <Image
            src={item.product.image}
            alt={item.product.imageAlt}
            fill
            sizes="(max-width: 640px) 96px, 112px"
            className="object-cover object-center transition-image hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-warm px-2 text-center text-[11px] text-muted">
            FitWear
          </div>
        )}
      </Link>

      {/* Details & Controls */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-muted">
                {item.product.category}
              </p>
              {!item.available ? (
                <Badge variant="danger" size="sm">
                  Unavailable
                </Badge>
              ) : !item.inStock ? (
                <Badge variant="warning" size="sm">
                  Stock Limited
                </Badge>
              ) : null}
            </div>

            <h2 className="mt-1 text-base font-medium leading-snug text-heading">
              <Link
                href={productHref}
                className="transition-editorial hover:text-brand-gold"
              >
                {item.product.name}
              </Link>
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span>
                {t("product.color")}:{" "}
                <strong className="font-medium text-foreground">
                  {item.color}
                </strong>
              </span>
              <span>
                {t("product.size")}:{" "}
                <strong className="font-medium text-foreground">
                  {item.size}
                </strong>
              </span>
              {item.sku ? (
                <span className="text-[11px] uppercase tracking-wider text-subtle">
                  {t("product.sku")}: {item.sku}
                </span>
              ) : null}
            </div>

            {!item.available && item.unavailableReason ? (
              <p className="mt-2 text-xs font-medium text-danger">
                {item.unavailableReason} — remove this item to proceed.
              </p>
            ) : item.stockWarning ? (
              <p className="mt-2 text-xs font-medium text-warning">
                {item.stockWarning}
              </p>
            ) : null}
          </div>

          {/* Unit Price */}
          <div className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0.5">
            <span className="text-sm font-semibold text-brand-black">
              {formatEgp(item.unitPriceEgp)}
            </span>
            {item.originalUnitPriceEgp > item.unitPriceEgp ? (
              <span className="text-xs text-subtle line-through">
                {formatEgp(item.originalUnitPriceEgp)}
              </span>
            ) : null}
          </div>
        </div>

        {/* Bottom Row: Quantity Stepper, Subtotal & Remove */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-border-strong bg-background">
              <button
                type="button"
                onClick={() => void onUpdateQuantity(item.key, item.quantity - 1)}
                disabled={disabled || !item.available || item.quantity <= 1}
                aria-label={`Decrease quantity for ${item.product.name}`}
                className="inline-flex h-10 w-10 items-center justify-center text-brand-black transition-editorial hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                &minus;
              </button>
              <span
                aria-live="polite"
                className="min-w-10 text-center text-sm font-semibold text-heading"
              >
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => void onUpdateQuantity(item.key, item.quantity + 1)}
                disabled={disabled || !item.available || atMaxStock}
                aria-label={`Increase quantity for ${item.product.name}`}
                className="inline-flex h-10 w-10 items-center justify-center text-brand-black transition-editorial hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                +
              </button>
            </div>

            {item.available && atMaxStock ? (
              <span className="text-[11px] font-medium text-warning">
                Max stock ({item.maxStock})
              </span>
            ) : null}

            <button
              type="button"
              disabled={disabled}
              onClick={() => void onRemove(item.key)}
              className="text-xs font-medium text-muted underline-offset-4 transition-editorial hover:text-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-[var(--radius-sm)] px-1 py-1 disabled:opacity-40 cursor-pointer"
            >
              {t("cart.remove")}
            </button>
          </div>

          <div className="text-end">
            <p className="text-[11px] uppercase tracking-[0.08em] text-subtle">
              {t("cart.subtotal")}
            </p>
            <p className="text-sm font-semibold text-brand-black sm:text-base">
              {formatEgp(item.lineSubtotalEgp)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
