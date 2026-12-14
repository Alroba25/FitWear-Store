import type { ProductColorOption } from "@/constants/homepage";
import type {
  AdminDiscountType,
  AdminProduct,
  AdminProductStatus,
  AdminProductVariant,
} from "@/features/admin/types/admin";
import type {
  CatalogProduct,
  CategorySlug,
  ProductGalleryImage,
} from "@/types/catalog";
import type {
  BackendProduct,
  BackendProductDiscount,
  BackendProductImage,
  BackendProductVariant,
} from "@/types/backend-dto";

const KNOWN_CATEGORY_SLUGS = new Set<CategorySlug>([
  "men",
  "women",
  "kids",
  "shoes",
  "bags",
  "accessories",
]);

const DEFAULT_COLOR_HEX = "#222222";
const CLOUDINARY_HOST = "res.cloudinary.com";

export interface AdaptedProductImage extends ProductGalleryImage {
  id: string;
  publicId: string | null;
}

export interface AdaptedProductVariant {
  id: string;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  stock: number;
  inStock: boolean;
  originalPriceEgp: number;
  discountAmountEgp: number;
  finalPriceEgp: number;
  discountPercentage: number;
}

/**
 * Frontend product model adapted from Backend `Product` DTO.
 *
 * Display-price strategy (Backend stores price & stock strictly per variant):
 * 1. Prefer in-stock variants; fall back to all variants if every variant is out of stock.
 * 2. Pick the variant with the lowest `finalPriceEgp` as the representative display variant.
 * 3. `priceEgp` = representative variant's `finalPriceEgp`; `compareAtPriceEgp` = `originalPriceEgp`
 *    when a discount is actively reducing that variant's price.
 * 4. Full variant-level pricing, stock, SKU, and IDs are preserved in `variants[]`, along with
 *    `minPriceEgp`, `maxPriceEgp`, and `hasVariablePricing`.
 */
export interface AdaptedProduct extends CatalogProduct {
  backendId: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  variants: AdaptedProductVariant[];
  minPriceEgp: number;
  maxPriceEgp: number;
  hasVariablePricing: boolean;
  discountApplied: boolean;
  discount: BackendProductDiscount | null;
  isFeatured: boolean;
  isActive: boolean;
  cloudinaryImages: AdaptedProductImage[];
  updatedAt: string;
}

export function isCloudinaryUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === CLOUDINARY_HOST;
  } catch {
    return false;
  }
}

export function normalizeProductImage(
  image: BackendProductImage,
  fallbackAlt: string,
): AdaptedProductImage {
  return {
    id: image._id,
    src: image.url,
    alt: image.alt?.trim() || fallbackAlt,
    publicId: image.publicId ?? null,
  };
}

export function adaptBackendProductVariant(
  dto: BackendProductVariant,
): AdaptedProductVariant {
  const originalPriceEgp = dto.originalPrice ?? dto.price;
  const finalPriceEgp = dto.finalPrice ?? dto.price;
  const discountAmountEgp =
    dto.discountAmount ?? Math.max(0, originalPriceEgp - finalPriceEgp);
  const discountPercentage =
    dto.discountPercentage ??
    (originalPriceEgp > 0 && discountAmountEgp > 0
      ? Math.round((discountAmountEgp / originalPriceEgp) * 10000) / 100
      : 0);

  return {
    id: dto._id,
    size: dto.size,
    color: dto.color,
    colorHex: dto.colorCode?.trim() || DEFAULT_COLOR_HEX,
    sku: dto.sku,
    stock: dto.stock,
    inStock: dto.stock > 0,
    originalPriceEgp,
    discountAmountEgp,
    finalPriceEgp,
    discountPercentage,
  };
}

function selectRepresentativeVariant(
  variants: readonly AdaptedProductVariant[],
): AdaptedProductVariant | undefined {
  if (variants.length === 0) return undefined;

  const inStockVariants = variants.filter((variant) => variant.inStock);
  const pool = inStockVariants.length > 0 ? inStockVariants : variants;

  return pool.reduce((lowest, current) =>
    current.finalPriceEgp < lowest.finalPriceEgp ? current : lowest,
  );
}

function toCategorySlug(rawSlug: string): CategorySlug | null {
  const normalized = rawSlug.trim().toLowerCase() as CategorySlug;
  return KNOWN_CATEGORY_SLUGS.has(normalized) ? normalized : null;
}

/**
 * Translates a Backend `Product` DTO into `AdaptedProduct` (extends `CatalogProduct`)
 * without losing variant-level prices, stock, SKUs, or Cloudinary metadata.
 */
export function adaptBackendProduct(dto: BackendProduct): AdaptedProduct {
  const variants = (dto.variants ?? []).map(adaptBackendProductVariant);
  const representative = selectRepresentativeVariant(variants);

  const finalPrices = variants.map((v) => v.finalPriceEgp);
  const minPriceEgp = finalPrices.length > 0 ? Math.min(...finalPrices) : 0;
  const maxPriceEgp = finalPrices.length > 0 ? Math.max(...finalPrices) : 0;

  const priceEgp = representative?.finalPriceEgp ?? 0;
  const compareAtPriceEgp =
    representative &&
    representative.discountAmountEgp > 0 &&
    representative.originalPriceEgp > representative.finalPriceEgp
      ? representative.originalPriceEgp
      : undefined;

  const totalStock = variants.reduce((sum, variant) => sum + variant.stock, 0);

  // Deduplicate sizes preserving order, and track sizes with zero total stock
  const sizes: string[] = [];
  const stockBySize = new Map<string, number>();
  for (const variant of variants) {
    if (!stockBySize.has(variant.size)) {
      sizes.push(variant.size);
      stockBySize.set(variant.size, 0);
    }
    stockBySize.set(
      variant.size,
      (stockBySize.get(variant.size) ?? 0) + variant.stock,
    );
  }
  const unavailableSizes = sizes.filter((s) => (stockBySize.get(s) ?? 0) <= 0);

  // Deduplicate colors preserving order
  const seenColors = new Set<string>();
  const colors: ProductColorOption[] = [];
  for (const variant of variants) {
    const colorKey = variant.color.trim().toLowerCase();
    if (!seenColors.has(colorKey)) {
      seenColors.add(colorKey);
      colors.push({
        name: variant.color,
        hex: variant.colorHex,
      });
    }
  }

  const cloudinaryImages = (dto.images ?? []).map((img) =>
    normalizeProductImage(img, dto.name),
  );
  const primaryImage = cloudinaryImages[0];

  const categoryRef =
    dto.category && typeof dto.category === "object" ? dto.category : null;
  const categoryId = categoryRef ? categoryRef._id : String(dto.category ?? "");
  const categorySlug = categoryRef?.slug ?? "";
  const categoryName = categoryRef?.name ?? "";
  const matchedKnownSlug = toCategorySlug(categorySlug);

  const discountApplied =
    dto.discountApplied ?? variants.some((v) => v.discountAmountEgp > 0);

  const badge = discountApplied
    ? "Sale"
    : dto.isFeatured
      ? "Featured"
      : undefined;

  return {
    id: dto._id,
    backendId: dto._id,
    slug: dto.slug,
    sku: representative?.sku ?? variants[0]?.sku ?? "",
    name: dto.name,
    description: dto.description,
    category: categoryName || categorySlug || "Collection",
    categoryId,
    categorySlug,
    categoryName,
    categorySlugs: matchedKnownSlug ? [matchedKnownSlug] : [],
    priceEgp,
    compareAtPriceEgp,
    minPriceEgp,
    maxPriceEgp,
    hasVariablePricing: minPriceEgp !== maxPriceEgp,
    badge,
    href: `/products/${dto.slug}`,
    image: primaryImage?.src ?? "",
    imageAlt: primaryImage?.alt ?? dto.name,
    gallery: cloudinaryImages.map(({ src, alt }) => ({ src, alt })),
    cloudinaryImages,
    colors,
    sizes,
    unavailableSizes: unavailableSizes.length > 0 ? unavailableSizes : undefined,
    inStock: totalStock > 0,
    stockCount: totalStock,
    variants,
    discountApplied,
    discount: dto.discount ?? null,
    isFeatured: dto.isFeatured,
    isActive: dto.isActive,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

/**
 * Translates a Backend `Product` DTO into the existing Admin product model.
 */
export function adaptBackendProductToAdmin(dto: BackendProduct): AdminProduct {
  const adapted = adaptBackendProduct(dto);
  const adminVariants: AdminProductVariant[] = adapted.variants.map((v) => ({
    id: v.id,
    size: v.size,
    color: v.color,
    colorHex: v.colorHex,
    sku: v.sku,
    priceEgp: v.originalPriceEgp,
    stock: v.stock,
  }));

  const status: AdminProductStatus = !dto.isActive
    ? "draft"
    : adapted.stockCount === 0
      ? "out_of_stock"
      : "active";

  const discountType: AdminDiscountType = dto.discount?.type ?? "none";

  return {
    id: dto._id,
    name: dto.name,
    slug: dto.slug,
    sku: adapted.sku,
    description: dto.description,
    categorySlug: adapted.categorySlugs[0] ?? "women",
    images: adapted.cloudinaryImages.map((img) => img.src),
    basePriceEgp: adapted.variants[0]?.originalPriceEgp ?? adapted.minPriceEgp,
    discountType,
    discountValue: dto.discount?.value ?? 0,
    discountStartDate: dto.discount?.startDate ?? "",
    discountEndDate: dto.discount?.endDate ?? "",
    variants: adminVariants,
    status,
    createdAt: dto.createdAt,
  };
}
