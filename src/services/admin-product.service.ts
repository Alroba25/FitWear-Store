import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendProduct,
  type AdaptedProduct,
} from "../lib/adapters/product.adapter";
import { apiClient } from "../lib/api-client";
import type {
  BackendApiResponse,
  BackendDiscountType,
  BackendPagination,
  BackendProduct,
  QueryParams,
} from "../types/api";
import {
  mapFrontendSortToBackend,
} from "./product.service";
import type { SortOption } from "../types/catalog";

/**
 * Source-verified upload constraints (`Backend/src/middlewares/upload.middleware.js`).
 */
export const PRODUCT_IMAGE_UPLOAD_LIMITS = {
  maxFilesPerRequest: 5,
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
};

export function validateProductImageFiles(files: readonly File[]): string | null {
  if (files.length === 0) {
    return "Please select at least one image file to upload.";
  }
  if (files.length > PRODUCT_IMAGE_UPLOAD_LIMITS.maxFilesPerRequest) {
    return `You can upload at most ${PRODUCT_IMAGE_UPLOAD_LIMITS.maxFilesPerRequest} images at a time.`;
  }

  for (const file of files) {
    if (
      !PRODUCT_IMAGE_UPLOAD_LIMITS.allowedMimeTypes.includes(
        file.type as (typeof PRODUCT_IMAGE_UPLOAD_LIMITS.allowedMimeTypes)[number],
      )
    ) {
      return `"${file.name}" has an unsupported format. Only JPEG, PNG, and WebP images are allowed.`;
    }
    if (file.size > PRODUCT_IMAGE_UPLOAD_LIMITS.maxFileSizeBytes) {
      return `"${file.name}" exceeds the 5 MB per-image size limit.`;
    }
  }

  return null;
}

export interface AdminProductVariantPayload {
  size: string;
  color: string;
  colorCode?: string;
  price: number;
  stock: number;
  sku: string;
}

export interface AdminProductDiscountPayload {
  type: BackendDiscountType;
  value: number;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

export interface AdminProductMutationPayload {
  name: string;
  description: string;
  category: string;
  variants: AdminProductVariantPayload[];
  discount?: AdminProductDiscountPayload | null;
  isFeatured?: boolean;
  isActive?: boolean;
}

interface ProductsListData {
  products: BackendProduct[];
}

interface ProductDetailData {
  product: BackendProduct;
}

export interface AdminProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: SortOption;
  signal?: AbortSignal;
}

export interface AdminProductsResult {
  products: AdaptedProduct[];
  pagination: BackendPagination;
  count: number;
}

export async function fetchAdminProducts(
  query: AdminProductsQuery = {},
): Promise<AdminProductsResult> {
  const params: QueryParams = { includeInactive: "true" };
  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category?.trim()) params.category = query.category.trim();
  if (query.sort) params.sort = mapFrontendSortToBackend(query.sort);

  const response = await apiClient.get<BackendApiResponse<ProductsListData>>(
    API_ENDPOINTS.products.list,
    { params, signal: query.signal },
  );

  const products = (response.data?.products ?? []).map(adaptBackendProduct);
  const pagination: BackendPagination = response.pagination ?? {
    total: products.length,
    page: query.page ?? 1,
    limit: query.limit ?? 12,
    totalPages: Math.max(1, Math.ceil(products.length / (query.limit ?? 12))),
  };

  return {
    products,
    pagination,
    count: response.count ?? products.length,
  };
}

export async function fetchAdminProductById(
  id: string,
  signal?: AbortSignal,
): Promise<AdaptedProduct> {
  const response = await apiClient.get<BackendApiResponse<ProductDetailData>>(
    API_ENDPOINTS.products.byId(id),
    { params: { includeInactive: "true" }, signal },
  );
  if (!response.data?.product) {
    throw new Error("Backend did not return product details.");
  }
  return adaptBackendProduct(response.data.product);
}

export async function createAdminProduct(
  payload: AdminProductMutationPayload,
): Promise<AdaptedProduct> {
  const response = await apiClient.post<BackendApiResponse<ProductDetailData>>(
    API_ENDPOINTS.products.create,
    payload,
  );
  if (!response.data?.product) {
    throw new Error("Backend did not return created product.");
  }
  return adaptBackendProduct(response.data.product);
}

export async function updateAdminProduct(
  id: string,
  payload: Partial<AdminProductMutationPayload>,
): Promise<AdaptedProduct> {
  const response = await apiClient.patch<BackendApiResponse<ProductDetailData>>(
    API_ENDPOINTS.products.update(id),
    payload,
  );
  if (!response.data?.product) {
    throw new Error("Backend did not return updated product.");
  }
  return adaptBackendProduct(response.data.product);
}

export async function updateAdminProductStatus(
  id: string,
  isActive: boolean,
): Promise<AdaptedProduct> {
  const response = await apiClient.patch<BackendApiResponse<ProductDetailData>>(
    API_ENDPOINTS.products.updateStatus(id),
    { isActive },
  );
  if (!response.data?.product) {
    throw new Error("Backend did not return updated product status.");
  }
  return adaptBackendProduct(response.data.product);
}

/**
 * Uploads 1–5 JPEG/PNG/WebP images (≤ 5 MB each) via multipart `POST /products/:id/images`.
 */
export async function uploadAdminProductImages(
  id: string,
  files: readonly File[],
  alt?: string,
): Promise<AdaptedProduct> {
  const validationError = validateProductImageFiles(files);
  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();
  for (const file of files) {
    formData.append("images", file);
  }
  if (alt?.trim()) {
    formData.append("alt", alt.trim());
  }

  const response = await apiClient.post<BackendApiResponse<ProductDetailData>>(
    API_ENDPOINTS.products.uploadImages(id),
    formData,
  );
  if (!response.data?.product) {
    throw new Error("Backend did not return updated product after image upload.");
  }
  return adaptBackendProduct(response.data.product);
}

export async function deleteAdminProductImage(
  id: string,
  imageId: string,
): Promise<AdaptedProduct> {
  const response = await apiClient.delete<BackendApiResponse<ProductDetailData>>(
    API_ENDPOINTS.products.deleteImage(id, imageId),
  );
  if (!response.data?.product) {
    throw new Error("Backend did not return updated product after image deletion.");
  }
  return adaptBackendProduct(response.data.product);
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await apiClient.delete<BackendApiResponse>(API_ENDPOINTS.products.delete(id));
}
