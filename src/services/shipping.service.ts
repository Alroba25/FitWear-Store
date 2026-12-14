import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendShippingZone,
  adaptBackendShippingZones,
  type AdaptedShippingZone,
} from "../lib/adapters/shipping.adapter";
import { apiClient } from "../lib/api-client";
import type { BackendApiResponse, BackendShippingZone } from "../types/api";

interface ShippingZonesListData {
  shippingZones: BackendShippingZone[];
}

interface ShippingZoneDetailData {
  shippingZone: BackendShippingZone;
}

const CACHE_TTL_MS = 60_000;

let cachedZones: {
  data: AdaptedShippingZone[];
  expiresAt: number;
} | null = null;

let inFlightZones: Promise<AdaptedShippingZone[]> | null = null;

export function clearShippingZonesCache(): void {
  cachedZones = null;
  inFlightZones = null;
}

/**
 * Fetches active public shipping zones from `GET /shipping`.
 * Deduplicates concurrent requests and caches active zones for 60s.
 */
export async function getPublicShippingZones(options?: {
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<AdaptedShippingZone[]> {
  if (
    !options?.forceRefresh &&
    cachedZones &&
    Date.now() < cachedZones.expiresAt
  ) {
    return cachedZones.data;
  }

  if (!options?.forceRefresh && inFlightZones) {
    return inFlightZones;
  }

  const request = apiClient
    .get<BackendApiResponse<ShippingZonesListData>>(API_ENDPOINTS.shipping.list)
    .then((response) => {
      const adapted = adaptBackendShippingZones(
        response.data?.shippingZones ?? [],
      ).filter((zone) => zone.isActive);

      cachedZones = {
        data: adapted,
        expiresAt: Date.now() + CACHE_TTL_MS,
      };
      return adapted;
    })
    .finally(() => {
      inFlightZones = null;
    });

  inFlightZones = request;
  return request;
}

/**
 * Fetches a single active shipping zone by MongoDB ObjectId via `GET /shipping/:id`.
 */
export async function getPublicShippingZoneById(
  id: string,
  signal?: AbortSignal,
): Promise<AdaptedShippingZone> {
  const response = await apiClient.get<
    BackendApiResponse<ShippingZoneDetailData>
  >(API_ENDPOINTS.shipping.byId(id), { signal });

  if (!response.data?.shippingZone) {
    throw new Error("Backend did not return shipping zone data.");
  }

  return adaptBackendShippingZone(response.data.shippingZone);
}

/**
 * Resolves a selected governorate string to its active Backend `AdaptedShippingZone`.
 */
export function findShippingZoneByGovernorate(
  zones: readonly AdaptedShippingZone[],
  governorate: string,
): AdaptedShippingZone | null {
  const target = governorate.trim().toLowerCase();
  if (!target) return null;

  return (
    zones.find(
      (zone) => zone.isActive && zone.governorate.trim().toLowerCase() === target,
    ) ?? null
  );
}
