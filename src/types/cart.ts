import type { CatalogProduct } from "./catalog";

/**
 * Lightweight display snapshot stored only for guest cart items from live
 * Backend products so guest UI can render before login.
 * Prices and stock are NEVER trusted once migrated to the Backend cart.
 */
export interface GuestCartProductSnapshot {
  name: string;
  slug: string;
  category: string;
  image: string;
  imageAlt: string;
  sku: string;
  priceEgp: number;
  compareAtPriceEgp?: number;
  maxStock: number;
}

/**
 * Minimal persisted representation saved in localStorage for GUEST users only.
 * Never contains tokens or user identity.
 */
export interface StoredCartItem {
  productId: string;
  variantId?: string;
  color: string;
  size: string;
  quantity: number;
  snapshot?: GuestCartProductSnapshot;
}

export interface CartItem {
  /** Stable UI key (`backendItemId` for authenticated cart, or `productId::variantId/color::size` for guest) */
  key: string;
  /** Server-generated MongoDB cart item ID (present for authenticated Backend cart items) */
  backendItemId?: string;
  productId: string;
  variantId?: string;
  color: string;
  size: string;
  sku: string;
  quantity: number;
  product: CatalogProduct;
  originalUnitPriceEgp: number;
  unitPriceEgp: number;
  lineSubtotalEgp: number;
  maxStock: number;
  available: boolean;
  inStock: boolean;
  stockWarning: string | null;
  unavailableReason: string | null;
}

export interface AddToCartInput {
  productId: string;
  variantId?: string;
  color: string;
  size: string;
  quantity?: number;
  openDrawer?: boolean;
  /** Optional display metadata for guest-mode live products */
  snapshot?: GuestCartProductSnapshot;
}

export interface AddToCartResult {
  success: boolean;
  key?: string;
  cappedAtStock?: boolean;
  error?: string;
}

export interface PromoCodeDefinition {
  code: string;
  description: string;
  type: "percentage" | "fixed";
  value: number;
  minSubtotalEgp?: number;
  expired?: boolean;
}

export interface PromoApplyResult {
  status: "valid" | "invalid" | "expired" | "min_not_met";
  message: string;
}
