"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui";
import {
  getCatalogProductByHref,
  getCatalogProductById,
} from "@/constants/catalog";
import { formatEgp, type HomeProduct } from "@/constants/homepage";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { cn } from "@/lib/cn";
import { useCart } from "@/providers/cart-provider";
import { useTranslation } from "@/providers/settings-provider";
import { useWishlist } from "@/providers/wishlist-provider";

function isAdaptedProduct(product: HomeProduct): product is AdaptedProduct {
  return (
    "variants" in product &&
    Array.isArray((product as Partial<AdaptedProduct>).variants)
  );
}

export interface ProductCardProps {
  product: HomeProduct;
  priority?: boolean;
  className?: string;
}

export const ProductCard = memo(function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps) {
  const { addItem } = useCart();
  const { t } = useTranslation();
  const {
    isWishlisted: checkWishlisted,
    isProductPending,
    toggleWishlist,
  } = useWishlist();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? "",
  );
  const [isQuickAdded, setIsQuickAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  const catalogMatch =
    getCatalogProductById(product.id) ?? getCatalogProductByHref(product.href);
  const canonicalId =
    "backendId" in product && typeof product.backendId === "string"
      ? product.backendId
      : catalogMatch?.id ?? product.id;
  const isWishlisted = checkWishlisted(canonicalId);
  const isWishlistPending = isProductPending(canonicalId);
  const isOutOfStock =
    "inStock" in product
      ? !Boolean((product as { inStock?: boolean }).inStock)
      : catalogMatch
        ? !catalogMatch.inStock
        : false;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleQuickAdd = async () => {
    const adaptedProduct = isAdaptedProduct(product) ? product : null;

    if (adaptedProduct && adaptedProduct.variants.length > 0) {
      const targetColor = selectedColor.trim().toLowerCase();
      const matchingVariant =
        adaptedProduct.variants.find(
          (v) => v.inStock && v.color.trim().toLowerCase() === targetColor,
        ) ?? adaptedProduct.variants.find((v) => v.inStock);

      if (!matchingVariant) return;

      const result = await addItem({
        productId: adaptedProduct.backendId,
        variantId: matchingVariant.id,
        color: matchingVariant.color,
        size: matchingVariant.size,
        quantity: 1,
        openDrawer: true,
        snapshot: {
          name: adaptedProduct.name,
          slug: adaptedProduct.slug,
          category: adaptedProduct.category,
          image: adaptedProduct.image,
          imageAlt: adaptedProduct.imageAlt,
          sku: matchingVariant.sku,
          priceEgp: matchingVariant.finalPriceEgp,
          compareAtPriceEgp:
            matchingVariant.discountAmountEgp > 0
              ? matchingVariant.originalPriceEgp
              : undefined,
          maxStock: matchingVariant.stock,
        },
      });

      if (!result.success) return;

      setIsQuickAdded(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setIsQuickAdded(false);
      }, 1800);
      return;
    }

    if (!catalogMatch || !catalogMatch.inStock) return;
    const unavailable = new Set(catalogMatch.unavailableSizes ?? []);
    const defaultSize =
      catalogMatch.sizes.find((s) => !unavailable.has(s)) ??
      catalogMatch.sizes[0] ??
      "One Size";

    const result = await addItem({
      productId: catalogMatch.id,
      color: selectedColor || catalogMatch.colors[0]?.name || "Default",
      size: defaultSize,
      quantity: 1,
      openDrawer: true,
    });

    if (!result.success) return;

    setIsQuickAdded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsQuickAdded(false);
    }, 1800);
  };

  return (
    <article
      className={cn(
        "group flex h-full flex-col bg-surface border border-border/80 rounded-[var(--radius-md)] overflow-hidden transition-editorial hover:border-border-strong hover:shadow-editorial-md",
        className,
      )}
    >
      {/* Product Media */}
      <div className="relative aspect-[3/3.6] w-full overflow-hidden bg-surface-subtle sm:aspect-[4/5]">
        <Link
          href={product.href}
          aria-label={`View ${product.name}`}
          className="relative block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              priority={priority}
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 46vw, 24vw"
              className="object-cover object-center transition-image group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-warm px-4 text-center">
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-muted">
                {product.name}
              </span>
            </div>
          )}
        </Link>

        {/* Top Row: Optional Badge & Wishlist */}
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-1.5 sm:inset-x-3 sm:top-3 sm:gap-2">
          <div>
            {product.badge ? (
              <Badge
                variant={product.badge === "Limited" ? "gold" : "dark"}
                size="sm"
              >
                {product.badge}
              </Badge>
            ) : null}
          </div>

          <button
            type="button"
            disabled={isWishlistPending}
            onClick={() => void toggleWishlist(canonicalId)}
            aria-pressed={isWishlisted}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            className={cn(
              "pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 backdrop-blur-xs shadow-editorial-xs transition-editorial cursor-pointer",
              "hover:bg-surface hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
              isWishlisted ? "text-brand-gold" : "text-brand-charcoal",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill={isWishlisted ? "currentColor" : "none"}
              className="h-4 w-4"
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

        {/* Quick Add Bar */}
        <div className="absolute inset-x-2 bottom-2 translate-y-0 opacity-100 transition-editorial sm:inset-x-3 sm:bottom-3 lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className={cn(
              "flex h-9 w-full items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-2 text-[10px] font-medium tracking-[0.06em] uppercase transition-editorial sm:h-10 sm:gap-2 sm:text-xs sm:tracking-[0.08em]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
              isOutOfStock
                ? "cursor-not-allowed bg-brand-charcoal/70 text-brand-off-white/80"
                : isQuickAdded
                  ? "cursor-pointer bg-brand-gold text-brand-white"
                  : "cursor-pointer bg-brand-black/92 text-brand-white backdrop-blur-xs hover:bg-brand-black",
            )}
          >
            {isOutOfStock ? (
              <span>{t("product.outOfStock")}</span>
            ) : isQuickAdded ? (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 4.75"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="truncate">
                  {t("product.added")}
                  <span className="hidden sm:inline"> · {selectedColor}</span>
                </span>
              </>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <path
                    d="M8 3.5V12.5M3.5 8H12.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{t("product.quickAdd")}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-2.5 sm:gap-3 sm:p-4">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-medium tracking-[0.08em] uppercase text-muted sm:text-[11px] sm:tracking-[0.1em]">
            {product.category}
          </p>
          <h3 className="mt-1 line-clamp-2 text-[13px] font-medium leading-snug text-heading sm:text-sm">
            <Link
              href={product.href}
              className="transition-editorial hover:text-brand-gold focus-visible:outline-none focus-visible:underline"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="flex flex-col items-start gap-2 pt-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-1">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-[13px] font-semibold text-brand-black sm:text-sm">
              {formatEgp(product.priceEgp)}
            </span>
            {product.compareAtPriceEgp ? (
              <span className="text-[11px] text-subtle line-through sm:text-xs">
                {formatEgp(product.compareAtPriceEgp)}
              </span>
            ) : null}
          </div>

          {/* Available Color Swatches */}
          <div
            role="group"
            aria-label={`Available colors for ${product.name}`}
            className="flex items-center gap-2 sm:gap-1.5"
          >
            {product.colors.map((color) => {
              const isSelected = selectedColor === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedColor(color.name)}
                  className={cn(
                    "h-4 w-4 rounded-full border transition-editorial cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-1",
                    isSelected
                      ? "border-brand-black ring-1 ring-brand-black ring-offset-1 ring-offset-surface"
                      : "border-border-strong hover:scale-110",
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
});
