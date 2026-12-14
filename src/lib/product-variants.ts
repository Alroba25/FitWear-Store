import type {
  AdaptedProduct,
  AdaptedProductVariant,
} from "./adapters/product.adapter";

const normalize = (value: string | null | undefined): string =>
  (value ?? "").trim().toLowerCase();

/**
 * Finds the exact Backend product variant matching the selected color and size.
 */
export function findMatchingVariant(
  variants: readonly AdaptedProductVariant[],
  color: string | null,
  size: string | null,
): AdaptedProductVariant | null {
  if (!color || !size) return null;
  const targetColor = normalize(color);
  const targetSize = normalize(size);

  return (
    variants.find(
      (variant) =>
        normalize(variant.color) === targetColor &&
        normalize(variant.size) === targetSize,
    ) ?? null
  );
}

/**
 * Returns the set of sizes that have stock > 0 for the currently selected color
 * (or across all variants if no color is selected).
 */
export function getAvailableSizesForColor(
  variants: readonly AdaptedProductVariant[],
  color: string | null,
): Set<string> {
  const targetColor = normalize(color);
  const available = new Set<string>();

  for (const variant of variants) {
    if (targetColor && normalize(variant.color) !== targetColor) continue;
    if (variant.stock > 0) {
      available.add(variant.size);
    }
  }

  return available;
}

/**
 * Returns the set of color names that have at least one variant with stock > 0.
 */
export function getAvailableColors(
  variants: readonly AdaptedProductVariant[],
): Set<string> {
  const available = new Set<string>();
  for (const variant of variants) {
    if (variant.stock > 0) {
      available.add(variant.color);
    }
  }
  return available;
}

/**
 * Checks whether a specific color + size combination exists and has stock > 0.
 */
export function isCombinationAvailable(
  variants: readonly AdaptedProductVariant[],
  color: string | null,
  size: string | null,
): boolean {
  const match = findMatchingVariant(variants, color, size);
  return Boolean(match && match.stock > 0);
}

export interface AuthoritativeVariantPricing {
  variantId: string | null;
  isExactVariant: boolean;
  sku: string;
  priceEgp: number;
  compareAtPriceEgp?: number;
  discountPercentage: number | null;
  maxStock: number;
  isOutOfStock: boolean;
  isLowStock: boolean;
}

/**
 * Resolves authoritative pricing, SKU, and stock for Product Details.
 * When a variant is selected, its Backend price, discount, SKU, and stock are
 * always authoritative — never overridden by the product-level display price.
 */
export function getAuthoritativeVariantPricing(
  product: Pick<
    AdaptedProduct,
    "priceEgp" | "compareAtPriceEgp" | "sku" | "stockCount" | "inStock"
  >,
  selectedVariant: AdaptedProductVariant | null,
): AuthoritativeVariantPricing {
  if (selectedVariant) {
    const compareAt =
      selectedVariant.discountAmountEgp > 0 &&
      selectedVariant.originalPriceEgp > selectedVariant.finalPriceEgp
        ? selectedVariant.originalPriceEgp
        : undefined;

    const discountPct =
      selectedVariant.discountPercentage > 0
        ? Math.round(selectedVariant.discountPercentage)
        : null;

    const maxStock = Math.max(0, selectedVariant.stock);

    return {
      variantId: selectedVariant.id,
      isExactVariant: true,
      sku: selectedVariant.sku,
      priceEgp: selectedVariant.finalPriceEgp,
      compareAtPriceEgp: compareAt,
      discountPercentage: discountPct,
      maxStock,
      isOutOfStock: maxStock === 0,
      isLowStock: maxStock > 0 && maxStock <= 4,
    };
  }

  const maxStock = Math.max(0, product.stockCount);
  const discountPct =
    product.compareAtPriceEgp && product.compareAtPriceEgp > product.priceEgp
      ? Math.round(
          ((product.compareAtPriceEgp - product.priceEgp) /
            product.compareAtPriceEgp) *
            100,
        )
      : null;

  return {
    variantId: null,
    isExactVariant: false,
    sku: product.sku,
    priceEgp: product.priceEgp,
    compareAtPriceEgp: product.compareAtPriceEgp,
    discountPercentage: discountPct,
    maxStock,
    isOutOfStock: !product.inStock || maxStock === 0,
    isLowStock: product.inStock && maxStock > 0 && maxStock <= 4,
  };
}
