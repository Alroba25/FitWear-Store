import type { HomeProduct, ProductColorOption } from "@/constants/homepage";

export type CategorySlug =
  | "men"
  | "women"
  | "kids"
  | "shoes"
  | "bags"
  | "accessories";

export type SortOption = "newest" | "oldest" | "price-asc" | "price-desc";

export interface CatalogCategory {
  slug: CategorySlug;
  name: string;
  eyebrow: string;
  title: string;
  description: string;
  bannerImage: string;
  bannerAlt: string;
  availableSizes: string[];
}

export interface ProductGalleryImage {
  src: string;
  alt: string;
}

export interface CatalogProduct extends HomeProduct {
  slug: string;
  sku: string;
  description: string;
  categorySlugs: CategorySlug[];
  sizes: string[];
  unavailableSizes?: string[];
  inStock: boolean;
  stockCount: number;
  createdAt: string;
  colors: ProductColorOption[];
  gallery: ProductGalleryImage[];
  details?: string[];
  materialsAndCare?: string[];
}

export interface CatalogFilterState {
  query: string;
  sort: SortOption;
  categories: CategorySlug[];
  sizes: string[];
  colors: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  page: number;
}
