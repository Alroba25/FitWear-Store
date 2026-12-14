"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Badge, Skeleton } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { drawerRightVariants, modalBackdropVariants } from "@/lib/animations";
import { cn } from "@/lib/cn";
import { useCart } from "@/providers/cart-provider";
import { useTranslation } from "@/providers/settings-provider";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotalEgp,
    discountEgp,
    unavailableItemCount,
    isLoading,
    isMutating,
    isDrawerOpen,
    lastAddedItemKey,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const { t } = useTranslation();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;

    previousActiveRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousActiveRef.current?.focus();
    };
  }, [isDrawerOpen, closeDrawer]);

  const hasAvailableItems = items.some((item) => item.available);

  return (
    <AnimatePresence>
      {isDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={closeDrawer}
            className="fixed inset-0 bg-brand-black/50 backdrop-blur-[2px]"
          />

          {/* Slide-In Shopping Bag Drawer */}
          <motion.aside
            ref={drawerRef}
            id="fitwear-cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            variants={drawerRightVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-editorial-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-xl font-medium text-heading">
                  {t("cart.title")}
                </h2>
                <Badge variant="default" size="sm">
                  {itemCount}{" "}
                  {itemCount === 1
                    ? t("cart.itemSingular")
                    : t("cart.itemPlural")}
                </Badge>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-5 w-5"
                >
                  <path
                    d="M5 5L15 15M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {unavailableItemCount > 0 ? (
              <div
                role="status"
                className="border-b border-warning/25 bg-warning-bg px-5 py-2.5 text-xs text-warning"
              >
                {unavailableItemCount}{" "}
                {unavailableItemCount === 1 ? "item is" : "items are"} currently
                unavailable. Please review before checkout.
              </div>
            ) : null}

            {/* Scrollable Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {isLoading ? (
                <div aria-busy="true" className="space-y-4 py-2">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div key={index} className="flex gap-3.5">
                      <Skeleton className="h-24 w-20 shrink-0 rounded-[var(--radius-sm)]" />
                      <div className="flex-1 space-y-2 py-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-7 w-28" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-surface-subtle text-brand-charcoal">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-6 w-6"
                    >
                      <path
                        d="M5 8H19L18 18.5C17.92 19.35 17.2 20 16.35 20H7.65C6.8 20 6.08 19.35 6 18.5L5 8Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M8.5 8V6.75C8.5 4.82 10.07 3.25 12 3.25C13.93 3.25 15.5 4.82 15.5 6.75V8"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <p className="mt-4 font-display text-xl font-medium text-heading">
                    {t("cart.emptyTitle")}
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-muted">
                    {t("cart.emptyDescription")}
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white shadow-editorial-xs transition-editorial hover:bg-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                  >
                    {t("cart.continueShopping")}
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {items.map((item) => {
                    const isRecentlyAdded = item.key === lastAddedItemKey;
                    const productHref = item.product.slug
                      ? `/products/${item.product.slug}`
                      : "/shop";
                    return (
                      <li
                        key={item.key}
                        className={cn(
                          "flex gap-3.5 py-4 first:pt-1 transition-editorial",
                          isRecentlyAdded &&
                            "rounded-[var(--radius-sm)] bg-accent-soft/45 px-2.5 -mx-2.5",
                          !item.available && "opacity-75",
                        )}
                      >
                        <Link
                          href={productHref}
                          onClick={closeDrawer}
                          className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle"
                        >
                          {item.product.image ? (
                            <Image
                              src={item.product.image}
                              alt={item.product.imageAlt}
                              fill
                              sizes="80px"
                              className="object-cover object-center"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-surface-warm px-1 text-center text-[10px] text-muted">
                              FitWear
                            </div>
                          )}
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={productHref}
                                onClick={closeDrawer}
                                className="line-clamp-1 text-sm font-medium text-heading hover:text-brand-gold transition-editorial"
                              >
                                {item.product.name}
                              </Link>
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() => void removeItem(item.key)}
                                aria-label={`Remove ${item.product.name}`}
                                className="shrink-0 text-xs text-muted hover:text-danger transition-editorial disabled:opacity-40 cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                              <span>{item.color}</span>
                              <span aria-hidden="true">·</span>
                              <span>Size {item.size}</span>
                              {isRecentlyAdded ? (
                                <Badge variant="gold" size="sm" className="ml-1">
                                  Added
                                </Badge>
                              ) : null}
                            </div>

                            <div className="mt-1 flex items-baseline gap-1.5 text-xs text-muted">
                              <span>{formatEgp(item.unitPriceEgp)} each</span>
                              {item.originalUnitPriceEgp > item.unitPriceEgp ? (
                                <span className="line-through text-subtle">
                                  {formatEgp(item.originalUnitPriceEgp)}
                                </span>
                              ) : null}
                            </div>

                            {!item.available && item.unavailableReason ? (
                              <p className="mt-1 text-[11px] font-medium text-danger">
                                {item.unavailableReason}
                              </p>
                            ) : item.stockWarning ? (
                              <p className="mt-1 text-[11px] font-medium text-warning">
                                {item.stockWarning}
                              </p>
                            ) : null}
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-border-strong bg-surface">
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(
                                    item.key,
                                    item.quantity - 1,
                                  )
                                }
                                disabled={
                                  isMutating ||
                                  !item.available ||
                                  item.quantity <= 1
                                }
                                aria-label={`Decrease quantity of ${item.product.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center text-xs text-brand-black hover:bg-surface-subtle disabled:opacity-35 cursor-pointer"
                              >
                                &minus;
                              </button>
                              <span className="min-w-7 text-center text-xs font-semibold text-heading">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void updateQuantity(
                                    item.key,
                                    item.quantity + 1,
                                  )
                                }
                                disabled={
                                  isMutating ||
                                  !item.available ||
                                  item.quantity >= item.maxStock
                                }
                                aria-label={`Increase quantity of ${item.product.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center text-xs text-brand-black hover:bg-surface-subtle disabled:opacity-35 cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-brand-black">
                              {formatEgp(item.lineSubtotalEgp)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Actions */}
            {items.length > 0 ? (
              <div className="border-t border-border bg-background px-5 py-4 space-y-3">
                {discountEgp > 0 ? (
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-muted">Savings</span>
                    <span className="font-medium text-success">
                      &minus;{formatEgp(discountEgp)}
                    </span>
                  </div>
                ) : null}

                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold tracking-[0.12em] uppercase text-muted">
                    {t("cart.subtotal")}
                  </span>
                  <span className="text-lg font-semibold text-brand-black">
                    {formatEgp(subtotalEgp)}
                  </span>
                </div>

                <p className="text-[11px] text-muted">
                  {t("cart.shippingNote")}
                </p>

                <div className="grid grid-cols-1 gap-2 pt-1">
                  {hasAvailableItems ? (
                    <Link
                      href="/checkout"
                      onClick={closeDrawer}
                      className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white shadow-editorial-xs transition-editorial hover:bg-brand-charcoal hover:shadow-editorial-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                    >
                      {t("cart.checkout")}
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-[var(--radius-sm)] bg-brand-black/40 px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white"
                    >
                      {t("cart.checkoutUnavailable")}
                    </span>
                  )}

                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] border border-brand-black/75 bg-transparent px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:bg-brand-black hover:border-brand-black hover:text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                  >
                    {t("cart.viewCart")}
                  </Link>
                </div>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
