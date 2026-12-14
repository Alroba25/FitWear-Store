import type { OrderStatus } from "@/features/account/types/account";
import type {
  AdminOrder,
  AdminOrderActivity,
  AdminOrderItem,
} from "@/features/admin/types/admin";
import type { ShippingAddress } from "@/types/checkout";
import type {
  BackendOrder,
  BackendOrderItem,
  BackendShippingAddress,
} from "@/types/backend-dto";

export interface AdaptedOrderItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  productImage: string;
  size: string;
  color: string;
  sku: string;
  quantity: number;
  originalUnitPriceEgp: number;
  discountAmountEgp: number;
  finalUnitPriceEgp: number;
  lineSubtotalEgp: number;
}

export interface AdaptedOrderTimestamps {
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  rejectedAt: string | null;
}

export interface AdaptedOrder {
  id: string;
  orderNumber: string;
  reference: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: OrderStatus;
  items: AdaptedOrderItem[];
  itemCount: number;
  shippingAddress: ShippingAddress;
  shippingZoneId: string;
  shippingZoneName: string;
  estimatedDelivery: string | null;
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  totalEgp: number;
  rejectionReason: string | null;
  cancellationReason: string | null;
  inventoryDeducted: boolean;
  inventoryRestored: boolean;
  timestamps: AdaptedOrderTimestamps;
  timelineDates: Partial<
    Record<"placed" | "approved" | "processing" | "shipped" | "delivered", string>
  >;
}

/**
 * Translates Backend `shippingAddress` (`city`, `street`, `building`, `apartment`, `additionalDetails`)
 * into Frontend `ShippingAddress` (`cityArea`, `streetAddress`, `buildingNumber`, `apartmentFloor`, `notes`).
 */
export function adaptBackendShippingAddress(
  dto: BackendShippingAddress,
): ShippingAddress {
  return {
    fullName: dto.fullName,
    phone: dto.phone,
    governorate: dto.governorate,
    cityArea: dto.city,
    streetAddress: dto.street,
    buildingNumber: dto.building,
    apartmentFloor: dto.apartment ?? "",
    notes: dto.additionalDetails ?? "",
  };
}

/**
 * Translates Frontend `ShippingAddress` into Backend `POST /orders` `shippingAddress`.
 */
export function toBackendShippingAddress(
  address: ShippingAddress,
): BackendShippingAddress {
  return {
    fullName: address.fullName.trim(),
    phone: address.phone.trim(),
    governorate: address.governorate.trim(),
    city: address.cityArea.trim(),
    street: address.streetAddress.trim(),
    building: address.buildingNumber.trim(),
    ...(address.apartmentFloor.trim()
      ? { apartment: address.apartmentFloor.trim() }
      : {}),
    ...(address.notes.trim()
      ? { additionalDetails: address.notes.trim() }
      : {}),
  };
}

export function adaptBackendOrderItem(dto: BackendOrderItem): AdaptedOrderItem {
  const productId =
    typeof dto.product === "string" ? dto.product : dto.product._id;

  return {
    id: dto._id,
    productId,
    variantId: dto.variantId,
    productName: dto.productName,
    productImage: dto.productImage ?? "",
    size: dto.size,
    color: dto.color,
    sku: dto.SKU,
    quantity: dto.quantity,
    originalUnitPriceEgp: dto.originalUnitPrice,
    discountAmountEgp: dto.discountAmount,
    finalUnitPriceEgp: dto.finalUnitPrice,
    lineSubtotalEgp: dto.itemSubtotal,
  };
}

/**
 * Translates a Backend `Order` DTO into `AdaptedOrder`, preserving all variant
 * snapshots, address fields, inventory flags, and lifecycle timestamps.
 */
export function adaptBackendOrder(dto: BackendOrder): AdaptedOrder {
  const userRef = typeof dto.user === "object" && dto.user !== null ? dto.user : null;
  const zoneRef =
    typeof dto.shippingZone === "object" && dto.shippingZone !== null
      ? dto.shippingZone
      : null;

  const items = (dto.items ?? []).map(adaptBackendOrderItem);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const timelineDates: AdaptedOrder["timelineDates"] = {
    placed: dto.createdAt,
    ...(dto.approvedAt ? { approved: dto.approvedAt } : {}),
    ...(dto.shippedAt ? { shipped: dto.shippedAt } : {}),
    ...(dto.deliveredAt ? { delivered: dto.deliveredAt } : {}),
  };

  return {
    id: dto._id,
    orderNumber: dto.orderNumber,
    reference: dto.orderNumber,
    userId: userRef ? userRef._id : String(dto.user ?? ""),
    customerName: userRef?.name ?? dto.shippingAddress.fullName,
    customerEmail: userRef?.email ?? "",
    customerPhone: userRef?.phone ?? dto.shippingAddress.phone,
    status: dto.status,
    items,
    itemCount,
    shippingAddress: adaptBackendShippingAddress(dto.shippingAddress),
    shippingZoneId: zoneRef ? zoneRef._id : String(dto.shippingZone ?? ""),
    shippingZoneName: zoneRef?.governorate ?? dto.shippingAddress.governorate,
    estimatedDelivery: zoneRef?.estimatedDelivery ?? null,
    subtotalEgp: dto.subtotal,
    discountEgp: dto.totalDiscount,
    shippingEgp: dto.shippingCost,
    totalEgp: dto.totalPrice,
    rejectionReason: dto.rejectionReason ?? null,
    cancellationReason: dto.cancellationReason ?? null,
    inventoryDeducted: dto.inventoryDeducted,
    inventoryRestored: dto.inventoryRestored,
    timestamps: {
      createdAt: dto.createdAt,
      updatedAt: dto.updatedAt,
      approvedAt: dto.approvedAt ?? null,
      shippedAt: dto.shippedAt ?? null,
      deliveredAt: dto.deliveredAt ?? null,
      cancelledAt: dto.cancelledAt ?? null,
      rejectedAt: dto.rejectedAt ?? null,
    },
    timelineDates,
  };
}

/**
 * Translates a Backend `Order` DTO into the existing Admin order view model.
 */
export function adaptBackendOrderToAdmin(dto: BackendOrder): AdminOrder {
  const adapted = adaptBackendOrder(dto);

  const adminItems: AdminOrderItem[] = adapted.items.map((item) => ({
    productId: item.productId,
    name: item.productName,
    image: item.productImage,
    sku: item.sku,
    color: item.color,
    size: item.size,
    quantity: item.quantity,
    unitPriceEgp: item.finalUnitPriceEgp,
    lineSubtotalEgp: item.lineSubtotalEgp,
  }));

  const activity: AdminOrderActivity[] = [
    {
      id: `${dto._id}-placed`,
      timestamp: dto.createdAt,
      message: `Order ${dto.orderNumber} placed.`,
    },
  ];

  if (dto.approvedAt) {
    activity.push({
      id: `${dto._id}-approved`,
      timestamp: dto.approvedAt,
      message: "Order approved and inventory deducted.",
    });
  }
  if (dto.shippedAt) {
    activity.push({
      id: `${dto._id}-shipped`,
      timestamp: dto.shippedAt,
      message: "Order marked as shipped.",
    });
  }
  if (dto.deliveredAt) {
    activity.push({
      id: `${dto._id}-delivered`,
      timestamp: dto.deliveredAt,
      message: "Order delivered to customer.",
    });
  }
  if (dto.cancelledAt) {
    activity.push({
      id: `${dto._id}-cancelled`,
      timestamp: dto.cancelledAt,
      message: dto.cancellationReason
        ? `Order cancelled: ${dto.cancellationReason}`
        : "Order cancelled.",
    });
  }
  if (dto.rejectedAt) {
    activity.push({
      id: `${dto._id}-rejected`,
      timestamp: dto.rejectedAt,
      message: dto.rejectionReason
        ? `Order rejected: ${dto.rejectionReason}`
        : "Order rejected.",
    });
  }

  return {
    id: adapted.id,
    reference: adapted.reference,
    customerName: adapted.customerName,
    customerEmail: adapted.customerEmail,
    customerPhone: adapted.customerPhone,
    createdAt: adapted.timestamps.createdAt,
    status: adapted.status,
    // Backend does not yet track online payment status; COD orders settle on delivery.
    paymentStatus:
      adapted.status === "delivered"
        ? "paid"
        : adapted.status === "cancelled" || adapted.status === "rejected"
          ? "refunded"
          : "pending",
    shippingAddress: adapted.shippingAddress,
    items: adminItems,
    itemCount: adapted.itemCount,
    subtotalEgp: adapted.subtotalEgp,
    discountEgp: adapted.discountEgp,
    promoCode: null,
    shippingEgp: adapted.shippingEgp,
    totalEgp: adapted.totalEgp,
    activity,
  };
}
