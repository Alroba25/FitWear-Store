export const DEFAULT_API_BASE_URL = "http://localhost:5000";

/**
 * Validates and normalizes an API base URL.
 * - Ensures an `http:` or `https:` URL is provided.
 * - Strips trailing slashes so endpoint paths never create double slashes.
 */
export function normalizeApiBaseUrl(rawUrl?: string | null): string {
  const candidate = (rawUrl ?? "").trim();
  if (!candidate) {
    throw new Error(
      "API base URL is missing. Set NEXT_PUBLIC_API_URL to a valid http(s) URL (e.g. http://localhost:5000).",
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(
      `Invalid API base URL "${candidate}". Expected an absolute http(s) URL (e.g. http://localhost:5000).`,
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(
      `Unsupported API base URL protocol "${parsed.protocol}". Use http:// or https://.`,
    );
  }

  return candidate.replace(/\/+$/, "");
}

/**
 * Base URL for the FitWear backend REST API.
 * Business routes are mounted directly under the root (no `/api` prefix).
 */
export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE_URL,
);

/**
 * Builds an absolute backend endpoint URL without injecting any `/api` prefix
 * and without producing duplicated slashes.
 */
export function buildApiUrl(path: string, baseUrl: string = API_BASE_URL): string {
  const normalizedBase = normalizeApiBaseUrl(baseUrl);
  const trimmedPath = path.trim();

  if (!trimmedPath || trimmedPath === "/") {
    return normalizedBase;
  }

  const normalizedPath = `/${trimmedPath.replace(/^\/+/, "").replace(/\/{2,}/g, "/")}`;
  return `${normalizedBase}${normalizedPath}`;
}

const encodeId = (id: string): string => encodeURIComponent(id.trim());

/**
 * Source-verified Backend endpoint constants (38 total).
 * Mirrors `docs/backend-integration-contract.md` strictly.
 * Missing Backend endpoints are intentionally omitted.
 */
export const API_ENDPOINTS = {
  health: {
    check: "/api/health",
  },
  auth: {
    register: "/register",
    login: "/login",
    logout: "/logout",
    me: "/me",
  },
  categories: {
    list: "/categories",
    byId: (id: string) => `/categories/${encodeId(id)}`,
    create: "/categories",
    update: (id: string) => `/categories/${encodeId(id)}`,
    delete: (id: string) => `/categories/${encodeId(id)}`,
  },
  products: {
    list: "/products",
    byId: (id: string) => `/products/${encodeId(id)}`,
    create: "/products",
    update: (id: string) => `/products/${encodeId(id)}`,
    updateStatus: (id: string) => `/products/${encodeId(id)}/status`,
    uploadImages: (id: string) => `/products/${encodeId(id)}/images`,
    deleteImage: (id: string, imageId: string) =>
      `/products/${encodeId(id)}/images/${encodeId(imageId)}`,
    delete: (id: string) => `/products/${encodeId(id)}`,
  },
  cart: {
    get: "/cart",
    addItem: "/cart/items",
    updateItem: (itemId: string) => `/cart/items/${encodeId(itemId)}`,
    removeItem: (itemId: string) => `/cart/items/${encodeId(itemId)}`,
    clear: "/cart",
  },
  shipping: {
    list: "/shipping",
    byId: (id: string) => `/shipping/${encodeId(id)}`,
    create: "/shipping",
    update: (id: string) => `/shipping/${encodeId(id)}`,
    delete: (id: string) => `/shipping/${encodeId(id)}`,
  },
  orders: {
    create: "/orders",
    myOrders: "/orders/my-orders",
    list: "/orders",
    byId: (id: string) => `/orders/${encodeId(id)}`,
    cancel: (id: string) => `/orders/${encodeId(id)}/cancel`,
    approve: (id: string) => `/orders/${encodeId(id)}/approve`,
    reject: (id: string) => `/orders/${encodeId(id)}/reject`,
    process: (id: string) => `/orders/${encodeId(id)}/process`,
    ship: (id: string) => `/orders/${encodeId(id)}/ship`,
    deliver: (id: string) => `/orders/${encodeId(id)}/deliver`,
  },
  settings: {
    public: "/settings/public",
    admin: "/settings",
    update: "/settings",
    uploadLogo: "/settings/logo",
    restoreLogo: "/settings/logo",
  },
  wishlist: {
    get: "/wishlist",
    addItem: "/wishlist/items",
    removeItem: (productId: string) => `/wishlist/items/${encodeId(productId)}`,
    clear: "/wishlist",
  },
  notifications: {
    list: "/notifications",
    unreadCount: "/notifications/unread-count",
    markAsRead: (id: string) => `/notifications/${encodeId(id)}/read`,
    markAllAsRead: "/notifications/read-all",
    deleteOne: (id: string) => `/notifications/${encodeId(id)}`,
    clearAll: "/notifications",
  },
} as const;
