import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendShippingZone,
  adaptBackendShippingZones,
  toBackendShippingZonePayload,
  type AdaptedShippingZone,
} from "../lib/adapters/shipping.adapter";
import { apiClient } from "../lib/api-client";
import type { BackendApiResponse, BackendShippingZone } from "../types/api";

interface ShippingListData {
  shippingZones: BackendShippingZone[];
}

interface ShippingDetailData {
  shippingZone: BackendShippingZone;
}

export interface AdminShippingZoneInput {
  governorate: string;
  costEgp: number;
  estimatedDelivery: string;
  status?: "active" | "inactive";
}

export async function fetchAdminShippingZones(
  signal?: AbortSignal,
): Promise<AdaptedShippingZone[]> {
  const response = await apiClient.get<BackendApiResponse<ShippingListData>>(
    API_ENDPOINTS.shipping.list,
    { params: { includeInactive: "true" }, signal },
  );
  return adaptBackendShippingZones(response.data?.shippingZones ?? []);
}

export async function createAdminShippingZone(
  input: AdminShippingZoneInput,
): Promise<AdaptedShippingZone> {
  const response = await apiClient.post<BackendApiResponse<ShippingDetailData>>(
    API_ENDPOINTS.shipping.create,
    toBackendShippingZonePayload(input),
  );
  if (!response.data?.shippingZone) {
    throw new Error("Backend did not return created shipping zone.");
  }
  return adaptBackendShippingZone(response.data.shippingZone);
}

export async function updateAdminShippingZone(
  id: string,
  input: Partial<AdminShippingZoneInput>,
): Promise<AdaptedShippingZone> {
  const payload: Record<string, unknown> = {};
  if (input.governorate !== undefined) payload.governorate = input.governorate.trim();
  if (input.costEgp !== undefined) payload.shippingCost = input.costEgp;
  if (input.estimatedDelivery !== undefined) {
    payload.estimatedDelivery = input.estimatedDelivery.trim();
  }
  if (input.status !== undefined) payload.isActive = input.status === "active";

  const response = await apiClient.patch<BackendApiResponse<ShippingDetailData>>(
    API_ENDPOINTS.shipping.update(id),
    payload,
  );
  if (!response.data?.shippingZone) {
    throw new Error("Backend did not return updated shipping zone.");
  }
  return adaptBackendShippingZone(response.data.shippingZone);
}

export async function deleteAdminShippingZone(id: string): Promise<void> {
  await apiClient.delete<BackendApiResponse>(API_ENDPOINTS.shipping.delete(id));
}
