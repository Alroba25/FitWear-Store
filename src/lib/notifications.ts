import {
  AR_DICTIONARY,
  EN_DICTIONARY,
  translate,
  type TranslationKey,
} from "@/lib/i18n";
import type { AppNotification } from "@/types/notification";

type AppLanguage = "en" | "ar";

/**
 * Formats unread count for compact badge displays (e.g. `1`..`99`, `99+`, or `null` when 0).
 */
export function formatUnreadBadge(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) return null;
  if (count > 99) return "99+";
  return String(Math.floor(count));
}

/**
 * Validates that a notification link is strictly a safe internal relative route.
 * Rejects protocol-relative URLs (`//`), external schemes (`http:`, `javascript:`),
 * and backslashes.
 */
export function sanitizeNotificationLink(link?: string | null): string | null {
  if (typeof link !== "string") return null;
  const trimmed = link.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\") || trimmed.includes("\r") || trimmed.includes("\n")) {
    return null;
  }
  return trimmed;
}

/**
 * Checks whether a Backend-supplied translation key exists in the centralized
 * EN/AR dictionaries so we never render raw keys or fall back to stale English
 * when a verified localized string is available.
 */
export function isKnownTranslationKey(key: string | null | undefined): key is TranslationKey {
  if (!key) return false;
  return key in EN_DICTIONARY && key in AR_DICTIONARY;
}

/**
 * Resolves localized notification title and message from Backend `titleKey`,
 * `messageKey`, and `variables`. Falls back cleanly to a localized generic
 * notification copy if the type/key is unknown.
 */
export function resolveNotificationCopy(
  notification: Pick<
    AppNotification,
    "titleKey" | "messageKey" | "variables" | "title" | "message"
  >,
  language: AppLanguage,
): { title: string; message: string } {
  const vars = notification.variables ?? {};

  const title = isKnownTranslationKey(notification.titleKey)
    ? translate(language, notification.titleKey, vars)
    : translate(language, "notifications.fallback.title");

  const message = isKnownTranslationKey(notification.messageKey)
    ? translate(language, notification.messageKey, vars)
    : notification.message?.trim()
      ? language === "en"
        ? notification.message
        : translate(language, "notifications.fallback.message")
      : translate(language, "notifications.fallback.message");

  return { title, message };
}

/**
 * Formats an ISO timestamp as a concise localized relative string (EN / AR).
 */
export function formatRelativeNotificationTime(
  isoDate: string | null | undefined,
  language: AppLanguage,
  nowMs: number = Date.now(),
): string {
  if (!isoDate) return translate(language, "notifications.time.justNow");
  const timestamp = new Date(isoDate).getTime();
  if (!Number.isFinite(timestamp)) {
    return translate(language, "notifications.time.justNow");
  }

  const diffSeconds = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSeconds < 60) {
    return translate(language, "notifications.time.justNow");
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return translate(language, "notifications.time.minutesAgo", {
      count: diffMinutes,
    });
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return translate(language, "notifications.time.hoursAgo", {
      count: diffHours,
    });
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return translate(language, "notifications.time.daysAgo", {
      count: diffDays,
    });
  }

  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}

/**
 * Merges incoming notification lists/events without duplicates, keeping the
 * freshest record per `id` and sorting newest-first by `createdAt`.
 */
export function reconcileNotifications(
  existing: AppNotification[],
  incoming: AppNotification[],
): AppNotification[] {
  const byId = new Map<string, AppNotification>();

  for (const item of existing) {
    if (item.id) byId.set(item.id, item);
  }
  for (const item of incoming) {
    if (item.id) byId.set(item.id, item);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

/**
 * Extracts a short reference badge (e.g. order number or SKU) from notification metadata.
 */
export function getNotificationReference(
  notification: Pick<AppNotification, "variables" | "data">,
): string | null {
  const orderNumber =
    notification.variables?.orderNumber ?? notification.data?.orderNumber;
  if (typeof orderNumber === "string" && orderNumber.trim()) {
    return orderNumber.trim();
  }
  const sku = notification.variables?.sku ?? notification.data?.sku;
  if (typeof sku === "string" && sku.trim()) {
    return sku.trim();
  }
  return null;
}

export type AdminNotificationTypeFilter =
  | "all"
  | "orders"
  | "inventory"
  | "customers";

const ADMIN_ORDER_TYPES = new Set([
  "admin_new_order",
  "admin_order_cancelled",
]);
const ADMIN_INVENTORY_TYPES = new Set([
  "admin_low_stock",
  "admin_out_of_stock",
]);
const ADMIN_CUSTOMER_TYPES = new Set(["admin_new_customer"]);

/**
 * Matches a notification against the Admin inbox type filter.
 */
export function matchesAdminTypeFilter(
  notification: Pick<AppNotification, "type">,
  typeFilter: AdminNotificationTypeFilter,
): boolean {
  if (typeFilter === "all") return true;
  if (typeFilter === "orders") return ADMIN_ORDER_TYPES.has(notification.type);
  if (typeFilter === "inventory") {
    return ADMIN_INVENTORY_TYPES.has(notification.type);
  }
  if (typeFilter === "customers") {
    return ADMIN_CUSTOMER_TYPES.has(notification.type);
  }
  return true;
}

/**
 * Resolves a safe internal Admin destination from the notification's `link`
 * or verified Backend metadata (`orderId`, `productId`) without inventing routes.
 */
export function resolveAdminNotificationLink(
  notification: Pick<AppNotification, "type" | "link" | "data">,
): string | null {
  const direct = sanitizeNotificationLink(notification.link);
  if (direct) return direct;

  const data = notification.data ?? {};
  const orderId =
    typeof data.orderId === "string" && data.orderId.trim()
      ? data.orderId.trim()
      : null;
  const productId =
    typeof data.productId === "string" && data.productId.trim()
      ? data.productId.trim()
      : null;

  if (
    (notification.type === "admin_new_order" ||
      notification.type === "admin_order_cancelled") &&
    orderId
  ) {
    return sanitizeNotificationLink(`/admin/orders/${encodeURIComponent(orderId)}`);
  }

  if (
    (notification.type === "admin_low_stock" ||
      notification.type === "admin_out_of_stock") &&
    productId
  ) {
    return sanitizeNotificationLink(
      `/admin/products/${encodeURIComponent(productId)}/edit`,
    );
  }

  if (notification.type === "admin_new_customer") {
    return "/admin/customers";
  }

  return null;
}
