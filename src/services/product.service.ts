import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendProduct,
  type AdaptedProduct,
} from "../lib/adapters/product.adapter";
import { apiClient } from "../lib/api-client";
import {
  isNotFoundError,
  type BackendApiResponse,
  type BackendPagination,
  type BackendProduct,
  type QueryParams,
} from "../types/api";
import type { SortOption } from "../types/catalog";

export type BackendProductSort =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc";

export interface PublicProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  /** MongoDB ObjectId of the category */
  category?: string;
  isFeatured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  sort?: SortOption;
  signal?: AbortSignal;
}

export interface PublicProductsResult {
  products: AdaptedProduct[];
  pagination: BackendPagination;
  count: number;
}

interface ProductsListData {
  products: BackendProduct[];
}

interface ProductDetailData {
  product: BackendProduct;
}

const slugToIdCache = new Map<string, string>();
const productDetailCache = new Map<
  string,
  { data: AdaptedProduct; expiresAt: number }
>();
const inFlightProductById = new Map<string, Promise<AdaptedProduct>>();
const productListCache = new Map<
  string,
  { data: PublicProductsResult; expiresAt: number }
>();
const inFlightProductList = new Map<string, Promise<PublicProductsResult>>();
const DETAIL_TTL_MS = 60_000;
const LIST_TTL_MS = 45_000;
const MAX_LIST_CACHE_ENTRIES = 50;

export function clearProductCache(): void {
  slugToIdCache.clear();
  productDetailCache.clear();
  inFlightProductById.clear();
  productListCache.clear();
  inFlightProductList.clear();
}

function buildListCacheKey(params: QueryParams): string {
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(entries);
}

export function rememberProductSlug(slug: string, id: string): void {
  const key = slug.trim().toLowerCase();
  if (key && id) {
    slugToIdCache.set(key, id);
  }
}

/**
 * Maps Frontend URL sort values (`price-asc`, `price-desc`) to verified
 * Backend `GET /products` sort values (`price_asc`, `price_desc`).
 */
export function mapFrontendSortToBackend(
  sort?: SortOption,
): BackendProductSort {
  switch (sort) {
    case "oldest":
      return "oldest";
    case "price-asc":
      return "price_asc";
    case "price-desc":
      return "price_desc";
    case "newest":
    default:
      return "newest";
  }
}

/**
 * Builds verified Backend query params for `GET /products`.
 */
export function buildPublicProductsQueryParams(
  query: Omit<PublicProductsQuery, "signal"> = {},
): QueryParams {
  const params: QueryParams = {};

  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category?.trim()) params.category = query.category.trim();
  if (query.isFeatured !== undefined) {
    params.isFeatured = query.isFeatured ? "true" : "false";
  }
  if (query.minPrice !== undefined) params.minPrice = query.minPrice;
  if (query.maxPrice !== undefined) params.maxPrice = query.maxPrice;
  if (query.size?.trim()) params.size = query.size.trim();
  if (query.color?.trim()) params.color = query.color.trim();
  if (query.sort) params.sort = mapFrontendSortToBackend(query.sort);

  return params;
}

/**
 * Fetches active public products via `GET /products`.
 */
export async function getPublicProducts(
  query: PublicProductsQuery = {},
): Promise<PublicProductsResult> {
  const { signal, ...rest } = query;
  const params = buildPublicProductsQueryParams(rest);
  const cacheKey = buildListCacheKey(params);

  const cached = productListCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  if (!signal) {
    const existing = inFlightProductList.get(cacheKey);
    if (existing) {
      return existing;
    }
  }

  const request = apiClient
    .get<BackendApiResponse<ProductsListData>>(API_ENDPOINTS.products.list, {
      params,
      signal,
    })
    .then((response) => {
      const rawProducts = response.data?.products ?? [];
      const products = rawProducts.map(adaptBackendProduct);
      const detailExpiresAt = Date.now() + LIST_TTL_MS;

      for (const product of products) {
        rememberProductSlug(product.slug, product.backendId);
        // Warm detail cache so clicking a product card opens immediately
        if (!productDetailCache.has(product.backendId)) {
          productDetailCache.set(product.backendId, {
            data: product,
            expiresAt: detailExpiresAt,
          });
        }
      }

      const pagination: BackendPagination = response.pagination ?? {
        total: products.length,
        page: rest.page ?? 1,
        limit: rest.limit ?? 12,
        totalPages: Math.max(1, Math.ceil(products.length / (rest.limit ?? 12))),
      };

      const result: PublicProductsResult = {
        products,
        pagination,
        count: response.count ?? products.length,
      };

      if (productListCache.size >= MAX_LIST_CACHE_ENTRIES) {
        const oldestKey = productListCache.keys().next().value;
        if (oldestKey !== undefined) {
          productListCache.delete(oldestKey);
        }
      }
      productListCache.set(cacheKey, {
        data: result,
        expiresAt: Date.now() + LIST_TTL_MS,
      });

      return result;
    })
    .finally(() => {
      if (!signal) {
        inFlightProductList.delete(cacheKey);
      }
    });

  if (!signal) {
    inFlightProductList.set(cacheKey, request);
  }

  return request;
}

/**
 * Fetches a single active public product by MongoDB ObjectId via `GET /products/:id`.
 */
export async function getPublicProductById(
  id: string,
  options?: { forceRefresh?: boolean; signal?: AbortSignal },
): Promise<AdaptedProduct> {
  const cached = productDetailCache.get(id);
  if (!options?.forceRefresh && cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  if (!options?.forceRefresh && !options?.signal) {
    const existingRequest = inFlightProductById.get(id);
    if (existingRequest) {
      return existingRequest;
    }
  }

  const request = apiClient
    .get<BackendApiResponse<ProductDetailData>>(API_ENDPOINTS.products.byId(id), {
      signal: options?.signal,
    })
    .then((response) => {
      if (!response.data?.product) {
        throw new Error("Backend did not return product data.");
      }

      const adapted = adaptBackendProduct(response.data.product);
      rememberProductSlug(adapted.slug, adapted.backendId);
      productDetailCache.set(adapted.backendId, {
        data: adapted,
        expiresAt: Date.now() + DETAIL_TTL_MS,
      });

      return adapted;
    })
    .finally(() => {
      inFlightProductById.delete(id);
    });

  if (!options?.signal) {
    inFlightProductById.set(id, request);
  }

  return request;
}

/**
 * Resolves a public product slug to its live Backend product without inventing
 * a slug-based endpoint:
 * 1. If the slug→ObjectId mapping is already cached, fetches `GET /products/:id`.
 * 2. Otherwise scans active pages via `GET /products?limit=100` to find the
 *    matching slug, caches all discovered slug→ID pairs, and loads `GET /products/:id`.
 * 3. Returns `null` if the slug does not exist or the product is inactive (`404`).
 */
export async function resolveProductBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<AdaptedProduct | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  const cachedId = slugToIdCache.get(normalizedSlug);
  if (cachedId) {
    try {
      return await getPublicProductById(cachedId, { signal });
    } catch (error) {
      if (isNotFoundError(error)) {
        slugToIdCache.delete(normalizedSlug);
        productDetailCache.delete(cachedId);
        return null;
      }
      throw error;
    }
  }

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const result = await getPublicProducts({ page, limit: 100, signal });
    totalPages = Math.max(1, result.pagination.totalPages);

    const matched = result.products.find(
      (item) => item.slug.trim().toLowerCase() === normalizedSlug,
    );

    if (matched) {
      try {
        return await getPublicProductById(matched.backendId, { signal });
      } catch (error) {
        if (isNotFoundError(error)) {
          return null;
        }
        throw error;
      }
    }

    page += 1;
  }

  return null;
}
