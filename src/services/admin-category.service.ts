import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendCategories,
  adaptBackendCategory,
  toBackendCategoryPayload,
  type AdaptedCategory,
} from "../lib/adapters/category.adapter";
import { apiClient } from "../lib/api-client";
import type { BackendApiResponse, BackendCategory } from "../types/api";

interface CategoryListData {
  categories: BackendCategory[];
}

interface CategoryDetailData {
  category: BackendCategory;
}

export interface AdminCategoryInput {
  name: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  status?: "active" | "inactive";
  sortOrder?: number;
}

export async function fetchAdminCategories(
  signal?: AbortSignal,
): Promise<AdaptedCategory[]> {
  const response = await apiClient.get<BackendApiResponse<CategoryListData>>(
    API_ENDPOINTS.categories.list,
    { params: { includeInactive: "true" }, signal },
  );
  return adaptBackendCategories(response.data?.categories ?? []);
}

export async function createAdminCategory(
  input: AdminCategoryInput,
): Promise<AdaptedCategory> {
  const response = await apiClient.post<BackendApiResponse<CategoryDetailData>>(
    API_ENDPOINTS.categories.create,
    toBackendCategoryPayload(input),
  );
  if (!response.data?.category) {
    throw new Error("Backend did not return created category.");
  }
  return adaptBackendCategory(response.data.category);
}

export async function updateAdminCategory(
  id: string,
  input: Partial<AdminCategoryInput>,
): Promise<AdaptedCategory> {
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.description !== undefined) {
    payload.description = input.description.trim() || null;
  }
  if (input.image !== undefined) payload.image = input.image.trim() || null;
  if (input.parentId !== undefined) payload.parentCategory = input.parentId;
  if (input.status !== undefined) payload.isActive = input.status === "active";
  if (input.sortOrder !== undefined) payload.sortOrder = input.sortOrder;

  const response = await apiClient.patch<BackendApiResponse<CategoryDetailData>>(
    API_ENDPOINTS.categories.update(id),
    payload,
  );
  if (!response.data?.category) {
    throw new Error("Backend did not return updated category.");
  }
  return adaptBackendCategory(response.data.category);
}

export async function deleteAdminCategory(id: string): Promise<void> {
  await apiClient.delete<BackendApiResponse>(
    API_ENDPOINTS.categories.delete(id),
  );
}
