import { API_ENDPOINTS } from "../constants/api";
import { adaptBackendCart, type AdaptedCart } from "../lib/adapters/cart.adapter";
import { apiClient } from "../lib/api-client";
import type { BackendApiResponse, BackendCart } from "../types/api";

interface CartResponseData {
  cart: BackendCart;
}

export interface AddCartItemPayload {
  productId: string;
  variantId: string;
  quantity: number;
}

function unwrapCart(response: BackendApiResponse<CartResponseData>): AdaptedCart {
  if (!response.data?.cart) {
    throw new Error("Backend did not return cart data.");
  }
  return adaptBackendCart(response.data.cart);
}

/**
 * Fetches the authenticated user's cart (`GET /cart`).
 */
export async function fetchBackendCart(
  signal?: AbortSignal,
): Promise<AdaptedCart> {
  const response = await apiClient.get<BackendApiResponse<CartResponseData>>(
    API_ENDPOINTS.cart.get,
    { signal },
  );
  return unwrapCart(response);
}

/**
 * Adds a product variant to the authenticated user's cart (`POST /cart/items`).
 * Exact Backend payload: `{ productId, variantId, quantity }`.
 */
export async function addBackendCartItem(
  payload: AddCartItemPayload,
): Promise<AdaptedCart> {
  const response = await apiClient.post<BackendApiResponse<CartResponseData>>(
    API_ENDPOINTS.cart.addItem,
    {
      productId: payload.productId,
      variantId: payload.variantId,
      quantity: payload.quantity,
    },
  );
  return unwrapCart(response);
}

/**
 * Updates quantity for a specific Backend cart item (`PATCH /cart/items/:itemId`).
 */
export async function updateBackendCartItem(
  itemId: string,
  quantity: number,
): Promise<AdaptedCart> {
  const response = await apiClient.patch<BackendApiResponse<CartResponseData>>(
    API_ENDPOINTS.cart.updateItem(itemId),
    { quantity },
  );
  return unwrapCart(response);
}

/**
 * Removes a single Backend cart item (`DELETE /cart/items/:itemId`).
 */
export async function removeBackendCartItem(
  itemId: string,
): Promise<AdaptedCart> {
  const response = await apiClient.delete<BackendApiResponse<CartResponseData>>(
    API_ENDPOINTS.cart.removeItem(itemId),
  );
  return unwrapCart(response);
}

/**
 * Clears all items from the authenticated user's cart (`DELETE /cart`).
 */
export async function clearBackendCart(): Promise<AdaptedCart> {
  const response = await apiClient.delete<BackendApiResponse<CartResponseData>>(
    API_ENDPOINTS.cart.clear,
  );
  return unwrapCart(response);
}
