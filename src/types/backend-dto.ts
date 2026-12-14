/**
 * Source-verified Backend DTO types.
 * Each interface mirrors the actual Express/Mongoose models and service
 * serializers in `Backend/src/modules/` and `docs/backend-integration-contract.md`.
 *
 * Do NOT conflate these DTOs with Frontend view models; use `src/lib/adapters/`
 * to translate between Backend DTOs and Frontend UI models.
 */

export type BackendUserRole = "customer" | "admin";

export interface BackendUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  role: BackendUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface BackendCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  parentCategory: string | BackendCategoryRef | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendProductImage {
  _id: string;
  url: string;
  publicId?: string | null;
  alt?: string | null;
}

export type BackendDiscountType = "percentage" | "fixed";

export interface BackendProductDiscount {
  type: BackendDiscountType;
  value: number;
  startDate?: string | null;
  endDate?: string | null;
  isActive?: boolean;
}

export interface BackendProductVariant {
  _id: string;
  size: string;
  color: string;
  colorCode?: string | null;
  price: number;
  stock: number;
  sku: string;
  /** Computed by Backend `formatProductWithPricing` */
  originalPrice?: number;
  discountAmount?: number;
  finalPrice?: number;
  discountPercentage?: number;
}

export interface BackendProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string | BackendCategoryRef;
  images: BackendProductImage[];
  variants: BackendProductVariant[];
  discount: BackendProductDiscount | null;
  discountApplied?: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCartProductSummary {
  id: string;
  name: string;
  slug: string;
  image: BackendProductImage | null;
  isActive: boolean;
}

export interface BackendCartItem {
  itemId: string;
  product: BackendCartProductSummary | null;
  variantId: string;
  size: string | null;
  color: string | null;
  colorCode?: string | null;
  sku: string | null;
  quantity: number;
  available: boolean;
  inStock: boolean;
  availableStock: number;
  stockWarning?: string | null;
  unavailableReason?: string | null;
  originalUnitPrice: number;
  discountAmount: number;
  discountPercentage: number;
  finalUnitPrice: number;
  itemSubtotal: number;
  discountApplied?: boolean;
}

export interface BackendCartSummary {
  originalSubtotal: number;
  totalDiscount: number;
  cartSubtotal: number;
  totalItemCount: number;
  unavailableItemCount: number;
}

export interface BackendCart {
  items: BackendCartItem[];
  summary: BackendCartSummary;
}

export type BackendOrderStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface BackendOrderItem {
  _id: string;
  product: string | { _id: string; name?: string; slug?: string };
  variantId: string;
  productName: string;
  productImage?: string;
  size: string;
  color: string;
  SKU: string;
  quantity: number;
  originalUnitPrice: number;
  discountAmount: number;
  finalUnitPrice: number;
  itemSubtotal: number;
}

export interface BackendShippingAddress {
  fullName: string;
  phone: string;
  governorate: string;
  city: string;
  street: string;
  building: string;
  apartment?: string | null;
  additionalDetails?: string | null;
}

export interface BackendOrderUserRef {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface BackendShippingZone {
  _id: string;
  governorate: string;
  shippingCost: number;
  estimatedDelivery: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendOrder {
  _id: string;
  orderNumber: string;
  user: string | BackendOrderUserRef;
  items: BackendOrderItem[];
  shippingAddress: BackendShippingAddress;
  shippingZone: string | Pick<BackendShippingZone, "_id" | "governorate" | "shippingCost" | "estimatedDelivery">;
  shippingCost: number;
  subtotal: number;
  totalDiscount: number;
  totalPrice: number;
  status: BackendOrderStatus;
  rejectionReason?: string | null;
  cancellationReason?: string | null;
  approvedAt?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
  rejectedAt?: string | null;
  inventoryDeducted: boolean;
  inventoryRestored: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendWishlistInactiveProductRef {
  _id: string;
  name: string;
  slug: string;
  images?: BackendProductImage[];
  isActive: false;
}

export interface BackendWishlistItem {
  productId: string;
  addedAt: string | null;
  available: boolean;
  unavailableReason: string | null;
  product: BackendProduct | BackendWishlistInactiveProductRef | null;
}

export interface BackendWishlistSummary {
  totalItemCount: number;
  availableItemCount: number;
  unavailableItemCount: number;
}

export interface BackendWishlist {
  items: BackendWishlistItem[];
  summary: BackendWishlistSummary;
}
