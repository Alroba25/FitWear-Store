import type { AccountProfile } from "@/features/account/types/account";
import type { BackendUser, BackendUserRole } from "@/types/backend-dto";

export interface AdaptedUser extends AccountProfile {
  id: string;
  role: BackendUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendRegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
}

function formatMemberSince(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Translates a Backend `User` DTO (`name`, `id`/`_id`, `role`, `isActive`)
 * into the Frontend `AdaptedUser` (compatible with `AccountProfile`).
 */
export function adaptBackendUser(dto: BackendUser): AdaptedUser {
  const id = dto.id ?? dto._id ?? "";

  return {
    id,
    fullName: dto.name,
    email: dto.email,
    phone: dto.phone,
    memberSince: formatMemberSince(dto.createdAt),
    role: dto.role,
    isActive: dto.isActive,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

/**
 * Translates Frontend Register form fields (`fullName`) to Backend `POST /register` (`name`).
 */
export function toBackendRegisterPayload(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
}): BackendRegisterPayload {
  return {
    name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    phone: input.phone.trim(),
  };
}
