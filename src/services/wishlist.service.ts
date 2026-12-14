import { API_ENDPOINTS } from "../constants/api";
import { apiClient } from "../lib/api-client";
import {
  adaptWishlist,
  type AdaptedWishlist,
} from "../lib/adapters/wishlist.adapter";
import { isMongoObjectId } from "../lib/wishlist-storage";
import {
  isApiError,
  type BackendApiResponse,
  type BackendWishlist,
} from "../types/api";

interface WishlistResponseData {
  wishlist: BackendWishlist;
  alreadyExists?: boolean;
}

export async function fetchBackendWishlist(
  signal?: AbortSignal,
): Promise<AdaptedWishlist> {
  const response = await apiClient.get<BackendApiResponse<WishlistResponseData>>(
    API_ENDPOINTS.wishlist.get,
    { signal },
  );
  return adaptWishlist(response.data?.wishlist);
}

export async function addBackendWishlistItem(
  productId: string,
): Promise<{ wishlist: AdaptedWishlist; alreadyExists: boolean }> {
  const response = await apiClient.post<BackendApiResponse<WishlistResponseData>>(
    API_ENDPOINTS.wishlist.addItem,
    { productId },
  );
  return {
    wishlist: adaptWishlist(response.data?.wishlist),
    alreadyExists: Boolean(response.data?.alreadyExists),
  };
}

export async function removeBackendWishlistItem(
  productId: string,
): Promise<AdaptedWishlist> {
  const response = await apiClient.delete<
    BackendApiResponse<WishlistResponseData>
  >(API_ENDPOINTS.wishlist.removeItem(productId));
  return adaptWishlist(response.data?.wishlist);
}

export async function clearBackendWishlist(): Promise<AdaptedWishlist> {
  const response = await apiClient.delete<
    BackendApiResponse<WishlistResponseData>
  >(API_ENDPOINTS.wishlist.clear);
  return adaptWishlist(response.data?.wishlist);
}

export interface WishlistMigrationResult {
  wishlist: AdaptedWishlist | null;
  migratedIds: string[];
  skippedUnavailableIds: string[];
  failedIds: string[];
  hadPartialFailure: boolean;
}

/**
 * Merges guest wishlist product IDs into the authenticated user's Backend wishlist.
 * - Deduplicates against existing Backend wishlist IDs.
 * - Skips non-ObjectId legacy IDs and 404/400 unavailable/inactive products cleanly.
 * - Preserves failed IDs (network/5xx/401) in `failedIds` so partial failures can
 *   be retried safely without losing guest items or duplicating migrated entries.
 */
export async function migrateGuestWishlistToBackend(
  guestProductIds: readonly string[],
  existingBackendWishlist: AdaptedWishlist,
): Promise<WishlistMigrationResult> {
  const existingSet = new Set(existingBackendWishlist.productIds);
  const uniqueGuestIds = Array.from(new Set(guestProductIds));

  const migratedIds: string[] = [];
  const skippedUnavailableIds: string[] = [];
  const failedIds: string[] = [];
  let latestWishlist: AdaptedWishlist = existingBackendWishlist;

  for (const rawId of uniqueGuestIds) {
    if (existingSet.has(rawId)) {
      migratedIds.push(rawId);
      continue;
    }

    if (!isMongoObjectId(rawId)) {
      skippedUnavailableIds.push(rawId);
      continue;
    }

    try {
      const result = await addBackendWishlistItem(rawId);
      latestWishlist = result.wishlist;
      existingSet.add(rawId);
      migratedIds.push(rawId);
    } catch (error) {
      if (isApiError(error) && (error.status === 404 || error.status === 400)) {
        skippedUnavailableIds.push(rawId);
      } else {
        failedIds.push(rawId);
      }
    }
  }

  return {
    wishlist: latestWishlist,
    migratedIds,
    skippedUnavailableIds,
    failedIds,
    hadPartialFailure: failedIds.length > 0,
  };
}
