import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendOrder,
  type AdaptedOrder,
} from "../lib/adapters/order.adapter";
import { apiClient } from "../lib/api-client";
import type {
  BackendApiResponse,
  BackendOrder,
  BackendOrderStatus,
  BackendPagination,
  QueryParams,
} from "../types/api";

export type AdminOrderAction =
  | "approve"
  | "reject"
  | "process"
  | "ship"
  | "deliver"
  | "cancel";

/**
 * Exact source-verified Admin order transitions (`Backend/src/modules/orders/order.service.js`).
 */
export const ADMIN_ORDER_TRANSITIONS: Record<
  BackendOrderStatus,
  readonly AdminOrderAction[]
> = {
  pending: ["approve", "reject", "cancel"],
  approved: ["process", "cancel"],
  processing: ["ship"],
  shipped: ["deliver"],
  delivered: [],
  cancelled: [],
  rejected: [],
};

export function getAllowedAdminOrderActions(
  status: BackendOrderStatus,
): readonly AdminOrderAction[] {
  return ADMIN_ORDER_TRANSITIONS[status] ?? [];
}

interface OrdersListData {
  orders: BackendOrder[];
}

interface OrderDetailData {
  order: BackendOrder;
}

export interface AdminOrdersQuery {
  page?: number;
  limit?: number;
  status?: BackendOrderStatus;
  signal?: AbortSignal;
}

export interface AdminOrdersResult {
  orders: AdaptedOrder[];
  pagination: BackendPagination;
  count: number;
}

export async function fetchAdminOrders(
  query: AdminOrdersQuery = {},
): Promise<AdminOrdersResult> {
  const params: QueryParams = {};
  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  if (query.status) params.status = query.status;

  const response = await apiClient.get<BackendApiResponse<OrdersListData>>(
    API_ENDPOINTS.orders.list,
    { params, signal: query.signal },
  );

  const orders = (response.data?.orders ?? []).map(adaptBackendOrder);
  const pagination: BackendPagination = response.pagination ?? {
    total: orders.length,
    page: query.page ?? 1,
    limit: query.limit ?? 20,
    totalPages: Math.max(1, Math.ceil(orders.length / (query.limit ?? 20))),
  };

  return {
    orders,
    pagination,
    count: response.count ?? orders.length,
  };
}

export async function fetchAdminOrderById(
  id: string,
  signal?: AbortSignal,
): Promise<AdaptedOrder> {
  const response = await apiClient.get<BackendApiResponse<OrderDetailData>>(
    API_ENDPOINTS.orders.byId(id),
    { signal },
  );
  if (!response.data?.order) {
    throw new Error("Backend did not return order details.");
  }
  return adaptBackendOrder(response.data.order);
}

/**
 * Executes a verified Admin order lifecycle transition via its dedicated Backend endpoint.
 * - `reject` requires `{ rejectionReason }` (min 3 chars).
 * - `cancel` accepts optional `{ cancellationReason }`.
 */
export async function performAdminOrderAction(
  id: string,
  action: AdminOrderAction,
  reason?: string,
): Promise<AdaptedOrder> {
  const trimmed = reason?.trim();
  let endpoint: string;
  let body: Record<string, unknown> | undefined;

  switch (action) {
    case "approve":
      endpoint = API_ENDPOINTS.orders.approve(id);
      break;
    case "reject":
      endpoint = API_ENDPOINTS.orders.reject(id);
      body = { rejectionReason: trimmed ?? "" };
      break;
    case "process":
      endpoint = API_ENDPOINTS.orders.process(id);
      break;
    case "ship":
      endpoint = API_ENDPOINTS.orders.ship(id);
      break;
    case "deliver":
      endpoint = API_ENDPOINTS.orders.deliver(id);
      break;
    case "cancel":
      endpoint = API_ENDPOINTS.orders.cancel(id);
      body = trimmed ? { cancellationReason: trimmed } : {};
      break;
  }

  const response = await apiClient.patch<BackendApiResponse<OrderDetailData>>(
    endpoint,
    body,
  );
  if (!response.data?.order) {
    throw new Error(`Backend did not return updated order for action "${action}".`);
  }
  return adaptBackendOrder(response.data.order);
}
