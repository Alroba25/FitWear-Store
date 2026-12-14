"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Badge, Button } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { ProductAccordion } from "@/features/product/components/product-accordion";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import {
  findMatchingVariant,
  getAuthoritativeVariantPricing,
  getAvailableColors,
  getAvailableSizesForColor,
} from "@/lib/product-variants";
import { useCart } from "@/providers/cart-provider";
import { useTranslation } from "@/providers/settings-provider";
import { useWishlist } from "@/providers/wishlist-provider";
import type { CatalogProduct } from "@/types/catalog";

export interface ProductInfoPanelProps {
  product: CatalogProduct | AdaptedProduct;
}

export function ProductInfoPanel({ product }: ProductInfoPanelProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { t } = useTranslation();
  const {
    isWishlisted: checkWishlisted,
    isProductPending,
    toggleWishlist,
  } = useWishlist();
  const wishlistProductId =
    "backendId" in product ? product.backendId : product.id;
  const isWishlisted = checkWishlisted(wishlistProductId);
  const isWishlistPending = isProductPending(wishlistProductId);

  const backendVariants = useMemo(
    () => ("variants" in product ? product.variants : []),
    [product],
  );
  const hasBackendVariants = backendVariants.length > 0;
  const hasVariablePricing =
    "hasVariablePricing" in product && product.hasVariablePricing;

  const availableColorsSet = useMemo(
    () => (hasBackendVariants ? getAvailableColors(backendVariants) : null),
    [hasBackendVariants, backendVariants],
  );

  const initialColor = useMemo(() => {
    if (availableColorsSet) {
      const firstAvailable = product.colors.find((c) =>
        availableColorsSet.has(c.name),
      );
      if (firstAvailable) return firstAvailable.name;
    }
    return product.colors[0]?.name ?? "";
  }, [availableColorsSet, product.colors]);

  const isSingleOneSize =
    product.sizes.length === 1 && product.sizes[0] === "One Size";

  const [selectedColor, setSelectedColor] = useState<string>(initialColor);
  const [selectedSize, setSelectedSize] = useState<string | null>(
    isSingleOneSize ? "One Size" : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [variantError, setVariantError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "cart" | "buy";
    message: string;
  } | null>(null);

  const availableSizesForColor = useMemo(
    () =>
      hasBackendVariants
        ? getAvailableSizesForColor(backendVariants, selectedColor)
        : null,
    [hasBackendVariants, backendVariants, selectedColor],
  );

  const selectedVariant = useMemo(
    () =>
      hasBackendVariants
        ? findMatchingVariant(backendVariants, selectedColor, selectedSize)
        : null,
    [hasBackendVariants, backendVariants, selectedColor, selectedSize],
  );

  const pricing = useMemo(
    () => getAuthoritativeVariantPricing(product, selectedVariant),
    [product, selectedVariant],
  );

  const unavailableSet = new Set(product.unavailableSizes ?? []);
  const {
    maxStock,
    isOutOfStock,
    isLowStock,
    discountPercentage,
    priceEgp,
    compareAtPriceEgp,
    sku,
  } = pricing;

  const safeQuantity = maxStock > 0 ? Math.min(quantity, maxStock) : 1;

  const validateRequiredVariants = (): boolean => {
    if (isOutOfStock) return false;
    if (product.colors.length > 0 && !selectedColor) {
      setVariantError("Please select a color before continuing.");
      return false;
    }
    if (product.sizes.length > 0 && !selectedSize) {
      setVariantError("Please select a size before adding to bag.");
      return false;
    }
    if (hasBackendVariants) {
      if (!selectedVariant || selectedVariant.stock <= 0) {
        setVariantError(
          "The selected color and size combination is currently unavailable.",
        );
        return false;
      }
    }
    setVariantError(null);
    return true;
  };

  const buildSnapshot = () => ({
    name: product.name,
    slug: product.slug,
    category: product.category,
    image: product.image,
    imageAlt: product.imageAlt,
    sku,
    priceEgp,
    compareAtPriceEgp,
    maxStock,
  });

  const handleAddToCart = async () => {
    if (!validateRequiredVariants() || !selectedSize) return;
    const result = await addItem({
      productId: "backendId" in product ? product.backendId : product.id,
      variantId: selectedVariant?.id,
      color: selectedColor,
      size: selectedSize,
      quantity: safeQuantity,
      openDrawer: true,
      snapshot: buildSnapshot(),
    });
    if (!result.success) {
      setVariantError(result.error ?? "Unable to add item to bag.");
      return;
    }
    const subtotal = formatEgp(priceEgp * safeQuantity);
    setActionFeedback({
      type: "cart",
      message: result.cappedAtStock
        ? `Added ${product.name} (${selectedColor}, Size ${selectedSize}) — quantity adjusted to maximum available stock (${maxStock}).`
        : `Added ${safeQuantity} × ${product.name} (${selectedColor}, Size ${selectedSize}) to your bag — ${subtotal}.`,
    });
  };

  const handleBuyNow = async () => {
    if (!validateRequiredVariants() || !selectedSize) return;
    const result = await addItem({
      productId: "backendId" in product ? product.backendId : product.id,
      variantId: selectedVariant?.id,
      color: selectedColor,
      size: selectedSize,
      quantity: safeQuantity,
      openDrawer: false,
      snapshot: buildSnapshot(),
    });
    if (!result.success) {
      setVariantError(result.error ?? "Unable to proceed with this item.");
      return;
    }
    router.push("/cart");
  };

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(maxStock, prev + 1));
  };

  return (
    <div className="flex flex-col">
      {/* Category, SKU & Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-muted">
          {product.category}
        </p>
        {sku ? (
          <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-subtle">
            {t("product.sku")}: {sku}
          </span>
        ) : null}
      </div>

      {/* Product Title */}
      <h1 className="mt-2.5 font-display text-2xl font-medium leading-[1.14] tracking-tight text-heading sm:text-3xl lg:text-4xl">
        {product.name}
      </h1>

      {/* Price, Original Price & Discount Badge (Authoritative Variant Price) */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-xl font-semibold text-brand-black sm:text-2xl">
          {hasVariablePricing && !pricing.isExactVariant
            ? `From ${formatEgp(priceEgp)}`
            : formatEgp(priceEgp)}
        </span>
        {compareAtPriceEgp ? (
          <span className="text-sm text-subtle line-through sm:text-base">
            {formatEgp(compareAtPriceEgp)}
          </span>
        ) : null}
        {discountPercentage ? (
          <Badge variant="gold" size="sm">
            Save {discountPercentage}%
          </Badge>
        ) : null}
      </div>

      {/* Availability Status */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {isOutOfStock ? (
          <Badge variant="danger" dot>
            {t("product.outOfStock")}
          </Badge>
        ) : isLowStock ? (
          <Badge variant="warning" dot>
            {t("product.lowStock", { count: maxStock })}
          </Badge>
        ) : (
          <Badge variant="success" dot>
            {t("product.inStock")} · {maxStock}
          </Badge>
        )}
        {product.badge ? (
          <Badge variant="outline">{product.badge}</Badge>
        ) : null}
      </div>

      {/* Short Description */}
      <p className="mt-5 text-sm leading-relaxed text-foreground sm:text-[15px]">
        {product.description}
      </p>

      {/* Variant Selectors */}
      <div className="mt-6 space-y-5 border-t border-border pt-6">
        {/* Color Selector */}
        {product.colors.length > 0 ? (
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                {t("product.color")}
              </span>
              <span className="text-xs font-medium text-muted">
                {selectedColor}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Select color"
              className="mt-3 flex flex-wrap items-center gap-2.5"
            >
              {product.colors.map((color) => {
                const isSelected = selectedColor === color.name;
                const isColorUnavailable =
                  availableColorsSet !== null &&
                  !availableColorsSet.has(color.name);
                return (
                  <button
                    key={color.name}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-disabled={isColorUnavailable}
                    disabled={isColorUnavailable}
                    aria-label={color.name}
                    onClick={() => {
                      setSelectedColor(color.name);
                      if (hasBackendVariants && selectedSize) {
                        const nextSizes = getAvailableSizesForColor(
                          backendVariants,
                          color.name,
                        );
                        if (!nextSizes.has(selectedSize)) {
                          setSelectedSize(null);
                        }
                      }
                      setQuantity(1);
                      setVariantError(null);
                      setActionFeedback(null);
                    }}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-editorial",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                      isColorUnavailable
                        ? "cursor-not-allowed border-border bg-surface-subtle text-subtle line-through opacity-55"
                        : isSelected
                          ? "cursor-pointer border-brand-black bg-brand-black text-brand-white"
                          : "cursor-pointer border-border-strong bg-surface text-brand-charcoal hover:border-brand-black",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Size Selector */}
        {product.sizes.length > 0 ? (
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                {t("product.size")}
              </span>
              <span className="text-xs text-muted">
                {selectedSize ? `Selected: ${selectedSize}` : "Required"}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Select size"
              className="mt-3 flex flex-wrap gap-2"
            >
              {product.sizes.map((size) => {
                const isUnavailable = hasBackendVariants
                  ? !availableSizesForColor?.has(size)
                  : isOutOfStock || unavailableSet.has(size);
                const isSelected = selectedSize === size && !isUnavailable;

                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-disabled={isUnavailable}
                    disabled={isUnavailable}
                    onClick={() => {
                      setSelectedSize(size);
                      setQuantity(1);
                      setVariantError(null);
                      setActionFeedback(null);
                    }}
                    className={cn(
                      "relative min-h-11 min-w-12 rounded-[var(--radius-sm)] border px-3.5 text-xs font-medium transition-editorial",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                      isUnavailable
                        ? "cursor-not-allowed border-border bg-surface-subtle text-subtle line-through opacity-60"
                        : isSelected
                          ? "cursor-pointer border-brand-black bg-brand-black text-brand-white"
                          : "cursor-pointer border-border-strong bg-surface text-brand-black hover:border-brand-black",
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {product.unavailableSizes?.length && !isOutOfStock ? (
              <p className="mt-2 text-[11px] text-muted">
                Crossed-out sizes are currently out of stock.
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Variant Validation Error */}
        <AnimatePresence>
          {variantError ? (
            <motion.p
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger"
            >
              {variantError}
            </motion.p>
          ) : null}
        </AnimatePresence>

        {/* Quantity Selector */}
        {!isOutOfStock ? (
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                {t("product.quantity")}
              </span>
              {safeQuantity >= maxStock ? (
                <span className="text-[11px] font-medium text-warning">
                  Max available stock ({maxStock})
                </span>
              ) : null}
            </div>

            <div className="mt-2.5 inline-flex items-center rounded-[var(--radius-sm)] border border-border-strong bg-surface">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={safeQuantity <= 1}
                aria-label="Decrease quantity"
                className="inline-flex h-11 w-11 items-center justify-center text-brand-black transition-editorial hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                &minus;
              </button>
              <span
                aria-live="polite"
                className="min-w-11 text-center text-sm font-semibold text-heading"
              >
                {safeQuantity}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={safeQuantity >= maxStock}
                aria-label="Increase quantity"
                className="inline-flex h-11 w-11 items-center justify-center text-brand-black transition-editorial hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Shopping Actions */}
      <div className="mt-6 space-y-3">
        <div className="flex items-stretch gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={isOutOfStock}
            onClick={handleAddToCart}
          >
            {isOutOfStock ? t("product.outOfStock") : t("product.addToCart")}
          </Button>

          <button
            type="button"
            disabled={isWishlistPending}
            onClick={() => void toggleWishlist(wishlistProductId)}
            aria-pressed={isWishlisted}
            aria-label={
              isWishlisted ? t("product.inWishlist") : t("product.addToWishlist")
            }
            className={cn(
              "inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-editorial cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isWishlisted
                ? "border-brand-gold bg-accent-soft text-brand-gold"
                : "border-border-strong bg-surface text-brand-charcoal hover:border-brand-black hover:text-brand-black",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill={isWishlisted ? "currentColor" : "none"}
              className="h-5 w-5"
            >
              <path
                d="M10 16.25L4.3 10.95C2.75 9.45 2.75 6.95 4.3 5.45C5.75 4.05 8.15 4.1 9.55 5.6L10 6.1L10.45 5.6C11.85 4.1 14.25 4.05 15.7 5.45C17.25 6.95 17.25 9.45 15.7 10.95L10 16.25Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <Button
          variant="outline"
          size="lg"
          fullWidth
          disabled={isOutOfStock}
          onClick={handleBuyNow}
        >
          {t("product.buyNow")}
        </Button>

        {/* Action Feedback Toast / Banner */}
        <AnimatePresence>
          {actionFeedback ? (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-brand-gold/40 bg-accent-soft px-4 py-3 text-xs leading-relaxed text-heading"
            >
              <span>{actionFeedback.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setActionFeedback(null)}
                className="shrink-0 text-muted hover:text-heading cursor-pointer"
              >
                ✕
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Expandable Product Information Sections */}
      <div className="mt-8">
        <ProductAccordion product={product} />
      </div>
    </div>
  );
}
