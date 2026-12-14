import type {
  BackendProduct,
  BackendWishlist,
  BackendWishlistItem,
} from "../../types/backend-dto";
import { adaptBackendProduct, type AdaptedProduct } from "./product.adapter";

export interface AdaptedWishlistItem {
  productId: string;
  addedAt: string | null;
  available: boolean;
  unavailableReason: string | null;
  product: AdaptedProduct | null;
  fallbackName: string | null;
  fallbackSlug: string | null;
  fallbackImage: string | null;
}

export interface AdaptedWishlist {
  items: AdaptedWishlistItem[];
  productIds: string[];
  availableProducts: AdaptedProduct[];
  unavailableItems: AdaptedWishlistItem[];
  totalItemCount: number;
  availableItemCount: number;
  unavailableItemCount: number;
}

function isFullBackendProduct(
  product: BackendWishlistItem["product"],
): product is BackendProduct {
  return (
    product !== null &&
    typeof product === "object" &&
    "variants" in product &&
    Array.isArray(product.variants)
  );
}

export function adaptWishlistItem(dto: BackendWishlistItem): AdaptedWishlistItem {
  if (dto.available && isFullBackendProduct(dto.product)) {
    const adapted = adaptBackendProduct(dto.product);
    return {
      productId: dto.productId || adapted.backendId,
      addedAt: dto.addedAt ?? null,
      available: true,
      unavailableReason: null,
      product: adapted,
      fallbackName: adapted.name,
      fallbackSlug: adapted.slug,
      fallbackImage: adapted.image,
    };
  }

  const ref = dto.product;
  return {
    productId: dto.productId,
    addedAt: dto.addedAt ?? null,
    available: false,
    unavailableReason: dto.unavailableReason ?? "Product is currently unavailable",
    product: null,
    fallbackName: ref?.name ?? null,
    fallbackSlug: ref?.slug ?? null,
    fallbackImage: ref?.images?.[0]?.url ?? null,
  };
}

export function adaptWishlist(dto: BackendWishlist | null | undefined): AdaptedWishlist {
  if (!dto || !Array.isArray(dto.items)) {
    return {
      items: [],
      productIds: [],
      availableProducts: [],
      unavailableItems: [],
      totalItemCount: 0,
      availableItemCount: 0,
      unavailableItemCount: 0,
    };
  }

  const items = dto.items.map(adaptWishlistItem);
  const productIds = items.map((item) => item.productId).filter(Boolean);
  const availableProducts = items
    .map((item) => item.product)
    .filter((p): p is AdaptedProduct => p !== null);
  const unavailableItems = items.filter((item) => !item.available);

  return {
    items,
    productIds,
    availableProducts,
    unavailableItems,
    totalItemCount: dto.summary?.totalItemCount ?? items.length,
    availableItemCount: dto.summary?.availableItemCount ?? availableProducts.length,
    unavailableItemCount:
      dto.summary?.unavailableItemCount ?? unavailableItems.length,
  };
}
