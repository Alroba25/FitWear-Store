import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendOrder,
  toBackendShippingAddress,
  type AdaptedOrder,
} from "../lib/adapters/order.adapter";
import { apiClient } from "../lib/api-client";
import type {
  BackendApiResponse,
  BackendOrder,
  BackendOrderStatus,
  BackendPagination,
  BackendUserRole,
  QueryParams,
} from "../types/api";
import type { ShippingAddress } from "../types/checkout";

interface OrderResponseData {
  order: BackendOrder;
}

interface OrdersListResponseData {
  orders: BackendOrder[];
}

export interface CreateOrderInput {
  shippingZoneId: string;
  shippingAddress: ShippingAddress;
}

export interface CustomerOrdersQuery {
  page?: number;
  limit?: number;
  status?: BackendOrderStatus;
  signal?: AbortSignal;
}

export interface CustomerOrdersResult {
  orders: AdaptedOrder[];
  pagination: BackendPagination;
  count: number;
}

/**
 * Maps Backend `POST /orders` Zod validation error field paths back to
 * Frontend `ShippingAddress` form field names.
 */
export const CHECKOUT_FIELD_ALIASES: Record<string, string> = {
  "shippingAddress.fullName": "fullName",
  "shippingAddress.phone": "phone",
  "shippingAddress.governorate": "governorate",
  "shippingAddress.city": "cityArea",
  "shippingAddress.street": "streetAddress",
  "shippingAddress.building": "buildingNumber",
  "shippingAddress.apartment": "apartmentFloor",
  "shippingAddress.additionalDetails": "notes",
  shippingZoneId: "governorate",
  city: "cityArea",
  street: "streetAddress",
  building: "buildingNumber",
  apartment: "apartmentFloor",
  additionalDetails: "notes",
};

/**
 * Source-verified cancellation eligibility (`Backend/src/modules/orders/order.service.js`):
 * - Customers can ONLY cancel `pending` orders (cancelling `approved` returns 403).
 * - Admins can cancel `pending` or `approved` orders (approved restores stock transactionally).
 */
export function canCustomerCancelOrder(
  status: BackendOrderStatus,
  role: BackendUserRole = "customer",
): boolean {
  if (role === "admin") {
    return status === "pending" || status === "approved";
  }
  return status === "pending";
}

/**
 * Submits the authenticated customer's Backend cart as an order via `POST /orders`.
 */
export async function createOrder(
  input: CreateOrderInput,
): Promise<AdaptedOrder> {
  const response = await apiClient.post<BackendApiResponse<OrderResponseData>>(
    API_ENDPOINTS.orders.create,
    {
      shippingZoneId: input.shippingZoneId,
      shippingAddress: toBackendShippingAddress(input.shippingAddress),
    },
  );

  if (!response.data?.order) {
    throw new Error("Backend did not return order confirmation data.");
  }

  return adaptBackendOrder(response.data.order);
}

/**
 * Fetches the authenticated customer's paginated orders via `GET /orders/my-orders`.
 */
export async function fetchMyOrders(
  query: CustomerOrdersQuery = {},
): Promise<CustomerOrdersResult> {
  const params: QueryParams = {};
  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  if (query.status) params.status = query.status;

  const response = await apiClient.get<
    BackendApiResponse<OrdersListResponseData>
  >(API_ENDPOINTS.orders.myOrders, {
    params,
    signal: query.signal,
  });

  const orders = (response.data?.orders ?? []).map(adaptBackendOrder);
  const pagination: BackendPagination = response.pagination ?? {
    total: orders.length,
    page: query.page ?? 1,
    limit: query.limit ?? 10,
    totalPages: Math.max(1, Math.ceil(orders.length / (query.limit ?? 10))),
  };

  return {
    orders,
    pagination,
    count: response.count ?? orders.length,
  };
}

/**
 * Fetches a single order by MongoDB ObjectId via `GET /orders/:id` (owner or admin).
 */
export async function fetchOrderById(
  id: string,
  signal?: AbortSignal,
): Promise<AdaptedOrder> {
  const response = await apiClient.get<BackendApiResponse<OrderResponseData>>(
    API_ENDPOINTS.orders.byId(id),
    { signal },
  );

  if (!response.data?.order) {
    throw new Error("Backend did not return order details.");
  }

  return adaptBackendOrder(response.data.order);
}

/**
 * Cancels an eligible order via `PATCH /orders/:id/cancel`.
 * Sends `{ cancellationReason }` only when provided (Backend requires min 3 chars if present).
 */
export async function cancelOrderById(
  id: string,
  cancellationReason?: string,
): Promise<AdaptedOrder> {
  const trimmedReason = cancellationReason?.trim();
  const body = trimmedReason ? { cancellationReason: trimmedReason } : {};

  const response = await apiClient.patch<BackendApiResponse<OrderResponseData>>(
    API_ENDPOINTS.orders.cancel(id),
    body,
  );

  if (!response.data?.order) {
    throw new Error("Backend did not return updated order data after cancellation.");
  }

  return adaptBackendOrder(response.data.order);
}
