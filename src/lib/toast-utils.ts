import { isApiError } from "../types/api";
import { API_ERROR_TOAST_COPY, localizeApiErrorMessage } from "./error-i18n";
import type {
  AppLanguage,
  NotificationCategory,
  NotificationPreferences,
} from "./settings-storage";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title?: string;
  message: string;
  durationMs: number;
  dedupeKey?: string;
  category?: NotificationCategory;
  createdAt: number;
}

export interface ToastInput {
  variant: ToastVariant;
  title?: string;
  message: string;
  durationMs?: number;
  dedupeKey?: string;
  category?: NotificationCategory;
}

/**
 * Determines whether a toast should be displayed given local notification preferences.
 * Critical error alerts (`variant === "error"`) are NEVER suppressed so users are
 * always notified of validation or Backend failures.
 */
export function isToastAllowedByPreferences(
  input: Pick<ToastInput, "variant" | "category">,
  preferences: NotificationPreferences,
): boolean {
  if (input.variant === "error") return true;
  if (!input.category) return true;
  return preferences[input.category] !== false;
}

export const MAX_VISIBLE_TOASTS = 4;
export const TOAST_DEDUPE_WINDOW_MS = 2500;

export const DEFAULT_TOAST_DURATION_MS: Record<ToastVariant, number> = {
  success: 4000,
  info: 4500,
  warning: 5500,
  error: 6000,
};

const TECHNICAL_LEAK_PATTERN =
  /(\n\s*at\s+|MongoServerError|MongooseError|CastError|ECONNREFUSED|SyntaxError:|TypeError:|ReferenceError:|ERR_CONNECTION|stack\s*:)/i;

/**
 * Prevents raw technical stack traces or internal database errors from being
 * displayed directly to customers or admins in a toast notification.
 */
export function sanitizeToastMessage(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (TECHNICAL_LEAK_PATTERN.test(trimmed)) return fallback;
  if (trimmed.length > 220) {
    return `${trimmed.slice(0, 217).trimEnd()}...`;
  }
  return trimmed;
}

/**
 * Formats any thrown Backend/API error into a clean, readable, localized toast
 * payload while preserving Backend validation messages and hiding internal traces.
 */
export function formatApiErrorForToast(
  error: unknown,
  fallbackMessage?: string,
  language: AppLanguage = "en",
): { title: string; message: string; variant: "error" | "warning" } {
  const copy = API_ERROR_TOAST_COPY[language];
  const resolvedFallback = fallbackMessage ?? copy.defaultFallback;

  if (isApiError(error)) {
    if (error.isNetworkError) {
      return {
        title: copy.networkTitle,
        message: copy.networkMessage,
        variant: "warning",
      };
    }

    if (error.isValidationError && error.validationErrors.length > 0) {
      const uniqueMessages = Array.from(
        new Set(
          error.validationErrors
            .map(
              (entry) =>
                localizeApiErrorMessage(entry.message, language) ??
                entry.message.trim(),
            )
            .filter(Boolean),
        ),
      );
      const summary = uniqueMessages.slice(0, 2).join(" • ");
      const remaining = uniqueMessages.length - 2;
      const message =
        remaining > 0
          ? `${summary} ${copy.moreCount(remaining)}`
          : summary || resolvedFallback;

      return {
        title: copy.validationTitle,
        message: sanitizeToastMessage(message, resolvedFallback),
        variant: "error",
      };
    }

    const localizedMsg =
      localizeApiErrorMessage(error.message, language) ?? error.message;

    if (error.isUnauthorized) {
      return {
        title: copy.unauthorizedTitle,
        message: sanitizeToastMessage(localizedMsg, copy.unauthorizedMessage),
        variant: "warning",
      };
    }

    if (error.isForbidden) {
      return {
        title: copy.forbiddenTitle,
        message: sanitizeToastMessage(localizedMsg, copy.forbiddenMessage),
        variant: "error",
      };
    }

    if (error.isNotFound) {
      return {
        title: copy.notFoundTitle,
        message: sanitizeToastMessage(localizedMsg, copy.notFoundMessage),
        variant: "error",
      };
    }

    if (error.isServerError) {
      return {
        title: copy.serverTitle,
        message: copy.serverMessage,
        variant: "error",
      };
    }

    return {
      title: copy.requestFailedTitle,
      message: sanitizeToastMessage(localizedMsg, resolvedFallback),
      variant: "error",
    };
  }

  if (error instanceof Error) {
    const localizedMsg =
      localizeApiErrorMessage(error.message, language) ?? error.message;
    return {
      title: copy.noticeTitle,
      message: sanitizeToastMessage(localizedMsg, resolvedFallback),
      variant: "error",
    };
  }

  return {
    title: copy.requestFailedTitle,
    message: resolvedFallback,
    variant: "error",
  };
}

/**
 * Checks whether an incoming toast duplicates an active notification within
 * the deduplication window so rapid clicks or parallel effects do not spam UI.
 */
export function shouldDeduplicateToast(
  existing: readonly ToastItem[],
  next: Pick<ToastInput, "variant" | "message" | "dedupeKey">,
  now: number,
  windowMs = TOAST_DEDUPE_WINDOW_MS,
): boolean {
  const normalizedMessage = next.message.trim().toLowerCase();

  return existing.some((item) => {
    const withinWindow = now - item.createdAt <= windowMs;
    if (!withinWindow) return false;
    if (next.dedupeKey && item.dedupeKey === next.dedupeKey) return true;
    return (
      item.variant === next.variant &&
      item.message.trim().toLowerCase() === normalizedMessage
    );
  });
}
