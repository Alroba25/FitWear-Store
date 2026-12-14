export interface HeroContent {
  eyebrow: string;
  headline: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: {
    src: string;
    alt: string;
    caption: string;
  };
  highlights: { label: string; value: string }[];
}

export interface HomeCategory {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  imageAlt: string;
}

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface HomeProduct {
  id: string;
  name: string;
  category: string;
  priceEgp: number;
  compareAtPriceEgp?: number;
  badge?: string;
  href: string;
  image: string;
  imageAlt: string;
  colors: ProductColorOption[];
}

export interface PromoBannerContent {
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
}

export interface FeaturedCollectionContent {
  eyebrow: string;
  title: string;
  description: string;
  details: string[];
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  seasonTag: string;
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
  icon: "quality" | "secure" | "returns" | "delivery";
}

import { formatEgp } from "@/lib/format";

export { formatEgp };

export const HERO_CONTENT: HeroContent = {
  eyebrow: "New Season · 2026 Edit",
  headline: "Tailored Calm for Modern Living",
  description:
    "Refined silhouettes crafted in breathable linen, structured wool, and supple leather — designed for Women, Men, and Kids across every occasion.",
  primaryCta: {
    label: "Shop Now",
    href: "/categories/women",
  },
  secondaryCta: {
    label: "Explore Collections",
    href: "#featured-collection",
  },
  image: {
    src: "/images/home/hero-campaign.jpg",
    alt: "Model wearing a tailored off-white FitWear linen coat and warm-beige trousers in a sunlit architectural studio",
    caption: "The Modern Tailoring Edit · Starting from 1,350 EGP",
  },
  highlights: [
    { label: "Departments", value: "Women · Men · Kids" },
    { label: "Categories", value: "Clothing · Shoes · Bags" },
    { label: "Complimentary Delivery", value: "Over 2,000 EGP" },
  ],
};

export const HOME_CATEGORIES: HomeCategory[] = [
  {
    id: "men",
    title: "Men",
    subtitle: "Structured tailoring & everyday layers",
    href: "/categories/men",
    image: "/images/home/category-men.jpg",
    imageAlt: "Men's charcoal overshirt and sand trousers in a minimalist studio",
  },
  {
    id: "women",
    title: "Women",
    subtitle: "Fluid silhouettes & timeless coats",
    href: "/categories/women",
    image: "/images/home/category-women.jpg",
    imageAlt: "Women's ivory belted trench coat and black leather bag",
  },
  {
    id: "kids",
    title: "Kids",
    subtitle: "Soft organic knits & playful comfort",
    href: "/categories/kids",
    image: "/images/home/category-kids.jpg",
    imageAlt: "Kids' oatmeal organic cotton knit sweater and warm beige trousers",
  },
  {
    id: "shoes",
    title: "Shoes",
    subtitle: "Handcrafted leather loafers & sneakers",
    href: "/categories/shoes",
    image: "/images/home/product-suede-sneaker.jpg",
    imageAlt: "Minimalist stone-beige suede sneakers crafted for everyday elegance",
  },
  {
    id: "bags",
    title: "Bags",
    subtitle: "Architectural totes & crossbody bags",
    href: "/categories/bags",
    image: "/images/home/product-atelier-tote.jpg",
    imageAlt: "Structured caramel leather tote bag with brushed gold clasp",
  },
  {
    id: "accessories",
    title: "Accessories",
    subtitle: "Eyewear, belts & refined finishing touches",
    href: "/categories/accessories",
    image: "/images/home/featured-collection.jpg",
    imageAlt: "Refined leather goods and delicate gold jewelry styling",
  },
];

export const NEW_ARRIVALS: HomeProduct[] = [
  {
    id: "linen-trench",
    name: "Tailored Linen Trench Coat",
    category: "Women · Clothing",
    priceEgp: 3850,
    badge: "New",
    href: "/products/tailored-linen-trench-coat",
    image: "/images/home/product-linen-trench.jpg",
    imageAlt: "Tailored warm sand-beige double-breasted linen trench coat",
    colors: [
      { name: "Warm Sand", hex: "#D6C5B0" },
      { name: "Off-White", hex: "#F3EFE9" },
      { name: "Obsidian Black", hex: "#111111" },
    ],
  },
  {
    id: "wool-overshirt",
    name: "Structured Wool Overshirt",
    category: "Men · Clothing",
    priceEgp: 2450,
    badge: "New",
    href: "/products/structured-wool-overshirt",
    image: "/images/home/product-wool-overshirt.jpg",
    imageAlt: "Structured charcoal wool-blend overshirt layered over white tee",
    colors: [
      { name: "Charcoal", hex: "#2A2A2A" },
      { name: "Warm Taupe", hex: "#9E8F7D" },
      { name: "Deep Navy", hex: "#1F2937" },
    ],
  },
  {
    id: "leather-loafer",
    name: "Handcrafted Calfskin Loafer",
    category: "Men · Shoes",
    priceEgp: 2950,
    badge: "New",
    href: "/products/handcrafted-calfskin-loafer",
    image: "/images/home/product-leather-loafer.jpg",
    imageAlt: "Pair of handcrafted black calfskin minimalist penny loafers",
    colors: [
      { name: "Black", hex: "#111111" },
      { name: "Espresso", hex: "#4A3525" },
    ],
  },
  {
    id: "atelier-tote",
    name: "Structured Atelier Leather Tote",
    category: "Bags",
    priceEgp: 3400,
    badge: "Limited",
    href: "/products/structured-atelier-leather-tote",
    image: "/images/home/product-atelier-tote.jpg",
    imageAlt: "Structured warm caramel-tan leather tote bag with brushed gold clasp",
    colors: [
      { name: "Caramel Tan", hex: "#A87449" },
      { name: "Black", hex: "#111111" },
      { name: "Stone Beige", hex: "#D8CFC2" },
    ],
  },
];

export const BEST_SELLERS: HomeProduct[] = [
  {
    id: "silk-blouse",
    name: "Draped Ivory Silk-Blend Shirt",
    category: "Women · Clothing",
    priceEgp: 1950,
    badge: "Bestseller",
    href: "/products/draped-ivory-silk-blend-shirt",
    image: "/images/home/product-silk-blouse.jpg",
    imageAlt: "Draped ivory silk-blend button-down shirt with relaxed cuffs",
    colors: [
      { name: "Ivory", hex: "#FAF7F2" },
      { name: "Champagne", hex: "#DFCBB0" },
      { name: "Black", hex: "#111111" },
    ],
  },
  {
    id: "suede-sneaker",
    name: "Minimalist Stone Suede Sneaker",
    category: "Shoes",
    priceEgp: 2600,
    badge: "Bestseller",
    href: "/products/minimalist-stone-suede-sneaker",
    image: "/images/home/product-suede-sneaker.jpg",
    imageAlt: "Minimalist warm stone-beige suede low-top sneakers with cream soles",
    colors: [
      { name: "Stone", hex: "#CFC5B7" },
      { name: "Chalk White", hex: "#F5F3EF" },
      { name: "Charcoal", hex: "#2E2E2E" },
    ],
  },
  {
    id: "kids-knit-set",
    name: "Organic Cotton Ribbed Knit Set",
    category: "Kids · Clothing",
    priceEgp: 1350,
    badge: "Popular",
    href: "/products/organic-cotton-ribbed-knit-set",
    image: "/images/home/product-kids-knit-set.jpg",
    imageAlt: "Children's organic cotton oatmeal ribbed knit sweater and trousers set",
    colors: [
      { name: "Oatmeal", hex: "#E5DDD1" },
      { name: "Soft Sage", hex: "#B9C2B3" },
    ],
  },
  {
    id: "linen-trench-bestseller",
    name: "Tailored Linen Trench Coat",
    category: "Women · Clothing",
    priceEgp: 3850,
    compareAtPriceEgp: 4200,
    badge: "Bestseller",
    href: "/products/tailored-linen-trench-coat",
    image: "/images/home/product-linen-trench.jpg",
    imageAlt: "Tailored warm sand-beige double-breasted linen trench coat",
    colors: [
      { name: "Warm Sand", hex: "#D6C5B0" },
      { name: "Obsidian Black", hex: "#111111" },
    ],
  },
  {
    id: "atelier-tote-bestseller",
    name: "Structured Atelier Leather Tote",
    category: "Bags",
    priceEgp: 3400,
    badge: "Top Rated",
    href: "/products/structured-atelier-leather-tote",
    image: "/images/home/product-atelier-tote.jpg",
    imageAlt: "Structured warm caramel-tan leather tote bag with brushed gold clasp",
    colors: [
      { name: "Caramel Tan", hex: "#A87449" },
      { name: "Black", hex: "#111111" },
    ],
  },
  {
    id: "leather-loafer-bestseller",
    name: "Handcrafted Calfskin Loafer",
    category: "Men · Shoes",
    priceEgp: 2950,
    badge: "Top Rated",
    href: "/products/handcrafted-calfskin-loafer",
    image: "/images/home/product-leather-loafer.jpg",
    imageAlt: "Pair of handcrafted black calfskin minimalist penny loafers",
    colors: [
      { name: "Black", hex: "#111111" },
      { name: "Espresso", hex: "#4A3525" },
    ],
  },
];

export const PROMO_BANNER_CONTENT: PromoBannerContent = {
  eyebrow: "Seasonal Edit · Limited Offer",
  headline: "Elevated Essentials, Built to Endure",
  description:
    "Discover coordinated tailoring, supple footwear, and structured leather bags — enjoy complimentary shipping across Egypt on orders above 2,000 EGP.",
  ctaLabel: "Shop Collection",
  ctaHref: "/shop",
  image: "/images/home/promo-banner.jpg",
  imageAlt: "Two models in coordinated neutral FitWear tailoring inside a sunlit sandstone architectural gallery",
};

export const FEATURED_COLLECTION: FeaturedCollectionContent = {
  eyebrow: "Featured Capsule",
  title: "The Atelier Neutrals Collection",
  description:
    "A study in tactile restraint. Soft cashmere blends, sculpted leather goods, and whisper-quiet gold detailing designed to layer effortlessly from morning appointments to evening dinners.",
  details: [
    "Breathable natural fibers & responsible craftsmanship",
    "Harmonized off-white, warm beige, and charcoal tones",
    "Curated pieces across Women, Men, Shoes & Bags",
  ],
  ctaLabel: "Explore Collection",
  ctaHref: "/categories/bags",
  image: "/images/home/featured-collection.jpg",
  imageAlt: "Editorial lookbook portrait showcasing The Atelier Neutrals layered warm beige cashmere knitwear and black leather bag",
  seasonTag: "Capsule 04 · 2026",
};

export const WHY_FITWEAR_ITEMS: BenefitItem[] = [
  {
    id: "quality",
    title: "Quality Products",
    description:
      "Selected natural fabrics, precise stitching, and durable finishes inspected before every dispatch.",
    icon: "quality",
  },
  {
    id: "secure",
    title: "Secure Shopping",
    description:
      "Encrypted checkout and protected account sessions designed for complete peace of mind.",
    icon: "secure",
  },
  {
    id: "returns",
    title: "Easy Returns",
    description:
      "Hassle-free 14-day returns and size exchanges so every piece fits exactly as intended.",
    icon: "returns",
  },
  {
    id: "delivery",
    title: "Reliable Delivery",
    description:
      "Tracked nationwide delivery across Egypt, complimentary on orders over 2,000 EGP.",
    icon: "delivery",
  },
];
