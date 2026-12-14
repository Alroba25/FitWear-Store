import type {
  CatalogCategory,
  CatalogProduct,
  CategorySlug,
  SortOption,
} from "@/types/catalog";

export const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];

export const PRICE_RANGE_PRESETS: {
  id: string;
  label: string;
  min?: number;
  max?: number;
}[] = [
  { id: "under-1500", label: "Under 1,500 EGP", max: 1500 },
  { id: "1500-2500", label: "1,500 – 2,500 EGP", min: 1500, max: 2500 },
  { id: "2500-3500", label: "2,500 – 3,500 EGP", min: 2500, max: 3500 },
  { id: "over-3500", label: "Over 3,500 EGP", min: 3500 },
];

export const CATALOG_CATEGORIES: Record<CategorySlug, CatalogCategory> = {
  men: {
    slug: "men",
    name: "Men",
    eyebrow: "Men's Collection",
    title: "Men's Tailoring & Essentials",
    description:
      "Structured overshirts, relaxed trousers, and handcrafted footwear designed for effortless modern dressing.",
    bannerImage: "/images/home/category-men.jpg",
    bannerAlt:
      "Men's tailored charcoal overshirt and sand trousers in a minimalist studio",
    availableSizes: ["S", "M", "L", "XL", "41", "42", "43", "44"],
  },
  women: {
    slug: "women",
    name: "Women",
    eyebrow: "Women's Collection",
    title: "Women's Modern Wardrobe",
    description:
      "Fluid linen trenches, draped silk-blend shirting, and architectural leather bags in calm neutral palettes.",
    bannerImage: "/images/home/category-women.jpg",
    bannerAlt:
      "Women's ivory belted trench coat and structured black leather handbag",
    availableSizes: ["XS", "S", "M", "L", "38", "39", "40", "One Size"],
  },
  kids: {
    slug: "kids",
    name: "Kids",
    eyebrow: "Kids' Collection",
    title: "Kids' Soft Everyday Knits",
    description:
      "Breathable organic cotton and soft merino essentials tailored for all-day comfort and playful movement.",
    bannerImage: "/images/home/category-kids.jpg",
    bannerAlt:
      "Kids' oatmeal knit sweater and warm beige trousers in a calm studio",
    availableSizes: ["4Y", "6Y", "8Y", "10Y"],
  },
  shoes: {
    slug: "shoes",
    name: "Shoes",
    eyebrow: "Footwear Edit",
    title: "Handcrafted Shoes & Sneakers",
    description:
      "Polished calfskin loafers and minimalist stone suede sneakers engineered for lasting elegance and daily comfort.",
    bannerImage: "/images/home/product-suede-sneaker.jpg",
    bannerAlt:
      "Minimalist stone-beige suede sneakers crafted for everyday elegance",
    availableSizes: ["38", "39", "40", "41", "42", "43", "44"],
  },
  bags: {
    slug: "bags",
    name: "Bags",
    eyebrow: "Leather Goods",
    title: "Structured Bags & Totes",
    description:
      "Supple leather totes and refined silhouettes finished with understated brushed gold hardware.",
    bannerImage: "/images/home/product-atelier-tote.jpg",
    bannerAlt:
      "Structured warm caramel-tan leather tote bag with brushed gold clasp",
    availableSizes: ["One Size"],
  },
  accessories: {
    slug: "accessories",
    name: "Accessories",
    eyebrow: "Finishing Touches",
    title: "Accessories & Accent Pieces",
    description:
      "Thoughtfully curated accents, tactile layers, and muted gold details that elevate every outfit.",
    bannerImage: "/images/home/featured-collection.jpg",
    bannerAlt:
      "Editorial lookbook styling featuring refined leather goods and delicate gold accents",
    availableSizes: ["One Size", "S/M", "M/L"],
  },
};

export const CATEGORY_LIST: CatalogCategory[] = Object.values(CATALOG_CATEGORIES);

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: "linen-trench",
    slug: "tailored-linen-trench-coat",
    sku: "FW-WMN-001",
    name: "Tailored Linen Trench Coat",
    description:
      "Double-breasted sand linen trench tailored with horn buttons, storm flap, and a fluid relaxed silhouette.",
    category: "Women · Clothing",
    categorySlugs: ["women"],
    priceEgp: 3850,
    compareAtPriceEgp: 4200,
    badge: "New",
    href: "/products/tailored-linen-trench-coat",
    image: "/images/home/product-linen-trench.jpg",
    imageAlt: "Tailored warm sand-beige double-breasted linen trench coat",
    gallery: [
      {
        src: "/images/home/product-linen-trench.jpg",
        alt: "Tailored warm sand-beige double-breasted linen trench coat — front studio view",
      },
      {
        src: "/images/home/category-women.jpg",
        alt: "Tailored trench coat editorial styling in warm natural light",
      },
      {
        src: "/images/home/hero-campaign.jpg",
        alt: "Tailored neutral outerwear campaign lookbook view",
      },
    ],
    colors: [
      { name: "Warm Sand", hex: "#D6C5B0" },
      { name: "Off-White", hex: "#F3EFE9" },
      { name: "Black", hex: "#111111" },
    ],
    sizes: ["XS", "S", "M", "L"],
    unavailableSizes: ["XS"],
    inStock: true,
    stockCount: 7,
    createdAt: "2026-12-10",
    details: [
      "Double-breasted front with tonal horn-effect buttons",
      "Relaxed tailored fit with removable waist tie",
      "Deep side welt pockets and back walking vent",
    ],
    materialsAndCare: [
      "Breathable linen-blend outer with smooth half-lined interior",
      "Dry clean recommended or gentle cold hand wash",
      "Steam on low heat to preserve natural drape",
    ],
  },
  {
    id: "wool-overshirt",
    slug: "structured-wool-overshirt",
    sku: "FW-MEN-002",
    name: "Structured Wool Overshirt",
    description:
      "Mid-weight brushed charcoal wool-blend overshirt with clean patch pockets for versatile seasonal layering.",
    category: "Men · Clothing",
    categorySlugs: ["men"],
    priceEgp: 2450,
    badge: "New",
    href: "/products/structured-wool-overshirt",
    image: "/images/home/product-wool-overshirt.jpg",
    imageAlt: "Structured charcoal wool-blend overshirt layered over white tee",
    gallery: [
      {
        src: "/images/home/product-wool-overshirt.jpg",
        alt: "Structured charcoal wool-blend overshirt — front studio view",
      },
      {
        src: "/images/home/category-men.jpg",
        alt: "Structured charcoal overshirt paired with pleated sand trousers",
      },
    ],
    colors: [
      { name: "Charcoal", hex: "#2A2A2A" },
      { name: "Warm Sand", hex: "#9E8F7D" },
      { name: "Black", hex: "#111111" },
    ],
    sizes: ["S", "M", "L", "XL"],
    unavailableSizes: ["XL"],
    inStock: true,
    stockCount: 5,
    createdAt: "2026-12-09",
    details: [
      "Structured point collar with tonal button placket",
      "Dual chest patch pockets with reinforced stitching",
      "Straight hem designed to wear open or buttoned",
    ],
    materialsAndCare: [
      "Brushed wool-blend twill weave",
      "Dry clean only to retain structured silhouette",
    ],
  },
  {
    id: "leather-loafer",
    slug: "handcrafted-calfskin-loafer",
    sku: "FW-SHO-003",
    name: "Handcrafted Calfskin Loafer",
    description:
      "Full-grain black calfskin penny loafer built on a cushioned leather footbed with a sleek almond toe.",
    category: "Men · Shoes",
    categorySlugs: ["shoes", "men"],
    priceEgp: 2950,
    badge: "New",
    href: "/products/handcrafted-calfskin-loafer",
    image: "/images/home/product-leather-loafer.jpg",
    imageAlt: "Pair of handcrafted black calfskin minimalist penny loafers",
    gallery: [
      {
        src: "/images/home/product-leather-loafer.jpg",
        alt: "Handcrafted black calfskin minimalist penny loafers — studio angle",
      },
      {
        src: "/images/home/category-men.jpg",
        alt: "Tailored menswear styling pairing with structured footwear",
      },
    ],
    colors: [
      { name: "Black", hex: "#111111" },
      { name: "Espresso", hex: "#4A3525" },
    ],
    sizes: ["41", "42", "43", "44"],
    unavailableSizes: ["44"],
    inStock: true,
    stockCount: 4,
    createdAt: "2026-12-08",
    details: [
      "Classic penny strap with tonal moc-stitching",
      "Cushioned leather-lined insole for all-day wear",
      "Low stacked heel with slip-resistant outsole",
    ],
    materialsAndCare: [
      "Full-grain calfskin leather upper and leather lining",
      "Wipe with a soft damp cloth and condition periodically",
    ],
  },
  {
    id: "atelier-tote",
    slug: "structured-atelier-leather-tote",
    sku: "FW-BAG-004",
    name: "Structured Atelier Leather Tote",
    description:
      "Architectural caramel-tan leather tote sized for daily essentials with internal suede lining and muted gold clasp.",
    category: "Bags",
    categorySlugs: ["bags", "women"],
    priceEgp: 3400,
    compareAtPriceEgp: 3800,
    badge: "Limited",
    href: "/products/structured-atelier-leather-tote",
    image: "/images/home/product-atelier-tote.jpg",
    imageAlt:
      "Structured warm caramel-tan leather tote bag with brushed gold clasp",
    gallery: [
      {
        src: "/images/home/product-atelier-tote.jpg",
        alt: "Structured warm caramel-tan leather tote bag — front studio view",
      },
      {
        src: "/images/home/featured-collection.jpg",
        alt: "Atelier leather goods editorial lookbook styling",
      },
    ],
    colors: [
      { name: "Caramel Tan", hex: "#A87449" },
      { name: "Black", hex: "#111111" },
      { name: "Warm Sand", hex: "#D8CFC2" },
    ],
    sizes: ["One Size"],
    inStock: true,
    stockCount: 3,
    createdAt: "2026-12-07",
    details: [
      "Accommodates a 14-inch laptop and daily essentials",
      "Brushed gold-tone magnetic closure and protective base studs",
      "Interior zippered pocket and twin slip compartments",
    ],
  },
  {
    id: "silk-blouse",
    slug: "draped-ivory-silk-blend-shirt",
    sku: "FW-WMN-005",
    name: "Draped Ivory Silk-Blend Shirt",
    description:
      "Luminous ivory silk-cotton shirt featuring concealed mother-of-pearl buttons and softly gathered cuffs.",
    category: "Women · Clothing",
    categorySlugs: ["women"],
    priceEgp: 1950,
    badge: "Bestseller",
    href: "/products/draped-ivory-silk-blend-shirt",
    image: "/images/home/product-silk-blouse.jpg",
    imageAlt: "Draped ivory silk-blend button-down shirt with relaxed cuffs",
    gallery: [
      {
        src: "/images/home/product-silk-blouse.jpg",
        alt: "Draped ivory silk-blend button-down shirt — studio view",
      },
      {
        src: "/images/home/hero-campaign.jpg",
        alt: "Ivory neutral wardrobe editorial styling",
      },
    ],
    colors: [
      { name: "Off-White", hex: "#FAF7F2" },
      { name: "Warm Sand", hex: "#DFCBB0" },
      { name: "Black", hex: "#111111" },
    ],
    sizes: ["XS", "S", "M", "L"],
    inStock: true,
    stockCount: 9,
    createdAt: "2026-11-28",
    details: [
      "Concealed front placket for a clean minimalist finish",
      "Softly dropped shoulders and wide buttoned cuffs",
      "Curved hem suited for tucked or untucked styling",
    ],
    materialsAndCare: [
      "Silk-cotton blend with subtle matte sheen",
      "Cold gentle hand wash inside out; line dry in shade",
    ],
  },
  {
    id: "suede-sneaker",
    slug: "minimalist-stone-suede-sneaker",
    sku: "FW-SHO-006",
    name: "Minimalist Stone Suede Sneaker",
    description:
      "Italian-inspired low-top suede sneakers in warm stone paired with tonal laces and lightweight cupsoles.",
    category: "Shoes",
    categorySlugs: ["shoes", "men", "women"],
    priceEgp: 2600,
    compareAtPriceEgp: 2950,
    badge: "Bestseller",
    href: "/products/minimalist-stone-suede-sneaker",
    image: "/images/home/product-suede-sneaker.jpg",
    imageAlt:
      "Minimalist warm stone-beige suede low-top sneakers with cream soles",
    gallery: [
      {
        src: "/images/home/product-suede-sneaker.jpg",
        alt: "Minimalist warm stone-beige suede low-top sneakers — studio view",
      },
      {
        src: "/images/home/promo-banner.jpg",
        alt: "Neutral contemporary tailoring styled with minimalist footwear",
      },
    ],
    colors: [
      { name: "Warm Sand", hex: "#CFC5B7" },
      { name: "Off-White", hex: "#F5F3EF" },
      { name: "Charcoal", hex: "#2E2E2E" },
    ],
    sizes: ["38", "39", "40", "41", "42", "43"],
    unavailableSizes: ["38"],
    inStock: true,
    stockCount: 6,
    createdAt: "2026-11-24",
    details: [
      "Low-profile stitched cream rubber cupsole",
      "Padded collar and removable ergonomic footbed",
      "Tonal flat cotton laces",
    ],
  },
  {
    id: "kids-knit-set",
    slug: "organic-cotton-ribbed-knit-set",
    sku: "FW-KID-007",
    name: "Organic Cotton Ribbed Knit Set",
    description:
      "Two-piece oatmeal ribbed knit sweater and relaxed trousers crafted from GOTS-certified organic cotton.",
    category: "Kids · Clothing",
    categorySlugs: ["kids"],
    priceEgp: 1350,
    badge: "Popular",
    href: "/products/organic-cotton-ribbed-knit-set",
    image: "/images/home/product-kids-knit-set.jpg",
    imageAlt:
      "Children's organic cotton oatmeal ribbed knit sweater and trousers set",
    gallery: [
      {
        src: "/images/home/product-kids-knit-set.jpg",
        alt: "Children's organic cotton oatmeal ribbed knit set — flat-lay view",
      },
      {
        src: "/images/home/category-kids.jpg",
        alt: "Kids' oatmeal knitwear worn in studio",
      },
    ],
    colors: [
      { name: "Off-White", hex: "#E5DDD1" },
      { name: "Warm Sand", hex: "#D6C5B0" },
    ],
    sizes: ["4Y", "6Y", "8Y", "10Y"],
    inStock: true,
    stockCount: 10,
    createdAt: "2026-11-20",
    details: [
      "Includes matching crew-neck sweater and elastic-waist trousers",
      "Gentle non-irritating seams for active everyday comfort",
    ],
    materialsAndCare: [
      "100% GOTS-certified organic combed cotton",
      "Machine wash cold on delicate cycle; dry flat",
    ],
  },
  {
    id: "editorial-linen-overcoat",
    slug: "double-breasted-off-white-overcoat",
    sku: "FW-WMN-008",
    name: "Double-Breasted Off-White Overcoat",
    description:
      "Full-length tailored off-white linen-wool overcoat designed for crisp architectural drape and timeless layering.",
    category: "Women · Clothing",
    categorySlugs: ["women"],
    priceEgp: 4200,
    badge: "Limited",
    href: "/products/double-breasted-off-white-overcoat",
    image: "/images/home/hero-campaign.jpg",
    imageAlt:
      "Full-length tailored off-white linen overcoat styled over black knitwear",
    gallery: [
      {
        src: "/images/home/hero-campaign.jpg",
        alt: "Full-length tailored off-white linen overcoat — campaign view",
      },
      {
        src: "/images/home/product-linen-trench.jpg",
        alt: "Tailored outerwear detailing view",
      },
    ],
    colors: [
      { name: "Off-White", hex: "#FAF9F6" },
      { name: "Charcoal", hex: "#222222" },
    ],
    sizes: ["XS", "S", "M", "L"],
    inStock: true,
    stockCount: 4,
    createdAt: "2026-11-15",
    details: [
      "Structured notched lapels with architectural shoulder line",
      "Full-length silhouette crafted for effortless layering",
    ],
  },
  {
    id: "men-tailored-ensemble",
    slug: "pleated-sand-trouser-overshirt-edit",
    sku: "FW-MEN-009",
    name: "Pleated Sand Trouser & Shirt Edit",
    description:
      "Relaxed double-pleated sand cotton trousers tailored with a clean taper for refined daytime wear.",
    category: "Men · Clothing",
    categorySlugs: ["men"],
    priceEgp: 2850,
    href: "/products/pleated-sand-trouser-overshirt-edit",
    image: "/images/home/category-men.jpg",
    imageAlt:
      "Men's tailored charcoal overshirt paired with pleated sand trousers",
    gallery: [
      {
        src: "/images/home/category-men.jpg",
        alt: "Men's tailored charcoal overshirt and pleated sand trousers",
      },
      {
        src: "/images/home/product-wool-overshirt.jpg",
        alt: "Charcoal overshirt close studio view",
      },
    ],
    colors: [
      { name: "Warm Sand", hex: "#D6C5B0" },
      { name: "Charcoal", hex: "#2A2A2A" },
    ],
    sizes: ["S", "M", "L", "XL"],
    inStock: false,
    stockCount: 0,
    createdAt: "2026-11-10",
    details: [
      "Double front pleats with tailored mid-rise waist",
      "Side slash pockets and buttoned welt back pockets",
    ],
  },
  {
    id: "belted-trench-clutch",
    slug: "belted-ivory-trench-leather-clutch",
    sku: "FW-BAG-010",
    name: "Ivory Belted Trench & Leather Bag",
    description:
      "Minimalist structured black leather shoulder bag paired with fluid ivory tailoring for polished transitions.",
    category: "Bags · Women",
    categorySlugs: ["bags", "women"],
    priceEgp: 3650,
    href: "/products/belted-ivory-trench-leather-clutch",
    image: "/images/home/category-women.jpg",
    imageAlt: "Fluid ivory belted trench coat with structured black leather handbag",
    gallery: [
      {
        src: "/images/home/category-women.jpg",
        alt: "Structured black leather handbag styled with ivory trench",
      },
      {
        src: "/images/home/product-atelier-tote.jpg",
        alt: "Structured FitWear leather bag studio detail",
      },
    ],
    colors: [
      { name: "Black", hex: "#111111" },
      { name: "Off-White", hex: "#FAF9F6" },
    ],
    sizes: ["One Size", "S", "M"],
    inStock: true,
    stockCount: 5,
    createdAt: "2026-11-05",
    details: [
      "Clean geometric silhouette with top handle carry",
      "Reinforced base for lasting structure",
    ],
  },
  {
    id: "kids-oatmeal-sweater",
    slug: "oatmeal-merino-kids-sweater",
    sku: "FW-KID-011",
    name: "Oatmeal Soft Knit Kids Sweater",
    description:
      "Ultra-soft breathable crew-neck sweater with gentle ribbed cuffs, made for sensitive skin and everyday play.",
    category: "Kids · Clothing",
    categorySlugs: ["kids"],
    priceEgp: 1150,
    compareAtPriceEgp: 1350,
    href: "/products/oatmeal-merino-kids-sweater",
    image: "/images/home/category-kids.jpg",
    imageAlt: "Kids' oatmeal knit sweater styled with warm beige tailored trousers",
    gallery: [
      {
        src: "/images/home/category-kids.jpg",
        alt: "Kids' oatmeal knit sweater — editorial studio view",
      },
      {
        src: "/images/home/product-kids-knit-set.jpg",
        alt: "Kids' oatmeal ribbed knit texture detail",
      },
    ],
    colors: [
      { name: "Off-White", hex: "#EAE3D7" },
      { name: "Warm Sand", hex: "#C8B8A2" },
    ],
    sizes: ["4Y", "6Y", "8Y", "10Y"],
    unavailableSizes: ["10Y"],
    inStock: true,
    stockCount: 8,
    createdAt: "2026-10-28",
    details: [
      "Relaxed crew neckline for easy dressing",
      "Soft ribbed trim at collar, cuffs, and hem",
    ],
  },
  {
    id: "atelier-gold-accent-set",
    slug: "atelier-gold-accent-leather-edit",
    sku: "FW-ACC-012",
    name: "Atelier Gold-Accent Leather & Scarf Edit",
    description:
      "Curated finishing accessories combining brushed gold-tone detailing with supple black leather craftsmanship.",
    category: "Accessories",
    categorySlugs: ["accessories", "bags"],
    priceEgp: 1650,
    compareAtPriceEgp: 1950,
    badge: "Limited",
    href: "/products/atelier-gold-accent-leather-edit",
    image: "/images/home/featured-collection.jpg",
    imageAlt:
      "Structured black leather bag with muted gold accents and warm beige cashmere knitwear",
    gallery: [
      {
        src: "/images/home/featured-collection.jpg",
        alt: "Atelier gold-accent leather and cashmere lookbook view",
      },
      {
        src: "/images/home/product-atelier-tote.jpg",
        alt: "Brushed gold hardware detailing on FitWear leather",
      },
    ],
    colors: [
      { name: "Black", hex: "#111111" },
      { name: "Caramel Tan", hex: "#A87449" },
      { name: "Warm Sand", hex: "#D6C5B0" },
    ],
    sizes: ["One Size", "S/M", "M/L"],
    inStock: true,
    stockCount: 6,
    createdAt: "2026-10-20",
    details: [
      "Brushed muted-gold metallic hardware finish",
      "Presented in a FitWear dust pouch",
    ],
  },
];

export const CATALOG_PRODUCT_BY_ID: ReadonlyMap<string, CatalogProduct> =
  new Map(CATALOG_PRODUCTS.map((product) => [product.id, product]));

export const CATALOG_PRODUCT_BY_SLUG: ReadonlyMap<string, CatalogProduct> =
  new Map(CATALOG_PRODUCTS.map((product) => [product.slug, product]));

export const CATALOG_PRODUCT_BY_HREF: ReadonlyMap<string, CatalogProduct> =
  new Map(CATALOG_PRODUCTS.map((product) => [`/products/${product.slug}`, product]));

export function getCatalogProductById(id: string): CatalogProduct | undefined {
  return CATALOG_PRODUCT_BY_ID.get(id);
}

export function getCatalogProductByHref(
  href: string,
): CatalogProduct | undefined {
  return CATALOG_PRODUCT_BY_HREF.get(href);
}

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  return CATALOG_PRODUCT_BY_SLUG.get(slug);
}

export function getRelatedProducts(
  product: CatalogProduct,
  limit = 6,
): CatalogProduct[] {
  const sameCategory = CATALOG_PRODUCTS.filter(
    (candidate) =>
      candidate.id !== product.id &&
      candidate.categorySlugs.some((slug) =>
        product.categorySlugs.includes(slug),
      ),
  );

  if (sameCategory.length >= 4) {
    return sameCategory.slice(0, limit);
  }

  const extras = CATALOG_PRODUCTS.filter(
    (candidate) =>
      candidate.id !== product.id &&
      !sameCategory.some((existing) => existing.id === candidate.id),
  );

  return [...sameCategory, ...extras].slice(0, limit);
}
