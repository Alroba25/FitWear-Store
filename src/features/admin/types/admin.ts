import type { CategorySlug } from "@/types/catalog";
import type { ShippingAddress } from "@/types/checkout";
import type { OrderStatus } from "@/features/account/types/account";

export type AdminProductStatus = "active" | "draft" | "out_of_stock";
export type AdminDiscountType = "none" | "percentage" | "fixed";

export interface AdminProductVariant {
  id: string;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  priceEgp: number;
  stock: number;
}

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  categorySlug: CategorySlug;
  images: string[];
  basePriceEgp: number;
  discountType: AdminDiscountType;
  discountValue: number;
  discountStartDate: string;
  discountEndDate: string;
  variants: AdminProductVariant[];
  status: AdminProductStatus;
  createdAt: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  productCount: number;
  status: "active" | "inactive";
  image: string;
}

export type AdminPaymentStatus = "paid" | "pending" | "refunded" | "failed";

export interface AdminOrderItem {
  productId: string;
  name: string;
  image: string;
  sku: string;
  color: string;
  size: string;
  quantity: number;
  unitPriceEgp: number;
  lineSubtotalEgp: number;
}

export interface AdminOrderActivity {
  id: string;
  timestamp: string;
  message: string;
}

export interface AdminOrder {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: AdminPaymentStatus;
  shippingAddress: ShippingAddress;
  items: AdminOrderItem[];
  itemCount: number;
  subtotalEgp: number;
  discountEgp: number;
  promoCode: string | null;
  shippingEgp: number;
  totalEgp: number;
  activity: AdminOrderActivity[];
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  governorate: string;
  totalOrders: number;
  totalSpentEgp: number;
  registeredAt: string;
  status: "active" | "inactive";
}

export interface AdminPromotion {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderEgp: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  status: "active" | "inactive";
}

export interface AdminShippingZone {
  id: string;
  governorate: string;
  costEgp: number;
  estimatedDelivery: string;
  status: "active" | "inactive";
}

export interface AdminSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  currency: "EGP";
  defaultLanguage: "English" | "Arabic";
  timeZone: string;
  notifyOrders: boolean;
  notifyLowStock: boolean;
  notifyPromotions: boolean;
}
