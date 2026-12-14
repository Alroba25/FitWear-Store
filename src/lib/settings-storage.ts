export type AppLanguage = "en" | "ar";
export type AppTheme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export type NotificationCategory =
  | "orderActivity"
  | "cartAndStock"
  | "accountFeedback"
  | "adminActions";

export interface NotificationPreferences {
  orderActivity: boolean;
  cartAndStock: boolean;
  accountFeedback: boolean;
  adminActions: boolean;
}

/**
 * Global store settings persisted in MongoDB and loaded from `GET /settings/public`.
 */
export interface PublicStoreSettings {
  logoUrl: string | null;
  logoWidth: number | null;
  logoHeight: number | null;
  defaultLanguage: AppLanguage;
  defaultTheme: AppTheme;
  updatedAt: string | null;
}

/**
 * Full Admin store settings loaded from `GET /settings` (Admin-only).
 */
export interface AdminStoreSettings extends PublicStoreSettings {
  logoPublicId: string | null;
  notifications: NotificationPreferences;
}

/**
 * Per-visitor browser-local preference overrides.
 * `null` means inherit the global store default configured by Admin.
 */
export interface VisitorPreferences {
  languageOverride: AppLanguage | null;
  themeOverride: AppTheme | null;
  notifications: NotificationPreferences;
}

export const SETTINGS_STORAGE_KEY = "fitwear_app_settings_v1";

/**
 * Matches verified Backend `uploadStoreLogo` middleware constraints.
 */
export const LOGO_UPLOAD_LIMITS = {
  maxBytes: 2 * 1024 * 1024, // 2 MB
  minDimensionPx: 40,
  maxDimensionPx: 1600,
  allowedMimeTypes: [
    "image/png",
    "image/webp",
    "image/jpeg",
    "image/svg+xml",
  ] as const,
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  orderActivity: true,
  cartAndStock: true,
  accountFeedback: true,
  adminActions: true,
};

export const DEFAULT_PUBLIC_STORE_SETTINGS: PublicStoreSettings = {
  logoUrl: null,
  logoWidth: null,
  logoHeight: null,
  defaultLanguage: "en",
  defaultTheme: "light",
  updatedAt: null,
};

export const DEFAULT_VISITOR_PREFERENCES: VisitorPreferences = {
  languageOverride: null,
  themeOverride: null,
  notifications: { ...DEFAULT_NOTIFICATION_PREFERENCES },
};

const VALID_LANGUAGES = new Set<AppLanguage>(["en", "ar"]);
const VALID_THEMES = new Set<AppTheme>(["light", "dark", "system"]);

/**
 * Sanitizes browser-local visitor preferences (also migrates legacy `language`/`theme` keys safely).
 * Never preserves unexpected keys or auth/token fields.
 */
export function sanitizeVisitorPreferences(raw: unknown): VisitorPreferences {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_VISITOR_PREFERENCES;
  }

  const candidate = raw as Record<string, unknown>;
  const rawLang =
    candidate.languageOverride !== undefined
      ? candidate.languageOverride
      : candidate.language;
  const languageOverride: AppLanguage | null =
    typeof rawLang === "string" && VALID_LANGUAGES.has(rawLang as AppLanguage)
      ? (rawLang as AppLanguage)
      : null;

  const rawTheme =
    candidate.themeOverride !== undefined
      ? candidate.themeOverride
      : candidate.theme;
  const themeOverride: AppTheme | null =
    typeof rawTheme === "string" && VALID_THEMES.has(rawTheme as AppTheme)
      ? (rawTheme as AppTheme)
      : null;

  const rawNotifs: Partial<NotificationPreferences> =
    candidate.notifications && typeof candidate.notifications === "object"
      ? (candidate.notifications as Partial<NotificationPreferences>)
      : {};

  return {
    languageOverride,
    themeOverride,
    notifications: {
      orderActivity:
        typeof rawNotifs.orderActivity === "boolean"
          ? rawNotifs.orderActivity
          : DEFAULT_NOTIFICATION_PREFERENCES.orderActivity,
      cartAndStock:
        typeof rawNotifs.cartAndStock === "boolean"
          ? rawNotifs.cartAndStock
          : DEFAULT_NOTIFICATION_PREFERENCES.cartAndStock,
      accountFeedback:
        typeof rawNotifs.accountFeedback === "boolean"
          ? rawNotifs.accountFeedback
          : DEFAULT_NOTIFICATION_PREFERENCES.accountFeedback,
      adminActions:
        typeof rawNotifs.adminActions === "boolean"
          ? rawNotifs.adminActions
          : DEFAULT_NOTIFICATION_PREFERENCES.adminActions,
    },
  };
}

/**
 * Resolves effective language: individual visitor override wins over store default.
 */
export function resolveEffectiveLanguage(
  visitorOverride: AppLanguage | null,
  storeDefault: AppLanguage,
): AppLanguage {
  return visitorOverride ?? storeDefault;
}

/**
 * Resolves effective theme: individual visitor override wins over store default.
 */
export function resolveEffectiveThemeMode(
  visitorOverride: AppTheme | null,
  storeDefault: AppTheme,
): AppTheme {
  return visitorOverride ?? storeDefault;
}

/**
 * Resolves `light | dark | system` to a concrete `light | dark` theme.
 */
export function resolveTheme(
  theme: AppTheme,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (theme === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return theme;
}

export function getLanguageDirection(language: AppLanguage): "ltr" | "rtl" {
  return language === "ar" ? "rtl" : "ltr";
}

export function validateLogoFile(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  if (
    !LOGO_UPLOAD_LIMITS.allowedMimeTypes.includes(
      file.type as (typeof LOGO_UPLOAD_LIMITS.allowedMimeTypes)[number],
    )
  ) {
    return "Unsupported format. Please upload a PNG, WebP, JPEG, or SVG logo.";
  }

  if (file.size <= 0) {
    return "The selected file is empty.";
  }

  if (file.size > LOGO_UPLOAD_LIMITS.maxBytes) {
    return "Logo file must be 2 MB or smaller.";
  }

  return null;
}

export function validateLogoDimensions(
  width: number,
  height: number,
): string | null {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < LOGO_UPLOAD_LIMITS.minDimensionPx ||
    height < LOGO_UPLOAD_LIMITS.minDimensionPx
  ) {
    return `Logo dimensions must be at least ${LOGO_UPLOAD_LIMITS.minDimensionPx}×${LOGO_UPLOAD_LIMITS.minDimensionPx}px.`;
  }

  if (
    width > LOGO_UPLOAD_LIMITS.maxDimensionPx ||
    height > LOGO_UPLOAD_LIMITS.maxDimensionPx
  ) {
    return `Logo dimensions must not exceed ${LOGO_UPLOAD_LIMITS.maxDimensionPx}×${LOGO_UPLOAD_LIMITS.maxDimensionPx}px.`;
  }

  return null;
}
