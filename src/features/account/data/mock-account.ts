import { CATALOG_PRODUCTS } from "@/constants/catalog";
import type {
  AccountProfile,
  MockOrder,
  OrderStatus,
  ResolvedMockOrder,
  ResolvedOrderItem,
  SavedAddress,
} from "@/features/account/types/account";

export const DEFAULT_DEMO_PROFILE: AccountProfile = {
  fullName: "Nour Hassan",
  email: "nour.hassan@fitwear-demo.eg",
  phone: "01012345678",
  memberSince: "March 2026",
};

export const DEFAULT_DEMO_ADDRESSES: SavedAddress[] = [
  {
    id: "addr-home-maadi",
    label: "Home",
    isDefault: true,
    fullName: "Nour Hassan",
    phone: "01012345678",
    governorate: "Cairo",
    cityArea: "Maadi, Degla",
    streetAddress: "14 Road 233",
    buildingNumber: "Building 8",
    apartmentFloor: "Floor 3, Apt 11",
    notes: "Call 15 minutes before arrival.",
  },
  {
    id: "addr-work-newcairo",
    label: "Office",
    isDefault: false,
    fullName: "Nour Hassan",
    phone: "01123456789",
    governorate: "Cairo",
    cityArea: "New Cairo, Fifth Settlement",
    streetAddress: "North 90th Street, Business Park",
    buildingNumber: "Tower B",
    apartmentFloor: "Floor 6",
    notes: "Leave with reception desk if unavailable.",
  },
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    badgeVariant:
      | "default"
      | "dark"
      | "outline"
      | "gold"
      | "success"
      | "danger"
      | "warning";
  }
> = {
  pending: { label: "Pending", badgeVariant: "warning" },
  approved: { label: "Approved", badgeVariant: "outline" },
  processing: { label: "Processing", badgeVariant: "gold" },
  shipped: { label: "Shipped", badgeVariant: "dark" },
  delivered: { label: "Delivered", badgeVariant: "success" },
  cancelled: { label: "Cancelled", badgeVariant: "danger" },
  rejected: { label: "Rejected", badgeVariant: "danger" },
};

export const MOCK_ORDERS: MockOrder[] = [
  {
    id: "fw-2026-104821",
    reference: "FW-2026-104821",
    createdAt: "2026-12-11",
    status: "shipped",
    statusNote:
      "Sample tracking update: Dispatched from Cairo fulfillment hub (mock data).",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[0],
    items: [
      {
        productId: "linen-trench",
        color: "Warm Sand",
        size: "M",
        quantity: 1,
      },
      {
        productId: "atelier-tote",
        color: "Caramel Tan",
        size: "One Size",
        quantity: 1,
      },
    ],
    discountEgp: 725,
    promoCode: "FITWEAR10",
    shippingEgp: 0,
    timelineDates: {
      placed: "Dec 11, 2026 · 10:15 AM",
      approved: "Dec 11, 2026 · 11:02 AM",
      processing: "Dec 11, 2026 · 04:30 PM",
      shipped: "Dec 12, 2026 · 09:20 AM",
    },
  },
  {
    id: "fw-2026-104590",
    reference: "FW-2026-104590",
    createdAt: "2026-12-08",
    status: "processing",
    statusNote:
      "Sample tracking update: Pieces are being quality-checked and packaged.",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[1],
    items: [
      {
        productId: "wool-overshirt",
        color: "Charcoal",
        size: "L",
        quantity: 1,
      },
      {
        productId: "leather-loafer",
        color: "Black",
        size: "42",
        quantity: 1,
      },
    ],
    discountEgp: 0,
    promoCode: null,
    shippingEgp: 0,
    timelineDates: {
      placed: "Dec 08, 2026 · 02:10 PM",
      approved: "Dec 08, 2026 · 03:00 PM",
      processing: "Dec 09, 2026 · 10:45 AM",
    },
  },
  {
    id: "fw-2026-104215",
    reference: "FW-2026-104215",
    createdAt: "2026-12-05",
    status: "pending",
    statusNote:
      "Sample tracking update: Order received and awaiting confirmation.",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[0],
    items: [
      {
        productId: "kids-knit-set",
        color: "Off-White",
        size: "6Y",
        quantity: 1,
      },
    ],
    discountEgp: 0,
    promoCode: null,
    shippingEgp: 120,
    timelineDates: {
      placed: "Dec 05, 2026 · 07:40 PM",
    },
  },
  {
    id: "fw-2026-103988",
    reference: "FW-2026-103988",
    createdAt: "2026-11-29",
    status: "approved",
    statusNote:
      "Sample tracking update: Order approved and queued for atelier packing.",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[0],
    items: [
      {
        productId: "silk-blouse",
        color: "Off-White",
        size: "S",
        quantity: 1,
      },
      {
        productId: "atelier-gold-accent-set",
        color: "Black",
        size: "One Size",
        quantity: 1,
      },
    ],
    discountEgp: 250,
    promoCode: "WELCOME250",
    shippingEgp: 0,
    timelineDates: {
      placed: "Nov 29, 2026 · 01:20 PM",
      approved: "Nov 29, 2026 · 02:15 PM",
    },
  },
  {
    id: "fw-2026-103412",
    reference: "FW-2026-103412",
    createdAt: "2026-11-18",
    status: "delivered",
    statusNote: "Sample tracking update: Delivered to recipient in Maadi, Cairo.",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[0],
    items: [
      {
        productId: "suede-sneaker",
        color: "Warm Sand",
        size: "41",
        quantity: 1,
      },
    ],
    discountEgp: 0,
    promoCode: null,
    shippingEgp: 0,
    timelineDates: {
      placed: "Nov 18, 2026 · 09:05 AM",
      approved: "Nov 18, 2026 · 09:40 AM",
      processing: "Nov 18, 2026 · 03:15 PM",
      shipped: "Nov 19, 2026 · 08:30 AM",
      delivered: "Nov 20, 2026 · 01:50 PM",
    },
  },
  {
    id: "fw-2026-102874",
    reference: "FW-2026-102874",
    createdAt: "2026-11-04",
    status: "cancelled",
    statusNote:
      "Sample order was cancelled by customer request prior to dispatch.",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[1],
    items: [
      {
        productId: "kids-oatmeal-sweater",
        color: "Off-White",
        size: "8Y",
        quantity: 2,
      },
    ],
    discountEgp: 0,
    promoCode: null,
    shippingEgp: 0,
    timelineDates: {
      placed: "Nov 04, 2026 · 05:10 PM",
    },
  },
  {
    id: "fw-2026-102109",
    reference: "FW-2026-102109",
    createdAt: "2026-10-22",
    status: "rejected",
    statusNote:
      "Sample order could not be fulfilled due to simulated verification/stock check.",
    shippingAddress: DEFAULT_DEMO_ADDRESSES[0],
    items: [
      {
        productId: "editorial-linen-overcoat",
        color: "Off-White",
        size: "M",
        quantity: 1,
      },
    ],
    discountEgp: 0,
    promoCode: null,
    shippingEgp: 0,
    timelineDates: {
      placed: "Oct 22, 2026 · 11:30 AM",
    },
  },
];

export function resolveMockOrder(order: MockOrder): ResolvedMockOrder {
  const resolvedItems: ResolvedOrderItem[] = [];

  for (const item of order.items) {
    const product = CATALOG_PRODUCTS.find((p) => p.id === item.productId);
    if (!product) continue;
    resolvedItems.push({
      ...item,
      product,
      unitPriceEgp: product.priceEgp,
      lineSubtotalEgp: product.priceEgp * item.quantity,
    });
  }

  const itemCount = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalEgp = resolvedItems.reduce(
    (sum, item) => sum + item.lineSubtotalEgp,
    0,
  );
  const totalEgp =
    Math.max(0, subtotalEgp - order.discountEgp) + order.shippingEgp;

  return {
    ...order,
    items: resolvedItems,
    itemCount,
    subtotalEgp,
    totalEgp,
  };
}

export function getResolvedMockOrders(): ResolvedMockOrder[] {
  return MOCK_ORDERS.map(resolveMockOrder);
}

export function getResolvedMockOrderById(
  id: string,
): ResolvedMockOrder | undefined {
  const match = MOCK_ORDERS.find(
    (order) => order.id.toLowerCase() === id.toLowerCase(),
  );
  return match ? resolveMockOrder(match) : undefined;
}
