import { buildApiUrl } from "../constants/api";
import {
  ApiError,
  type ApiErrorPayload,
  type ApiRequestOptions,
  type QueryParams,
} from "../types/api";

export { ApiError, ApiClientError } from "../types/api";

/**
 * Serializes query parameters to a URL query string (without leading `?`).
 * - Supports string, number, boolean, and primitive arrays.
 * - Omits `undefined` and `null` values cleanly.
 */
export function serializeQueryParams(params?: QueryParams): string {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }

    if (Array.isArray(value)) {
      for (const entry of value) {
        if (entry !== undefined && entry !== null) {
          searchParams.append(key, String(entry));
        }
      }
      continue;
    }

    searchParams.append(key, String(value));
  }

  return searchParams.toString();
}

export function appendQueryParams(url: string, params?: QueryParams): string {
  const queryString = serializeQueryParams(params);
  if (!queryString) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${queryString}`;
}

function isFormDataBody(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function isRawBodyInit(body: unknown): body is BodyInit {
  if (typeof body === "string") return true;
  if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) {
    return true;
  }
  if (typeof Blob !== "undefined" && body instanceof Blob) return true;
  if (typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer) {
    return true;
  }
  if (ArrayBuffer.isView(body)) return true;
  return false;
}

interface ParsedResponse {
  json?: unknown;
  text?: string;
}

async function parseResponseSafely(response: Response): Promise<ParsedResponse> {
  if (response.status === 204 || response.status === 205) {
    return {};
  }

  const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
  const isJsonContent =
    contentType.includes("application/json") || contentType.includes("+json");

  const rawText = await response.text();
  if (!rawText) {
    return {};
  }

  if (isJsonContent) {
    try {
      return { json: JSON.parse(rawText), text: rawText };
    } catch {
      return { text: rawText };
    }
  }

  // Fallback: if server returned JSON without proper header, attempt safe parse
  const trimmed = rawText.trim();
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      return { json: JSON.parse(trimmed), text: rawText };
    } catch {
      return { text: rawText };
    }
  }

  return { text: rawText };
}

/**
 * Centralized HTTP client for the FitWear backend.
 * - Uses `NEXT_PUBLIC_API_URL` directly (no automatic `/api` prefix).
 * - Preserves `credentials: "include"` by default for HttpOnly JWT cookies.
 * - Supports JSON, FormData (never overriding multipart Content-Type), and empty bodies.
 * - Throws structured `ApiError` instances on HTTP and network failures.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    headers,
    params,
    baseUrl,
    credentials = "include",
    ...rest
  } = options;

  const url = appendQueryParams(buildApiUrl(path, baseUrl), params);
  const requestHeaders = new Headers(headers);

  let serializedBody: BodyInit | undefined;

  if (body !== undefined && body !== null) {
    if (isFormDataBody(body)) {
      // Never set Content-Type manually for FormData; let the browser set the multipart boundary.
      requestHeaders.delete("Content-Type");
      serializedBody = body;
    } else if (isRawBodyInit(body)) {
      serializedBody = body;
    } else {
      if (!requestHeaders.has("Content-Type")) {
        requestHeaders.set("Content-Type", "application/json");
      }
      serializedBody = JSON.stringify(body);
    }
  }

  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body: serializedBody,
      credentials,
    });
  } catch (error) {
    const fallbackMessage =
      error instanceof Error && error.message
        ? `Network error: ${error.message}`
        : "Unable to reach the FitWear API. Please check your connection.";

    throw new ApiError(fallbackMessage, {
      status: 0,
      isNetworkError: true,
      cause: error,
    });
  }

  const parsed = await parseResponseSafely(response);

  if (!response.ok) {
    const errorPayload =
      typeof parsed.json === "object" && parsed.json !== null
        ? (parsed.json as ApiErrorPayload)
        : undefined;

    const message =
      errorPayload?.message ??
      errorPayload?.error ??
      (parsed.text && parsed.text.length <= 200
        ? parsed.text.trim()
        : undefined) ??
      `Request failed with status ${response.status}`;

    throw new ApiError(message, {
      status: response.status,
      payload: errorPayload,
      rawBody: parsed.text,
    });
  }

  if (parsed.json !== undefined) {
    return parsed.json as T;
  }

  return parsed.text as T;
}

export const apiClient = {
  get: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "GET" }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "POST", body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "PUT", body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "PATCH", body }),

  delete: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, "method">,
  ) => apiRequest<T>(path, { ...options, method: "DELETE" }),
};
