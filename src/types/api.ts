export type QueryParamPrimitive = string | number | boolean;

export type QueryParamValue =
  | QueryParamPrimitive
  | readonly QueryParamPrimitive[]
  | null
  | undefined;

export type QueryParams = Record<string, QueryParamValue>;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: QueryParams;
  /** Optional override for the base API URL (defaults to `API_BASE_URL`). */
  baseUrl?: string;
}

/**
 * Backend Zod validation error item format:
 * `{ success: false, message: "Validation failed", errors: [{ field, message }] }`
 */
export interface BackendValidationError {
  field: string;
  message: string;
}

export interface BackendPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BackendApiResponse<TData = undefined> {
  success: boolean;
  message?: string;
  data?: TData;
  count?: number;
  pagination?: BackendPagination;
  errors?: BackendValidationError[];
}

export interface ApiErrorPayload {
  success?: boolean;
  message?: string;
  error?: string;
  errors?: BackendValidationError[] | Record<string, string | string[]>;
  [key: string]: unknown;
}

export type ApiErrorKind =
  | "validation"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "client"
  | "server"
  | "network"
  | "unknown";

/**
 * Safely extracts structured validation errors from either Backend's standard
 * `Array<{ field, message }>` or an unexpected key-value error map.
 */
export function extractValidationErrors(
  payload: unknown,
): BackendValidationError[] {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const rawErrors: unknown = (payload as ApiErrorPayload).errors;
  if (!rawErrors) {
    return [];
  }

  if (Array.isArray(rawErrors)) {
    return rawErrors
      .filter(
        (item): item is { field?: unknown; message?: unknown } =>
          typeof item === "object" && item !== null,
      )
      .map((item) => ({
        field: typeof item.field === "string" ? item.field : "",
        message: typeof item.message === "string" ? item.message : String(item.message ?? ""),
      }))
      .filter((item) => item.message.length > 0);
  }

  if (typeof rawErrors === "object") {
    const normalized: BackendValidationError[] = [];
    for (const [field, value] of Object.entries(rawErrors)) {
      if (typeof value === "string" && value.length > 0) {
        normalized.push({ field, message: value });
      } else if (Array.isArray(value)) {
        for (const msg of value) {
          if (typeof msg === "string" && msg.length > 0) {
            normalized.push({ field, message: msg });
          }
        }
      }
    }
    return normalized;
  }

  return [];
}

/**
 * Converts Backend Zod validation errors into a flat Frontend form error map.
 * Supports optional field alias mapping (e.g. `{ name: "fullName", "shippingAddress.city": "cityArea" }`).
 */
export function mapValidationErrorsToForm(
  errors: readonly BackendValidationError[],
  fieldAliases?: Record<string, string>,
): Record<string, string> {
  const formErrors: Record<string, string> = {};

  for (const err of errors) {
    const rawField = err.field.trim();
    if (!rawField) continue;

    const mappedField =
      fieldAliases?.[rawField] ??
      fieldAliases?.[rawField.split(".").pop() ?? rawField] ??
      rawField;

    if (!formErrors[mappedField]) {
      formErrors[mappedField] = err.message;
    }
  }

  return formErrors;
}

export function classifyApiErrorKind(
  status: number,
  validationErrors: readonly BackendValidationError[],
  isNetworkError: boolean,
): ApiErrorKind {
  if (isNetworkError) return "network";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if ((status === 400 || status === 422) && validationErrors.length > 0) {
    return "validation";
  }
  if (status >= 500) return "server";
  if (status >= 400) return "client";
  return "unknown";
}

export interface ApiErrorOptions {
  status: number;
  payload?: ApiErrorPayload;
  rawBody?: string;
  isNetworkError?: boolean;
  cause?: unknown;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly kind: ApiErrorKind;
  public readonly validationErrors: BackendValidationError[];
  public readonly payload?: ApiErrorPayload;
  public readonly rawBody?: string;
  public readonly isNetworkError: boolean;
  public readonly cause?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.payload = options.payload;
    this.rawBody = options.rawBody;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.cause = options.cause;
    this.validationErrors = extractValidationErrors(options.payload);
    this.kind = classifyApiErrorKind(
      this.status,
      this.validationErrors,
      this.isNetworkError,
    );
  }

  get isValidationError(): boolean {
    return this.kind === "validation" || this.validationErrors.length > 0;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }

  toFieldErrors(
    fieldAliases?: Record<string, string>,
  ): Record<string, string> {
    return mapValidationErrorsToForm(this.validationErrors, fieldAliases);
  }
}

/** Backward-compatible alias for `ApiError`. */
export const ApiClientError = ApiError;

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isValidationError(error: unknown): error is ApiError {
  return isApiError(error) && error.isValidationError;
}

export function isUnauthorizedError(error: unknown): error is ApiError {
  return isApiError(error) && error.isUnauthorized;
}

export function isForbiddenError(error: unknown): error is ApiError {
  return isApiError(error) && error.isForbidden;
}

export function isNotFoundError(error: unknown): error is ApiError {
  return isApiError(error) && error.isNotFound;
}

export function isServerError(error: unknown): error is ApiError {
  return isApiError(error) && error.isServerError;
}

export function isNetworkError(error: unknown): error is ApiError {
  return isApiError(error) && error.isNetworkError;
}

export function hasHttpStatus(error: unknown, status: number): boolean {
  return isApiError(error) && error.status === status;
}

export * from "./backend-dto";
