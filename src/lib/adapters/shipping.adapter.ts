import type { AdminShippingZone } from "@/features/admin/types/admin";
import type { BackendShippingZone } from "@/types/backend-dto";

export interface AdaptedShippingZone extends AdminShippingZone {
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendShippingZonePayload {
  governorate: string;
  shippingCost: number;
  estimatedDelivery: string;
  isActive?: boolean;
}

/**
 * Translates a Backend `ShippingZone` DTO (`shippingCost`, `isActive`)
 * into `AdaptedShippingZone` (compatible with `AdminShippingZone`).
 */
export function adaptBackendShippingZone(
  dto: BackendShippingZone,
): AdaptedShippingZone {
  return {
    id: dto._id,
    governorate: dto.governorate,
    costEgp: dto.shippingCost,
    estimatedDelivery: dto.estimatedDelivery,
    status: dto.isActive ? "active" : "inactive",
    isActive: dto.isActive,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

export function adaptBackendShippingZones(
  dtos: readonly BackendShippingZone[],
): AdaptedShippingZone[] {
  return dtos.map(adaptBackendShippingZone);
}

/**
 * Translates Frontend shipping zone form data into Backend `POST/PATCH /shipping` payload.
 */
export function toBackendShippingZonePayload(input: {
  governorate: string;
  costEgp: number;
  estimatedDelivery: string;
  status?: "active" | "inactive";
}): BackendShippingZonePayload {
  return {
    governorate: input.governorate.trim(),
    shippingCost: input.costEgp,
    estimatedDelivery: input.estimatedDelivery.trim(),
    ...(input.status !== undefined
      ? { isActive: input.status === "active" }
      : {}),
  };
}
