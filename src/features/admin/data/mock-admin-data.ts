import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from "@/constants/catalog";
import { getResolvedMockOrders } from "@/features/account/data/mock-account";
import type { OrderStatus } from "@/features/account/types/account";
import type {
  AdminCategory,
  AdminCustomer,
  AdminOrder,
  AdminProduct,
  AdminPromotion,
  AdminSettings,
  AdminShippingZone,
} from "@/features/admin/types/admin";

/**
 * Valid mock fulfillment transitions for Order Status management.
 */
export const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["approved", "rejected", "cancelled"],
  approved: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
  rejected: [],
};

/**
 * Seeds initial Admin Products directly from the existing `CATALOG_PRODUCTS`
 * so catalog product info is reused rather than duplicated.
 */
export const INITIAL_ADMIN_PRODUCTS: AdminProduct[] = CATALOG_PRODUCTS.map(
  (product) => {
    const primaryCategory = product.categorySlugs[0] ?? "women";
    const hasDiscount =
      Boolean(product.compareAtPriceEgp) &&
      (product.compareAtPriceEgp ?? 0) > product.priceEgp;
    const discountAmount = hasDiscount
      ? (product.compareAtPriceEgp ?? product.priceEgp) - product.priceEgp
      : 0;

    const firstColor = product.colors[0] ?? { name: "Black", hex: "#111111" };
    const unavailable = new Set(product.unavailableSizes ?? []);

    const variants = product.sizes.map((size, idx) => ({
      id: `${product.id}-v-${idx}`,
      size,
      color: firstColor.name,
      colorHex: firstColor.hex,
      sku: `${product.sku}-${size.replace(/\s+/g, "").toUpperCase()}`,
      priceEgp: product.priceEgp,
      stock:
        !product.inStock || unavailable.has(size)
          ? 0
          : Math.max(1, Math.ceil(product.stockCount / product.sizes.length)),
    }));

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      description: product.description,
      categorySlug: primaryCategory,
      images: product.gallery.map((g) => g.src),
      basePriceEgp: product.priceEgp,
      discountType: hasDiscount ? "fixed" : "none",
      discountValue: discountAmount,
      discountStartDate: hasDiscount ? "2026-12-01" : "",
      discountEndDate: hasDiscount ? "2026-12-31" : "",
      variants,
      status: product.inStock ? "active" : "out_of_stock",
      createdAt: product.createdAt,
    };
  },
);

export const INITIAL_ADMIN_CATEGORIES: AdminCategory[] = [
  ...Object.values(CATALOG_CATEGORIES).map((cat) => ({
    id: `cat-${cat.slug}`,
    name: cat.name,
    slug: cat.slug,
    parentId: null,
    productCount: CATALOG_PRODUCTS.filter((p) =>
      p.categorySlugs.includes(cat.slug),
    ).length,
    status: "active" as const,
    image: cat.bannerImage,
  })),
  {
    id: "cat-women-outerwear",
    name: "Women Outerwear",
    slug: "women-outerwear",
    parentId: "cat-women",
    productCount: 2,
    status: "active",
    image: "/images/home/product-linen-trench.jpg",
  },
  {
    id: "cat-men-tailoring",
    name: "Men Tailoring",
    slug: "men-tailoring",
    parentId: "cat-men",
    productCount: 2,
    status: "active",
    image: "/images/home/product-wool-overshirt.jpg",
  },
  {
    id: "cat-leather-totes",
    name: "Leather Totes",
    slug: "leather-totes",
    parentId: "cat-bags",
    productCount: 2,
    status: "active",
    image: "/images/home/product-atelier-tote.jpg",
  },
];

const DEMO_CUSTOMERS_BY_ORDER: Record<
  string,
  { name: string; email: string; phone: string }
> = {
  "fw-2026-104821": {
    name: "Nour Hassan",
    email: "nour.hassan@fitwear-demo.eg",
    phone: "01012345678",
  },
  "fw-2026-104590": {
    name: "Omar El-Sayed",
    email: "omar.elsayed@fitwear-demo.eg",
    phone: "01123456789",
  },
  "fw-2026-104215": {
    name: "Salma Mansour",
    email: "salma.mansour@fitwear-demo.eg",
    phone: "01234567890",
  },
  "fw-2026-103988": {
    name: "Karim Fathy",
    email: "karim.fathy@fitwear-demo.eg",
    phone: "01545678901",
  },
  "fw-2026-103412": {
    name: "Mariam Nabil",
    email: "mariam.nabil@fitwear-demo.eg",
    phone: "01098765432",
  },
  "fw-2026-102874": {
    name: "Youssef Adel",
    email: "youssef.adel@fitwear-demo.eg",
    phone: "01187654321",
  },
  "fw-2026-102109": {
    name: "Hana Tarek",
    email: "hana.tarek@fitwear-demo.eg",
    phone: "01276543210",
  },
};

export const INITIAL_ADMIN_ORDERS: AdminOrder[] = getResolvedMockOrders().map(
  (order) => {
    const customer = DEMO_CUSTOMERS_BY_ORDER[order.id] ?? {
      name: order.shippingAddress.fullName,
      email: "customer@fitwear-demo.eg",
      phone: order.shippingAddress.phone,
    };

    const paymentStatus =
      order.status === "delivered" ||
      order.status === "shipped" ||
      order.status === "processing"
        ? "paid"
        : order.status === "cancelled"
          ? "refunded"
          : order.status === "rejected"
            ? "failed"
            : "pending";

    return {
      id: order.id,
      reference: order.reference,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      createdAt: order.createdAt,
      status: order.status,
      paymentStatus,
      shippingAddress: order.shippingAddress,
      items: order.items.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        image: item.product.image,
        sku: item.product.sku,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        unitPriceEgp: item.unitPriceEgp,
        lineSubtotalEgp: item.lineSubtotalEgp,
      })),
      itemCount: order.itemCount,
      subtotalEgp: order.subtotalEgp,
      discountEgp: order.discountEgp,
      promoCode: order.promoCode,
      shippingEgp: order.shippingEgp,
      totalEgp: order.totalEgp,
      activity: [
        {
          id: `${order.id}-act-1`,
          timestamp: order.timelineDates.placed ?? order.createdAt,
          message: `Order ${order.reference} placed by ${customer.name}.`,
        },
        {
          id: `${order.id}-act-2`,
          timestamp: order.createdAt,
          message: order.statusNote,
        },
      ],
    };
  },
);

export const MOCK_ADMIN_CUSTOMERS: AdminCustomer[] = [
  {
    id: "cust-1",
    name: "Nour Hassan",
    email: "nour.hassan@fitwear-demo.eg",
    phone: "01012345678",
    governorate: "Cairo",
    totalOrders: 5,
    totalSpentEgp: 14850,
    registeredAt: "2026-03-14",
    status: "active",
  },
  {
    id: "cust-2",
    name: "Omar El-Sayed",
    email: "omar.elsayed@fitwear-demo.eg",
    phone: "01123456789",
    governorate: "Giza",
    totalOrders: 3,
    totalSpentEgp: 9400,
    registeredAt: "2026-04-22",
    status: "active",
  },
  {
    id: "cust-3",
    name: "Salma Mansour",
    email: "salma.mansour@fitwear-demo.eg",
    phone: "01234567890",
    governorate: "Alexandria",
    totalOrders: 4,
    totalSpentEgp: 11200,
    registeredAt: "2026-05-09",
    status: "active",
  },
  {
    id: "cust-4",
    name: "Karim Fathy",
    email: "karim.fathy@fitwear-demo.eg",
    phone: "01545678901",
    governorate: "Cairo",
    totalOrders: 2,
    totalSpentEgp: 6350,
    registeredAt: "2026-06-18",
    status: "active",
  },
  {
    id: "cust-5",
    name: "Mariam Nabil",
    email: "mariam.nabil@fitwear-demo.eg",
    phone: "01098765432",
    governorate: "Dakahlia",
    totalOrders: 6,
    totalSpentEgp: 18900,
    registeredAt: "2026-07-03",
    status: "active",
  },
  {
    id: "cust-6",
    name: "Youssef Adel",
    email: "youssef.adel@fitwear-demo.eg",
    phone: "01187654321",
    governorate: "Sharqia",
    totalOrders: 1,
    totalSpentEgp: 2300,
    registeredAt: "2026-08-19",
    status: "inactive",
  },
  {
    id: "cust-7",
    name: "Hana Tarek",
    email: "hana.tarek@fitwear-demo.eg",
    phone: "01276543210",
    governorate: "Cairo",
    totalOrders: 2,
    totalSpentEgp: 7150,
    registeredAt: "2026-09-25",
    status: "inactive",
  },
];

export const INITIAL_ADMIN_PROMOTIONS: AdminPromotion[] = [
  {
    id: "promo-1",
    code: "FITWEAR10",
    discountType: "percentage",
    discountValue: 10,
    minOrderEgp: 0,
    usageLimit: 500,
    usedCount: 142,
    startDate: "2026-11-01",
    endDate: "2026-12-31",
    status: "active",
  },
  {
    id: "promo-2",
    code: "WELCOME250",
    discountType: "fixed",
    discountValue: 250,
    minOrderEgp: 1500,
    usageLimit: 300,
    usedCount: 89,
    startDate: "2026-10-15",
    endDate: "2027-01-31",
    status: "active",
  },
  {
    id: "promo-3",
    code: "ATELIER15",
    discountType: "percentage",
    discountValue: 15,
    minOrderEgp: 3500,
    usageLimit: 100,
    usedCount: 34,
    startDate: "2026-12-01",
    endDate: "2026-12-25",
    status: "active",
  },
  {
    id: "promo-4",
    code: "SUMMER20",
    discountType: "percentage",
    discountValue: 20,
    minOrderEgp: 2000,
    usageLimit: 250,
    usedCount: 250,
    startDate: "2026-06-01",
    endDate: "2026-08-31",
    status: "inactive",
  },
];

export const INITIAL_ADMIN_SHIPPING_ZONES: AdminShippingZone[] = [
  {
    id: "zone-cairo",
    governorate: "Cairo",
    costEgp: 80,
    estimatedDelivery: "1–2 Business Days",
    status: "active",
  },
  {
    id: "zone-giza",
    governorate: "Giza",
    costEgp: 80,
    estimatedDelivery: "1–2 Business Days",
    status: "active",
  },
  {
    id: "zone-alexandria",
    governorate: "Alexandria",
    costEgp: 110,
    estimatedDelivery: "2–3 Business Days",
    status: "active",
  },
  {
    id: "zone-delta",
    governorate: "Dakahlia",
    costEgp: 120,
    estimatedDelivery: "2–4 Business Days",
    status: "active",
  },
  {
    id: "zone-redsea",
    governorate: "Red Sea",
    costEgp: 160,
    estimatedDelivery: "3–5 Business Days",
    status: "active",
  },
  {
    id: "zone-aswan",
    governorate: "Aswan",
    costEgp: 175,
    estimatedDelivery: "4–6 Business Days",
    status: "inactive",
  },
];

export const INITIAL_ADMIN_SETTINGS: AdminSettings = {
  storeName: "FitWear – Fashion Store",
  storeEmail: "atelier@fitwear-demo.eg",
  storePhone: "+20 100 000 0000",
  storeAddress: "14 Road 233, Maadi, Cairo, Egypt",
  currency: "EGP",
  defaultLanguage: "English",
  timeZone: "Africa/Cairo (UTC+2)",
  notifyOrders: true,
  notifyLowStock: true,
  notifyPromotions: false,
};

export const MOCK_REVENUE_SERIES = [
  { label: "Jul", revenueEgp: 42500, orders: 19 },
  { label: "Aug", revenueEgp: 51200, orders: 24 },
  { label: "Sep", revenueEgp: 48900, orders: 22 },
  { label: "Oct", revenueEgp: 63400, orders: 31 },
  { label: "Nov", revenueEgp: 78600, orders: 38 },
  { label: "Dec", revenueEgp: 94200, orders: 46 },
];

export const MOCK_CATEGORY_SALES = [
  { category: "Women", revenueEgp: 142000, share: 37 },
  { category: "Men", revenueEgp: 89500, share: 24 },
  { category: "Shoes", revenueEgp: 58200, share: 15 },
  { category: "Bags", revenueEgp: 49800, share: 13 },
  { category: "Kids", revenueEgp: 24600, share: 7 },
  { category: "Accessories", revenueEgp: 14700, share: 4 },
];

export const MOCK_RECENT_ACTIVITY = [
  {
    id: "act-1",
    time: "12 mins ago",
    title: "Order FW-2026-104821 marked as Shipped",
    detail: "Cairo fulfillment hub dispatch (sample event)",
  },
  {
    id: "act-2",
    time: "1 hour ago",
    title: "Low stock alert: Structured Atelier Leather Tote",
    detail: "3 units remaining across variants (sample alert)",
  },
  {
    id: "act-3",
    time: "3 hours ago",
    title: "Promo code FITWEAR10 redeemed",
    detail: "10% discount applied to sample order",
  },
  {
    id: "act-4",
    time: "Yesterday",
    title: "New customer profile registered",
    detail: "Mock customer record added in Cairo",
  },
];
