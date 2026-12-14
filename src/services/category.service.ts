import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendCategories,
  adaptBackendCategory,
  type AdaptedCategory,
} from "../lib/adapters/category.adapter";
import { apiClient } from "../lib/api-client";
import type { BackendApiResponse, BackendCategory } from "../types/api";

interface CategoriesListData {
  categories: BackendCategory[];
}

interface CategoryDetailData {
  category: BackendCategory;
}

const CACHE_TTL_MS = 60_000;

let cachedAllCategories: {
  data: AdaptedCategory[];
  expiresAt: number;
} | null = null;

let inFlightAllCategories: Promise<AdaptedCategory[]> | null = null;

export function clearCategoryCache(): void {
  cachedAllCategories = null;
  inFlightAllCategories = null;
}

/**
 * Fetches active public categories from `GET /categories`.
 * Deduplicates concurrent requests and caches the full public list for 60s.
 */
export async function getPublicCategories(options?: {
  parentCategory?: string | null;
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<AdaptedCategory[]> {
  const isUnfiltered = options?.parentCategory === undefined;

  if (
    isUnfiltered &&
    !options?.forceRefresh &&
    cachedAllCategories &&
    Date.now() < cachedAllCategories.expiresAt
  ) {
    return cachedAllCategories.data;
  }

  if (isUnfiltered && !options?.forceRefresh && inFlightAllCategories) {
    return inFlightAllCategories;
  }

  const params =
    options?.parentCategory === undefined
      ? undefined
      : {
          parentCategory:
            options.parentCategory === null ? "null" : options.parentCategory,
        };

  const request = apiClient
    .get<BackendApiResponse<CategoriesListData>>(API_ENDPOINTS.categories.list, {
      params,
      // Do not bind a shared deduplicated in-flight request to a single caller's AbortSignal
      // (prevents React Strict Mode unmount cleanup from aborting the second mount's shared promise).
      signal: isUnfiltered ? undefined : options?.signal,
    })
    .then((response) => {
      const adapted = adaptBackendCategories(response.data?.categories ?? []);
      if (isUnfiltered) {
        cachedAllCategories = {
          data: adapted,
          expiresAt: Date.now() + CACHE_TTL_MS,
        };
      }
      return adapted;
    })
    .finally(() => {
      if (isUnfiltered) {
        inFlightAllCategories = null;
      }
    });

  if (isUnfiltered) {
    inFlightAllCategories = request;
  }

  return request;
}

/**
 * Fetches a single active public category by MongoDB ObjectId via `GET /categories/:id`.
 */
export async function getPublicCategoryById(
  id: string,
  signal?: AbortSignal,
): Promise<AdaptedCategory> {
  const response = await apiClient.get<BackendApiResponse<CategoryDetailData>>(
    API_ENDPOINTS.categories.byId(id),
    { signal },
  );

  if (!response.data?.category) {
    throw new Error("Backend did not return category data.");
  }

  return adaptBackendCategory(response.data.category);
}

/**
 * Resolves a public category slug to its live Backend category using `GET /categories`.
 * Returns `null` when no active category matches the slug.
 */
export async function resolveCategoryBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<AdaptedCategory | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const categories = await getPublicCategories({ signal });
  return (
    categories.find((cat) => cat.slug.trim().toLowerCase() === normalized) ??
    null
  );
}
