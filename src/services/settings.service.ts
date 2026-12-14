import { API_ENDPOINTS } from "../constants/api";
import { apiClient } from "../lib/api-client";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type AdminStoreSettings,
  type AppLanguage,
  type AppTheme,
  type NotificationPreferences,
  type PublicStoreSettings,
} from "../lib/settings-storage";
import type { BackendApiResponse } from "../types/api";

interface BackendPublicSettingsDto {
  logo?: {
    url?: string | null;
    width?: number | null;
    height?: number | null;
  };
  defaultLanguage?: AppLanguage;
  defaultTheme?: AppTheme;
  updatedAt?: string | null;
}

interface BackendAdminSettingsDto extends BackendPublicSettingsDto {
  logo?: {
    url?: string | null;
    publicId?: string | null;
    width?: number | null;
    height?: number | null;
    updatedAt?: string | null;
  };
  notifications?: Partial<NotificationPreferences>;
}

interface SettingsResponseData<T> {
  settings: T;
}

export interface UpdateStoreSettingsPayload {
  defaultLanguage?: AppLanguage;
  defaultTheme?: AppTheme;
  notifications?: Partial<NotificationPreferences>;
}

function adaptPublicSettings(dto?: BackendPublicSettingsDto): PublicStoreSettings {
  return {
    logoUrl: dto?.logo?.url ?? null,
    logoWidth: dto?.logo?.width ?? null,
    logoHeight: dto?.logo?.height ?? null,
    defaultLanguage: dto?.defaultLanguage === "ar" ? "ar" : "en",
    defaultTheme:
      dto?.defaultTheme === "dark" || dto?.defaultTheme === "system"
        ? dto.defaultTheme
        : "light",
    updatedAt: dto?.updatedAt ?? null,
  };
}

function adaptAdminSettings(dto?: BackendAdminSettingsDto): AdminStoreSettings {
  const base = adaptPublicSettings(dto);
  return {
    ...base,
    logoPublicId: dto?.logo?.publicId ?? null,
    notifications: {
      orderActivity:
        dto?.notifications?.orderActivity ??
        DEFAULT_NOTIFICATION_PREFERENCES.orderActivity,
      cartAndStock:
        dto?.notifications?.cartAndStock ??
        DEFAULT_NOTIFICATION_PREFERENCES.cartAndStock,
      accountFeedback:
        dto?.notifications?.accountFeedback ??
        DEFAULT_NOTIFICATION_PREFERENCES.accountFeedback,
      adminActions:
        dto?.notifications?.adminActions ??
        DEFAULT_NOTIFICATION_PREFERENCES.adminActions,
    },
  };
}

const PUBLIC_CACHE_TTL_MS = 60_000;
let cachedPublicSettings: {
  data: PublicStoreSettings;
  expiresAt: number;
} | null = null;
let inFlightPublicSettings: Promise<PublicStoreSettings> | null = null;

export function clearPublicSettingsCache(): void {
  cachedPublicSettings = null;
  inFlightPublicSettings = null;
}

/**
 * Fetches non-sensitive global store settings from `GET /settings/public`.
 */
export async function fetchPublicStoreSettings(options?: {
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<PublicStoreSettings> {
  if (
    !options?.forceRefresh &&
    cachedPublicSettings &&
    Date.now() < cachedPublicSettings.expiresAt
  ) {
    return cachedPublicSettings.data;
  }

  if (!options?.forceRefresh && !options?.signal && inFlightPublicSettings) {
    return inFlightPublicSettings;
  }

  const request = apiClient
    .get<BackendApiResponse<SettingsResponseData<BackendPublicSettingsDto>>>(
      API_ENDPOINTS.settings.public,
      { signal: options?.signal },
    )
    .then((response) => {
      const adapted = adaptPublicSettings(response.data?.settings);
      cachedPublicSettings = {
        data: adapted,
        expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS,
      };
      return adapted;
    })
    .finally(() => {
      inFlightPublicSettings = null;
    });

  if (!options?.signal) {
    inFlightPublicSettings = request;
  }

  return request;
}

/**
 * Fetches full Admin store settings from `GET /settings` (Admin-only).
 */
export async function fetchAdminStoreSettings(
  signal?: AbortSignal,
): Promise<AdminStoreSettings> {
  const response = await apiClient.get<
    BackendApiResponse<SettingsResponseData<BackendAdminSettingsDto>>
  >(API_ENDPOINTS.settings.admin, { signal });
  return adaptAdminSettings(response.data?.settings);
}

/**
 * Updates global store defaults and persisted Admin notification preferences via `PATCH /settings`.
 */
export async function updateAdminStoreSettings(
  payload: UpdateStoreSettingsPayload,
): Promise<AdminStoreSettings> {
  const response = await apiClient.patch<
    BackendApiResponse<SettingsResponseData<BackendAdminSettingsDto>>
  >(API_ENDPOINTS.settings.update, payload);
  clearPublicSettingsCache();
  return adaptAdminSettings(response.data?.settings);
}

/**
 * Uploads a new global store logo to Cloudinary via `POST /settings/logo`.
 */
export async function uploadAdminStoreLogo(
  file: File,
): Promise<AdminStoreSettings> {
  const formData = new FormData();
  formData.append("logo", file);

  const response = await apiClient.post<
    BackendApiResponse<SettingsResponseData<BackendAdminSettingsDto>>
  >(API_ENDPOINTS.settings.uploadLogo, formData);
  clearPublicSettingsCache();
  return adaptAdminSettings(response.data?.settings);
}

/**
 * Restores the default FitWear logo and cleans up Cloudinary via `DELETE /settings/logo`.
 */
export async function restoreAdminStoreLogo(): Promise<AdminStoreSettings> {
  const response = await apiClient.delete<
    BackendApiResponse<SettingsResponseData<BackendAdminSettingsDto>>
  >(API_ENDPOINTS.settings.restoreLogo);
  clearPublicSettingsCache();
  return adaptAdminSettings(response.data?.settings);
}
