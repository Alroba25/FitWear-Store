"use client";

import { Button, Container, SectionHeading, Skeleton } from "@/components/ui";
import { CartItemRow } from "@/features/cart/components/cart-item-row";
import { EmptyCart } from "@/features/cart/components/empty-cart";
import { OrderSummary } from "@/features/cart/components/order-summary";
import { Breadcrumb } from "@/features/shop";
import { useCart } from "@/providers/cart-provider";
import { useTranslation } from "@/providers/settings-provider";

export function CartView() {
  const { t } = useTranslation();
  const {
    items,
    mode,
    isHydrated,
    isLoading,
    isMutating,
    cartError,
    migrationError,
    migrationWarnings,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
    retryMigration,
  } = useCart();

  return (
    <main className="flex-1 bg-background">
      {/* Editorial Header */}
      <section className="border-b border-border bg-surface-subtle/70">
        <Container className="py-8 sm:py-10 lg:py-12">
          <Breadcrumb
            items={[
              { label: t("nav.home"), href: "/" },
              { label: t("cart.title") },
            ]}
            className="mb-4 sm:mb-5"
          />
          <SectionHeading
            as="h1"
            eyebrow={t("cart.eyebrow")}
            title={t("cart.title")}
            description={
              isHydrated && itemCount > 0
                ? `${itemCount} ${itemCount === 1 ? t("cart.itemSingular") : t("cart.itemPlural")}`
                : t("cart.emptyDescription")
            }
            size="lg"
          />
        </Container>
      </section>

      <Container className="py-8 sm:py-10 lg:py-14">
        {/* Guest-to-Account Migration Error Banner */}
        {migrationError ? (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-danger">
                Guest Bag Sync Incomplete
              </p>
              <p className="mt-1 text-sm text-foreground">{migrationError}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void retryMigration()}
              className="shrink-0"
            >
              Retry Sync
            </Button>
          </div>
        ) : null}

        {/* Migration Adjustment Notices */}
        {migrationWarnings.length > 0 ? (
          <div className="mb-6 rounded-[var(--radius-md)] border border-brand-gold/40 bg-surface p-4 text-xs text-brand-charcoal">
            <p className="font-semibold uppercase tracking-wider text-heading">
              Bag Sync Notices
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted">
              {migrationWarnings.map((warning, idx) => (
                <li key={idx}>{warning}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* API Error Banner */}
        {cartError ? (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-4 sm:flex-row sm:items-center"
          >
            <p className="text-sm text-danger">{cartError}</p>
            {mode === "authenticated" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refreshCart()}
                className="shrink-0"
              >
                Retry
              </Button>
            ) : null}
          </div>
        ) : null}

        {isLoading || !isHydrated ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-80 w-full" />
            </div>
          </div>
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: Cart Items List */}
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-center justify-between pb-1">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
                  {t("cart.title")} ({itemCount})
                </p>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => void clearCart()}
                  className="text-xs font-medium text-muted underline-offset-4 transition-editorial hover:text-danger hover:underline disabled:opacity-40 cursor-pointer"
                >
                  {t("cart.clearBag")}
                </button>
              </div>

              {items.map((item) => (
                <CartItemRow
                  key={item.key}
                  item={item}
                  disabled={isMutating}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>

            {/* Right: Sticky Order Summary */}
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <OrderSummary />
            </div>
          </div>
        )}
      </Container>
    </main>
  );
}
