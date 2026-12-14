"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Badge,
  Button,
  ServiceUnavailableState,
  Skeleton,
  SlideUp,
} from "@/components/ui";
import { ProductCard } from "@/features/home";
import { useTranslation } from "@/providers/settings-provider";
import { useWishlist } from "@/providers/wishlist-provider";

export function AccountWishlistView() {
  const { t } = useTranslation();
  const {
    mode,
    items,
    unavailableItems,
    count,
    isHydrated,
    isLoading,
    isMutating,
    wishlistError,
    migrationError,
    isProductPending,
    removeFromWishlist,
    clearWishlist,
    refreshWishlist,
    retryMigration,
  } = useWishlist();

  const hasAnyItems = items.length > 0 || unavailableItems.length > 0;

  return (
    <SlideUp className="space-y-6">
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-editorial-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <Badge variant="gold" dot>
              {mode === "authenticated"
                ? t("wishlist.syncedAccount")
                : t("wishlist.savedLocally")}
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
              {t("account.wishlistTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {count > 0
                ? `${count} ${count === 1 ? t("cart.itemSingular") : t("cart.itemPlural")}`
                : t("account.wishlistEmpty")}
            </p>
          </div>

          {isHydrated && !isLoading && count > 0 ? (
            <Button
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={() => void clearWishlist()}
            >
              {t("wishlist.clearAction")}
            </Button>
          ) : null}
        </div>

        {/* Partial Guest Migration Failure Banner */}
        {migrationError ? (
          <div
            role="alert"
            className="mt-5 flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-brand-gold/45 bg-warning-bg p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-heading">
                {t("wishlist.migrationErrorTitle")}
              </p>
              <p className="mt-1 text-xs text-muted">{migrationError}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void retryMigration()}
              className="shrink-0"
            >
              {t("wishlist.retrySync")}
            </Button>
          </div>
        ) : null}

        <div className="mt-6">
          {isLoading || !isHydrated ? (
            <div
              aria-busy="true"
              className="grid grid-cols-2 gap-4 lg:grid-cols-3"
            >
              <Skeleton className="aspect-[4/5] w-full rounded-[var(--radius-md)]" />
              <Skeleton className="aspect-[4/5] w-full rounded-[var(--radius-md)]" />
              <Skeleton className="hidden aspect-[4/5] w-full rounded-[var(--radius-md)] lg:block" />
            </div>
          ) : wishlistError ? (
            <ServiceUnavailableState
              compact
              title={t("wishlist.loadErrorTitle")}
              description={wishlistError}
              onRetry={() => void refreshWishlist()}
              retryLabel={t("common.retry")}
              showHomeAction={false}
            />
          ) : !hasAnyItems ? (
            <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-border bg-background px-6 py-14 text-center">
              <span
                aria-hidden="true"
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-brand-gold/40 bg-accent-soft text-brand-black"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6">
                  <path
                    d="M10 16.25L4.3 10.95C2.75 9.45 2.75 6.95 4.3 5.45C5.75 4.05 8.15 4.1 9.55 5.6L10 6.1L10.45 5.6C11.85 4.1 14.25 4.05 15.7 5.45C17.25 6.95 17.25 9.45 15.7 10.95L10 16.25Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium text-heading">
                {t("account.wishlistEmpty")}
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted">
                {t("cart.emptyDescription")}
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-7 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
              >
                {t("cart.continueShopping")}
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Available Saved Products */}
              {items.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3 lg:gap-6">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : null}

              {/* Unavailable / Deleted Saved Items */}
              {unavailableItems.length > 0 ? (
                <div className="rounded-[var(--radius-md)] border border-border bg-background p-4 sm:p-5">
                  <h2 className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                    {t("wishlist.unavailableTitle")} ({unavailableItems.length})
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    {t("wishlist.unavailableDesc")}
                  </p>
                  <ul className="mt-4 divide-y divide-border">
                    {unavailableItems.map((entry) => {
                      const busy = isProductPending(entry.productId);
                      return (
                        <li
                          key={entry.productId}
                          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle">
                              {entry.fallbackImage ? (
                                <Image
                                  src={entry.fallbackImage}
                                  alt={
                                    entry.fallbackName ??
                                    t("wishlist.unavailableProduct")
                                  }
                                  fill
                                  sizes="44px"
                                  className="object-cover opacity-60"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">
                                  FW
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-heading">
                                {entry.fallbackName ??
                                  t("wishlist.unavailableProduct")}
                              </p>
                              <p className="mt-0.5 text-xs text-danger">
                                {entry.unavailableReason}
                              </p>
                            </div>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() =>
                              void removeFromWishlist(entry.productId)
                            }
                            className="shrink-0"
                          >
                            {t("cart.remove")}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </SlideUp>
  );
}
