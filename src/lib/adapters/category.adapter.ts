import type { AdminCategory } from "@/features/admin/types/admin";
import type { BackendCategory } from "@/types/backend-dto";

export interface AdaptedCategory extends AdminCategory {
  description: string;
  parentCategoryName: string | null;
  parentCategorySlug: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCategoryPayload {
  name: string;
  description?: string;
  image?: string;
  parentCategory?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

/**
 * Translates a Backend `Category` DTO into the Frontend `AdaptedCategory`
 * (compatible with `AdminCategory` while preserving hierarchy, `sortOrder`,
 * `description`, and timestamps).
 */
export function adaptBackendCategory(
  dto: BackendCategory,
  productCount = 0,
): AdaptedCategory {
  const parentRef =
    dto.parentCategory && typeof dto.parentCategory === "object"
      ? dto.parentCategory
      : null;

  const parentId = parentRef
    ? parentRef._id
    : typeof dto.parentCategory === "string"
      ? dto.parentCategory
      : null;

  return {
    id: dto._id,
    name: dto.name,
    slug: dto.slug,
    description: dto.description ?? "",
    parentId,
    parentCategoryName: parentRef?.name ?? null,
    parentCategorySlug: parentRef?.slug ?? null,
    productCount,
    status: dto.isActive ? "active" : "inactive",
    isActive: dto.isActive,
    image: dto.image ?? "",
    sortOrder: dto.sortOrder ?? 0,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

export function adaptBackendCategories(
  dtos: readonly BackendCategory[],
  productCountsById: Record<string, number> = {},
): AdaptedCategory[] {
  return dtos.map((dto) =>
    adaptBackendCategory(dto, productCountsById[dto._id] ?? 0),
  );
}

/**
 * Translates Frontend category form data into Backend `POST/PATCH /categories` payload.
 */
export function toBackendCategoryPayload(input: {
  name: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  status?: "active" | "inactive";
  sortOrder?: number;
}): BackendCategoryPayload {
  return {
    name: input.name.trim(),
    ...(input.description !== undefined
      ? { description: input.description.trim() }
      : {}),
    ...(input.image !== undefined && input.image.trim() !== ""
      ? { image: input.image.trim() }
      : {}),
    parentCategory: input.parentId ?? null,
    ...(input.status !== undefined
      ? { isActive: input.status === "active" }
      : {}),
    ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
  };
}
