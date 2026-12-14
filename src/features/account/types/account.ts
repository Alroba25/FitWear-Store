import type { CatalogProduct } from "@/types/catalog";
import type { ShippingAddress } from "@/types/checkout";

export interface AccountProfile {
  fullName: string;
  email: string;
  phone: string;
  memberSince: string;
}

export interface SavedAddress extends ShippingAddress {
  id: string;
  label: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "pending"
  | "approved"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "rejected";

export interface MockOrderItemRef {
  productId: string;
  color: string;
  size: string;
  quantity: number;
}

export interface ResolvedOrderItem extends MockOrderItemRef {
  product: CatalogProduct;
  unitPriceEgp: number;
  lineSubtotalEgp: number;
}

export interface MockOrder {
  id: string;
  reference: string;
  createdAt: string;
  status: OrderStatus;
  statusNote: string;
  shippingAddress: ShippingAddress;
  items: MockOrderItemRef[];
  discountEgp: number;
  promoCode: string | null;
  shippingEgp: number;
  timelineDates: Partial<
    Record<"placed" | "approved" | "processing" | "shipped" | "delivered", string>
  >;
}

export interface ResolvedMockOrder extends Omit<MockOrder, "items"> {
  items: ResolvedOrderItem[];
  itemCount: number;
  subtotalEgp: number;
  totalEgp: number;
}
