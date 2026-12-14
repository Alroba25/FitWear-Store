"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { translate, type TranslationKey } from "@/lib/i18n";
import {
  DEFAULT_PUBLIC_STORE_SETTINGS,
  DEFAULT_VISITOR_PREFERENCES,
  getLanguageDirection,
  resolveEffectiveLanguage,
  resolveEffectiveThemeMode,
  resolveTheme,
  sanitizeVisitorPreferences,
  SETTINGS_STORAGE_KEY,
  type AppLanguage,
  type AppTheme,
  type NotificationCategory,
  type NotificationPreferences,
  type PublicStoreSettings,
  type ResolvedTheme,
  type VisitorPreferences,
} from "@/lib/settings-storage";
import {
  clearPublicSettingsCache,
  fetchPublicStoreSettings,
} from "@/services/settings.service";

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedVisitorPrefs: VisitorPreferences = DEFAULT_VISITOR_PREFERENCES;

function emitPrefsChange() {
  for (const listener of listeners) {
    listener();
  }
}

function readVisitorPrefsSnapshot(): VisitorPreferences {
  if (typeof window === "undefined") return DEFAULT_VISITOR_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw === cachedRaw) return cachedVisitorPrefs;

    cachedRaw = raw;
    if (!raw) {
      cachedVisitorPrefs = DEFAULT_VISITOR_PREFERENCES;
      return cachedVisitorPrefs;
    }

    cachedVisitorPrefs = sanitizeVisitorPreferences(JSON.parse(raw));
    return cachedVisitorPrefs;
  } catch {
    cachedRaw = null;
    cachedVisitorPrefs = DEFAULT_VISITOR_PREFERENCES;
    return cachedVisitorPrefs;
  }
}

function getServerVisitorPrefsSnapshot(): VisitorPreferences {
  return DEFAULT_VISITOR_PREFERENCES;
}

function writeVisitorPrefs(next: VisitorPreferences): void {
  const sanitized = sanitizeVisitorPreferences(next);
  const serialized = JSON.stringify(sanitized);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, serialized);
    } catch {
      // Ignore quota errors
    }
  }

  cachedRaw = serialized;
  cachedVisitorPrefs = sanitized;
  emitPrefsChange();
}

function subscribeToVisitorPrefs(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SETTINGS_STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export interface SettingsContextValue {
  /** Global store settings hydrated from MongoDB (`GET /settings/public`). */
  storeSettings: PublicStoreSettings;
  isLoadingStoreSettings: boolean;
  /** Individual visitor overrides persisted locally. */
  visitorPreferences: VisitorPreferences;
  /** Effective active language (visitor override ?? store default). */
  language: AppLanguage;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  /** Effective theme mode (visitor override ?? store default). */
  theme: AppTheme;
  resolvedTheme: ResolvedTheme;
  /** Global Cloudinary logo URL (or `null` for official default FitWear logo). */
  customLogoDataUrl: string | null;
  /** Active UI notification preferences. */
  settings: { notifications: NotificationPreferences };
  setLanguage: (language: AppLanguage | null) => void;
  setTheme: (theme: AppTheme | null) => void;
  setNotificationPreference: (
    category: NotificationCategory,
    enabled: boolean,
  ) => void;
  syncNotificationPreferences: (prefs: NotificationPreferences) => void;
  applyStoreSettingsSnapshot: (next: PublicStoreSettings) => void;
  refreshStoreSettings: () => Promise<void>;
  resetVisitorPreferences: () => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const visitorPreferences = useSyncExternalStore(
    subscribeToVisitorPrefs,
    readVisitorPrefsSnapshot,
    getServerVisitorPrefsSnapshot,
  );

  const [storeSettings, setStoreSettings] = useState<PublicStoreSettings>(
    DEFAULT_PUBLIC_STORE_SETTINGS,
  );
  const [isLoadingStoreSettings, setIsLoadingStoreSettings] = useState(true);
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);

  // Hydrate global store settings from Backend `GET /settings/public`
  useEffect(() => {
    const controller = new AbortController();

    fetchPublicStoreSettings({ signal: controller.signal })
      .then((loaded) => {
        if (controller.signal.aborted) return;
        setStoreSettings(loaded);
        setIsLoadingStoreSettings(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        // Safe defaults when Backend is unreachable
        setIsLoadingStoreSettings(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setSystemPrefersDark(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const language = resolveEffectiveLanguage(
    visitorPreferences.languageOverride,
    storeSettings.defaultLanguage,
  );
  const theme = resolveEffectiveThemeMode(
    visitorPreferences.themeOverride,
    storeSettings.defaultTheme,
  );
  const resolvedTheme = resolveTheme(theme, systemPrefersDark);
  const dir = getLanguageDirection(language);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.lang = language;
    root.dir = dir;
    root.dataset.theme = resolvedTheme;
  }, [language, dir, resolvedTheme]);

  const setLanguage = useCallback((languageOverride: AppLanguage | null) => {
    const current = readVisitorPrefsSnapshot();
    writeVisitorPrefs({ ...current, languageOverride });
  }, []);

  const setTheme = useCallback((themeOverride: AppTheme | null) => {
    const current = readVisitorPrefsSnapshot();
    writeVisitorPrefs({ ...current, themeOverride });
  }, []);

  const setNotificationPreference = useCallback(
    (category: NotificationCategory, enabled: boolean) => {
      const current = readVisitorPrefsSnapshot();
      writeVisitorPrefs({
        ...current,
        notifications: {
          ...current.notifications,
          [category]: enabled,
        },
      });
    },
    [],
  );

  const syncNotificationPreferences = useCallback(
    (notifications: NotificationPreferences) => {
      const current = readVisitorPrefsSnapshot();
      writeVisitorPrefs({ ...current, notifications });
    },
    [],
  );

  const applyStoreSettingsSnapshot = useCallback(
    (next: PublicStoreSettings) => {
      setStoreSettings(next);
    },
    [],
  );

  const refreshStoreSettings = useCallback(async () => {
    clearPublicSettingsCache();
    try {
      const loaded = await fetchPublicStoreSettings({ forceRefresh: true });
      setStoreSettings(loaded);
    } catch {
      // Keep current snapshot on transient failure
    }
  }, []);

  const resetVisitorPreferences = useCallback(() => {
    writeVisitorPrefs(DEFAULT_VISITOR_PREFERENCES);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(language, key, params),
    [language],
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      storeSettings,
      isLoadingStoreSettings,
      visitorPreferences,
      language,
      dir,
      isRtl: dir === "rtl",
      theme,
      resolvedTheme,
      customLogoDataUrl: storeSettings.logoUrl,
      settings: { notifications: visitorPreferences.notifications },
      setLanguage,
      setTheme,
      setNotificationPreference,
      syncNotificationPreferences,
      applyStoreSettingsSnapshot,
      refreshStoreSettings,
      resetVisitorPreferences,
      t,
    }),
    [
      storeSettings,
      isLoadingStoreSettings,
      visitorPreferences,
      language,
      dir,
      theme,
      resolvedTheme,
      setLanguage,
      setTheme,
      setNotificationPreference,
      syncNotificationPreferences,
      applyStoreSettingsSnapshot,
      refreshStoreSettings,
      resetVisitorPreferences,
      t,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return ctx;
}

export function useTranslation() {
  const { t, language, dir, isRtl } = useSettings();
  return { t, language, dir, isRtl };
}
