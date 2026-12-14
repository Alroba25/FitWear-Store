import type {
  BackendCart,
  BackendCartItem,
  BackendCartSummary,
} from "@/types/backend-dto";

const DEFAULT_COLOR_HEX = "#222222";

export interface AdaptedCartItem {
  itemId: string;
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  isProductActive: boolean;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  quantity: number;
  available: boolean;
  inStock: boolean;
  availableStock: number;
  stockWarning: string | null;
  unavailableReason: string | null;
  originalUnitPriceEgp: number;
  discountAmountEgp: number;
  discountPercentage: number;
  finalUnitPriceEgp: number;
  lineSubtotalEgp: number;
  discountApplied: boolean;
}

export interface AdaptedCartSummary {
  originalSubtotalEgp: number;
  totalDiscountEgp: number;
  subtotalEgp: number;
  totalItemCount: number;
  unavailableItemCount: number;
}

export interface AdaptedCart {
  items: AdaptedCartItem[];
  summary: AdaptedCartSummary;
}

export function adaptBackendCartItem(dto: BackendCartItem): AdaptedCartItem {
  const product = dto.product;
  const name = product?.name ?? "Unavailable Product";

  return {
    itemId: dto.itemId,
    productId: product?.id ?? "",
    variantId: dto.variantId,
    slug: product?.slug ?? "",
    name,
    image: product?.image?.url ?? "",
    imageAlt: product?.image?.alt?.trim() || name,
    isProductActive: product?.isActive ?? false,
    size: dto.size ?? "",
    color: dto.color ?? "",
    colorHex: dto.colorCode?.trim() || DEFAULT_COLOR_HEX,
    sku: dto.sku ?? "",
    quantity: dto.quantity,
    available: dto.available,
    inStock: dto.inStock,
    availableStock: dto.availableStock,
    stockWarning: dto.stockWarning ?? null,
    unavailableReason: dto.unavailableReason ?? null,
    originalUnitPriceEgp: dto.originalUnitPrice,
    discountAmountEgp: dto.discountAmount,
    discountPercentage: dto.discountPercentage,
    finalUnitPriceEgp: dto.finalUnitPrice,
    lineSubtotalEgp: dto.itemSubtotal,
    discountApplied: Boolean(dto.discountApplied),
  };
}

export function adaptBackendCartSummary(
  dto: BackendCartSummary,
): AdaptedCartSummary {
  return {
    originalSubtotalEgp: dto.originalSubtotal,
    totalDiscountEgp: dto.totalDiscount,
    subtotalEgp: dto.cartSubtotal,
    totalItemCount: dto.totalItemCount,
    unavailableItemCount: dto.unavailableItemCount,
  };
}

/**
 * Translates a Backend `Cart` DTO (`GET /cart` and cart mutation responses)
 * into `AdaptedCart`, preserving server-generated `itemId`, `variantId`,
 * stock warnings, and server-calculated pricing.
 */
export function adaptBackendCart(dto: BackendCart): AdaptedCart {
  return {
    items: (dto.items ?? []).map(adaptBackendCartItem),
    summary: adaptBackendCartSummary(dto.summary),
  };
}
