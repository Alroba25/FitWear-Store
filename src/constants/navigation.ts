export interface AnnouncementMessage {
  id: string;
  text: string;
  highlight?: string;
}

export interface NavSubcategory {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  subcategories?: NavSubcategory[];
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "instagram" | "facebook" | "tiktok" | "pinterest";
}

export const ANNOUNCEMENT_MESSAGES: AnnouncementMessage[] = [
  {
    id: "free-shipping",
    text: "Complimentary delivery across Egypt on orders over",
    highlight: "2,000 EGP",
  },
  {
    id: "new-season",
    text: "New Season Arrivals — Curated fashion for",
    highlight: "Women, Men & Kids",
  },
  {
    id: "easy-returns",
    text: "Shop with confidence — Easy",
    highlight: "14-day returns & exchanges",
  },
  {
    id: "accessories-edit",
    text: "Discover timeless Shoes, Bags & Accessories starting from",
    highlight: "650 EGP",
  },
];

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: "Men",
    href: "/categories/men",
    subcategories: [
      { label: "All Men", href: "/categories/men" },
      { label: "Clothing", href: "/categories/men?q=overshirt" },
      { label: "Shoes", href: "/categories/shoes" },
      { label: "Shop All", href: "/shop" },
    ],
  },
  {
    label: "Women",
    href: "/categories/women",
    subcategories: [
      { label: "All Women", href: "/categories/women" },
      { label: "Clothing", href: "/categories/women?q=trench" },
      { label: "Bags", href: "/categories/bags" },
      { label: "Shop All", href: "/shop" },
    ],
  },
  {
    label: "Kids",
    href: "/categories/kids",
    subcategories: [
      { label: "All Kids", href: "/categories/kids" },
      { label: "Knitwear", href: "/categories/kids?q=knit" },
      { label: "Shop All", href: "/shop" },
    ],
  },
  {
    label: "Shoes",
    href: "/categories/shoes",
    subcategories: [
      { label: "All Shoes", href: "/categories/shoes" },
      { label: "Loafers", href: "/categories/shoes?q=loafer" },
      { label: "Sneakers", href: "/categories/shoes?q=sneaker" },
    ],
  },
  {
    label: "Bags",
    href: "/categories/bags",
    subcategories: [
      { label: "All Bags", href: "/categories/bags" },
      { label: "Totes & Handbags", href: "/categories/bags?q=tote" },
    ],
  },
  {
    label: "Accessories",
    href: "/categories/accessories",
    subcategories: [
      { label: "All Accessories", href: "/categories/accessories" },
      { label: "Shop All", href: "/shop" },
    ],
  },
];

export const POPULAR_SEARCH_TERMS: string[] = [
  "Linen Shirts",
  "Leather Loafers",
  "Structured Tote",
  "Tailored Trousers",
  "Kids Knitwear",
  "Minimalist Sneakers",
];

export const FOOTER_SHOP_LINKS: FooterLink[] = [
  { label: "All Products", href: "/shop" },
  { label: "Men", href: "/categories/men" },
  { label: "Women", href: "/categories/women" },
  { label: "Kids", href: "/categories/kids" },
  { label: "Shoes", href: "/categories/shoes" },
  { label: "Bags", href: "/categories/bags" },
  { label: "Accessories", href: "/categories/accessories" },
];

export const FOOTER_CUSTOMER_SERVICE_LINKS: FooterLink[] = [
  { label: "Contact Us", href: "/contact" },
  { label: "Shipping & Delivery", href: "/shipping" },
  { label: "Returns & Exchanges", href: "/returns" },
  { label: "Size & Fit Guide", href: "/size-guide" },
  { label: "FAQs", href: "/faq" },
];

export const FOOTER_ACCOUNT_LINKS: FooterLink[] = [
  { label: "Account Dashboard", href: "/account" },
  { label: "My Orders", href: "/account/orders" },
  { label: "My Wishlist", href: "/account/wishlist" },
  { label: "Sign In", href: "/login" },
  { label: "Shopping Bag", href: "/cart" },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
  { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
  { label: "TikTok", href: "https://tiktok.com", icon: "tiktok" },
  { label: "Pinterest", href: "https://pinterest.com", icon: "pinterest" },
];
