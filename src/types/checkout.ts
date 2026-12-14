export type CheckoutStep = 1 | 2 | 3;

export interface ShippingAddress {
  fullName: string;
  phone: string;
  governorate: string;
  cityArea: string;
  streetAddress: string;
  buildingNumber: string;
  apartmentFloor: string;
  notes: string;
}

export type ShippingAddressErrors = Partial<
  Record<keyof ShippingAddress, string>
>;

export interface CheckoutDraft {
  step: CheckoutStep;
  address: ShippingAddress;
}

export interface SimulatedOrderItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  color: string;
  size: string;
  sku: string;
  quantity: number;
  unitPriceEgp: number;
  lineSubtotalEgp: number;
}

export interface SimulatedOrderRecord {
  orderReference: string;
  createdAt: string;
  isSimulated: true;
  paymentMethod: string;
  address: ShippingAddress;
  items: SimulatedOrderItem[];
  itemCount: number;
  subtotalEgp: number;
  discountEgp: number;
  promoCode: string | null;
  estimatedShippingEgp: number;
  totalEgp: number;
}
