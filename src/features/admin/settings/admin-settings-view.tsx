"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { BrandLogo } from "@/components/layout";
import {
  Badge,
  Button,
  Card,
  ServiceUnavailableState,
  Skeleton,
} from "@/components/ui";
import { AdminPageHeader } from "@/features/admin/components/admin-primitives";
import { cn } from "@/lib/cn";
import {
  LOGO_UPLOAD_LIMITS,
  validateLogoDimensions,
  validateLogoFile,
  type AdminStoreSettings,
  type AppLanguage,
  type AppTheme,
  type NotificationCategory,
} from "@/lib/settings-storage";
import { useSettings } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import {
  fetchAdminStoreSettings,
  restoreAdminStoreLogo,
  updateAdminStoreSettings,
  uploadAdminStoreLogo,
} from "@/services/settings.service";
import { isApiError } from "@/types/api";

type SettingsSectionId = "branding" | "language" | "theme" | "notifications";

function ToggleSwitch({
  id,
  checked,
  disabled,
  label,
  description,
  onChange,
}: {
  id: string;
  checked: boolean;
  disabled?: boolean;
  label: string;
  description: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-[var(--radius-md)] border border-border bg-background/70 px-4 py-3.5">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-heading cursor-pointer"
        >
          {label}
        </label>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        disabled={disabled}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-editorial cursor-pointer disabled:opacity-50",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
          checked
            ? "border-brand-gold bg-brand-gold"
            : "border-border-strong bg-surface-subtle",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-4 w-4 rounded-full bg-brand-white shadow-editorial-xs transition-transform duration-200",
            checked
              ? "translate-x-5 rtl:-translate-x-5"
              : "translate-x-1 rtl:-translate-x-1",
          )}
        />
      </button>
    </div>
  );
}

export function AdminSettingsView() {
  const {
    visitorPreferences,
    language,
    theme,
    resolvedTheme,
    setLanguage,
    setTheme,
    syncNotificationPreferences,
    applyStoreSettingsSnapshot,
    resetVisitorPreferences,
    t,
  } = useSettings();
  const toast = useToast();

  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>("branding");
  const [refreshToken, setRefreshToken] = useState(0);
  const [loadState, setLoadState] = useState<{
    token: number;
    adminSettings: AdminStoreSettings | null;
    errorMessage: string | null;
  }>({ token: -1, adminSettings: null, errorMessage: null });

  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [previewLogoUrl, setPreviewLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminStoreSettings(controller.signal)
      .then((adminSettings) => {
        if (controller.signal.aborted) return;
        setLoadState({ token: refreshToken, adminSettings, errorMessage: null });
        applyStoreSettingsSnapshot(adminSettings);
        syncNotificationPreferences(adminSettings.notifications);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadState({
          token: refreshToken,
          adminSettings: null,
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load store settings from the Backend.",
        });
      });

    return () => controller.abort();
  }, [refreshToken, applyStoreSettingsSnapshot, syncNotificationPreferences]);

  useEffect(() => {
    return () => {
      if (previewLogoUrl && previewLogoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewLogoUrl);
      }
    };
  }, [previewLogoUrl]);

  const isLoading = loadState.token !== refreshToken;
  const adminSettings =
    loadState.token === refreshToken ? loadState.adminSettings : null;
  const errorMessage =
    loadState.token === refreshToken ? loadState.errorMessage : null;

  const clearLogoPreview = () => {
    if (previewLogoUrl && previewLogoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewLogoUrl);
    }
    setPendingLogoFile(null);
    setPreviewLogoUrl(null);
    setLogoError(null);
  };

  const handleLogoFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLogoError(null);
    const fileError = validateLogoFile(file);
    if (fileError) {
      setLogoError(fileError);
      toast.error(fileError, {
        title: "Invalid Logo File",
        dedupeKey: "settings-logo-invalid",
      });
      event.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const dimError = validateLogoDimensions(
        img.naturalWidth,
        img.naturalHeight,
      );
      if (dimError) {
        URL.revokeObjectURL(objectUrl);
        setLogoError(dimError);
        toast.error(dimError, {
          title: "Invalid Logo Dimensions",
          dedupeKey: "settings-logo-dim",
        });
        return;
      }
      if (previewLogoUrl && previewLogoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewLogoUrl);
      }
      setPendingLogoFile(file);
      setPreviewLogoUrl(objectUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setLogoError("Could not decode the selected logo image.");
    };
    img.src = objectUrl;
    event.target.value = "";
  };

  const handleUploadGlobalLogo = async () => {
    if (!pendingLogoFile || isMutating) return;
    setIsMutating(true);
    setLogoError(null);
    try {
      const updated = await uploadAdminStoreLogo(pendingLogoFile);
      setLoadState({ token: refreshToken, adminSettings: updated, errorMessage: null });
      applyStoreSettingsSnapshot(updated);
      clearLogoPreview();
      toast.success("Website logo uploaded to Cloudinary and applied globally.", {
        title: "Global Logo Updated",
        category: "adminActions",
        dedupeKey: "settings-logo-uploaded",
      });
    } catch (error) {
      toast.apiError(error, "Unable to upload store logo right now.", {
        dedupeKey: "settings-logo-upload-err",
      });
      setLogoError(
        isApiError(error) ? error.message : "Failed to upload store logo.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleRestoreDefaultLogo = async () => {
    if (isMutating) return;
    setIsMutating(true);
    setLogoError(null);
    try {
      const updated = await restoreAdminStoreLogo();
      setLoadState({ token: refreshToken, adminSettings: updated, errorMessage: null });
      applyStoreSettingsSnapshot(updated);
      clearLogoPreview();
      toast.success("Official FitWear default logo restored for all visitors.", {
        title: "Default Logo Restored",
        category: "adminActions",
        dedupeKey: "settings-logo-restored",
      });
    } catch (error) {
      toast.apiError(error, "Unable to restore default logo.", {
        dedupeKey: "settings-logo-restore-err",
      });
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateStoreDefaultLanguage = async (nextLang: AppLanguage) => {
    if (isMutating || !adminSettings || adminSettings.defaultLanguage === nextLang)
      return;
    setIsMutating(true);
    try {
      const updated = await updateAdminStoreSettings({
        defaultLanguage: nextLang,
      });
      setLoadState({ token: refreshToken, adminSettings: updated, errorMessage: null });
      applyStoreSettingsSnapshot(updated);
      toast.success(
        nextLang === "ar"
          ? "تم حفظ العربية كلغة افتراضية للمتجر في قاعدة البيانات."
          : "Store default language saved as English in MongoDB.",
        {
          title: "Store Default Saved",
          category: "adminActions",
          dedupeKey: `settings-store-lang-${nextLang}`,
        },
      );
    } catch (error) {
      toast.apiError(error, "Unable to save store default language.", {
        dedupeKey: "settings-store-lang-err",
      });
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateStoreDefaultTheme = async (nextTheme: AppTheme) => {
    if (isMutating || !adminSettings || adminSettings.defaultTheme === nextTheme)
      return;
    setIsMutating(true);
    try {
      const updated = await updateAdminStoreSettings({
        defaultTheme: nextTheme,
      });
      setLoadState({ token: refreshToken, adminSettings: updated, errorMessage: null });
      applyStoreSettingsSnapshot(updated);
      toast.success(`Store default theme saved as ${nextTheme} in MongoDB.`, {
        title: "Store Default Saved",
        category: "adminActions",
        dedupeKey: `settings-store-theme-${nextTheme}`,
      });
    } catch (error) {
      toast.apiError(error, "Unable to save store default theme.", {
        dedupeKey: "settings-store-theme-err",
      });
    } finally {
      setIsMutating(false);
    }
  };

  const handleTogglePersistedNotification = async (
    category: NotificationCategory,
    enabled: boolean,
  ) => {
    if (isMutating || !adminSettings) return;
    setIsMutating(true);
    try {
      const updated = await updateAdminStoreSettings({
        notifications: { [category]: enabled },
      });
      setLoadState({ token: refreshToken, adminSettings: updated, errorMessage: null });
      syncNotificationPreferences(updated.notifications);
      toast.info(
        enabled
          ? "Notification preference enabled and saved."
          : "Notification preference muted and saved.",
        {
          title: "Preference Saved",
          dedupeKey: `settings-notif-${category}`,
        },
      );
    } catch (error) {
      toast.apiError(error, "Unable to update notification preference.", {
        dedupeKey: `settings-notif-err-${category}`,
      });
    } finally {
      setIsMutating(false);
    }
  };

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-6">
        <Skeleton className="h-14 w-full rounded-[var(--radius-md)]" />
        <Skeleton className="h-72 w-full rounded-[var(--radius-md)]" />
      </div>
    );
  }

  if (errorMessage || !adminSettings) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          title={t("settings.title")}
          description={t("settings.description")}
        />
        <ServiceUnavailableState
          compact
          title="Unable to Load Store Settings"
          description={errorMessage ?? "Could not reach the FitWear settings API."}
          onRetry={() => setRefreshToken((n) => n + 1)}
          retryLabel="Retry Loading"
          showHomeAction={false}
        />
      </div>
    );
  }

  const sectionTabs: { id: SettingsSectionId; label: string }[] = [
    { id: "branding", label: t("settings.tab.branding") },
    { id: "language", label: t("settings.tab.language") },
    { id: "theme", label: t("settings.tab.theme") },
    { id: "notifications", label: t("settings.tab.notifications") },
  ];

  const displayedLogo = previewLogoUrl ?? adminSettings.logoUrl;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={t("settings.title")}
        description="Manage MongoDB-persisted global store defaults, Cloudinary brand logo, and your personal browser overrides."
        badge="MongoDB + Cloudinary"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetVisitorPreferences();
              toast.info("Personal browser language & theme overrides cleared.", {
                title: "Overrides Reset",
                dedupeKey: "settings-visitor-reset",
              });
            }}
          >
            Reset Personal Overrides
          </Button>
        }
      />

      {/* Section Navigation */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {sectionTabs.map((tab) => {
          const isSelected = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveSection(tab.id)}
              className={cn(
                "inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] px-4 text-xs font-medium tracking-[0.06em] uppercase transition-editorial cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                isSelected
                  ? "bg-brand-black text-brand-white shadow-editorial-xs"
                  : "border border-border-strong bg-surface text-brand-charcoal hover:border-brand-black",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Global Logo Management (Cloudinary + MongoDB) */}
      {activeSection === "branding" ? (
        <Card variant="elevated" padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div>
              <h3 className="font-display text-xl font-medium text-heading">
                {t("settings.logo.title")}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Upload a PNG, WebP, JPEG, or SVG logo (max 2 MB, 40–1600px).
                Stored on Cloudinary and applied globally for all visitors.
              </p>
            </div>
            <Badge
              variant={adminSettings.logoUrl ? "gold" : "outline"}
              size="sm"
            >
              {adminSettings.logoUrl
                ? "Global Cloudinary Logo Active"
                : t("settings.logo.defaultActive")}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[var(--radius-md)] border border-border bg-[#FAF9F6] p-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#5C5954]">
                {t("settings.logo.currentLight")}
              </p>
              <div className="mt-4 flex min-h-20 items-center justify-center">
                <BrandLogo
                  surface="light"
                  size="lg"
                  href=""
                  overrideSrc={displayedLogo}
                />
              </div>
            </div>

            <div className="rounded-[var(--radius-md)] border border-white/10 bg-[#111111] p-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#D6CCBF]">
                {t("settings.logo.currentDark")}
              </p>
              <div className="mt-4 flex min-h-20 items-center justify-center">
                <BrandLogo
                  surface="dark"
                  size="lg"
                  href=""
                  overrideSrc={displayedLogo}
                />
              </div>
            </div>
          </div>

          {logoError ? (
            <p
              role="alert"
              className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger-bg px-3.5 py-2.5 text-xs text-danger"
            >
              {logoError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept={LOGO_UPLOAD_LIMITS.allowedMimeTypes.join(",")}
              onChange={handleLogoFileSelect}
              className="sr-only"
              aria-label="Upload global store logo"
            />
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isMutating}
              onClick={() => fileInputRef.current?.click()}
            >
              {t("settings.logo.upload")}
            </Button>

            {pendingLogoFile ? (
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  isLoading={isMutating}
                  loadingText="Uploading..."
                  onClick={() => void handleUploadGlobalLogo()}
                >
                  Save Global Logo
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  disabled={isMutating}
                  onClick={clearLogoPreview}
                >
                  {t("settings.logo.cancelPreview")}
                </Button>
              </>
            ) : null}

            {adminSettings.logoUrl ? (
              <Button
                type="button"
                variant="secondary"
                size="md"
                isLoading={isMutating}
                loadingText="Restoring..."
                onClick={() => void handleRestoreDefaultLogo()}
              >
                {t("settings.logo.restoreDefault")}
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      {/* 2. Language: Store Default (Global) + Visitor Override (Local) */}
      {activeSection === "language" ? (
        <div className="space-y-6">
          <Card variant="elevated" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h3 className="font-display text-xl font-medium text-heading">
                  Store Default Language (Global)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Persisted in MongoDB. New visitors automatically receive this
                  language until they choose a personal preference.
                </p>
              </div>
              <Badge variant="gold" size="sm">
                Global Default
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    id: "en",
                    title: t("settings.language.english"),
                    desc: t("settings.language.englishDesc"),
                    badge: "LTR",
                  },
                  {
                    id: "ar",
                    title: t("settings.language.arabic"),
                    desc: t("settings.language.arabicDesc"),
                    badge: "RTL",
                  },
                ] as const
              ).map((option) => {
                const selected = adminSettings.defaultLanguage === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isMutating}
                    onClick={() =>
                      void handleUpdateStoreDefaultLanguage(option.id)
                    }
                    className={cn(
                      "flex items-start justify-between gap-3 rounded-[var(--radius-md)] border p-5 text-start transition-editorial cursor-pointer disabled:opacity-60",
                      selected
                        ? "border-brand-gold bg-accent-soft/50 shadow-editorial-xs"
                        : "border-border bg-background hover:border-border-strong",
                    )}
                  >
                    <div>
                      <p className="text-sm font-semibold text-heading">
                        {option.title}
                      </p>
                      <p className="mt-1 text-xs text-muted">{option.desc}</p>
                    </div>
                    <Badge variant={selected ? "gold" : "outline"} size="sm">
                      {option.badge}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card variant="default" padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-heading">
                  Your Personal Browser Language Override
                </h4>
                <p className="mt-0.5 text-xs text-muted">
                  Active now: <strong>{language.toUpperCase()}</strong> (
                  {visitorPreferences.languageOverride
                    ? "Personal override"
                    : "Inheriting store default"}
                  )
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={
                    visitorPreferences.languageOverride === null
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setLanguage(null)}
                >
                  Use Store Default
                </Button>
                <Button
                  type="button"
                  variant={
                    visitorPreferences.languageOverride === "en"
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setLanguage("en")}
                >
                  English
                </Button>
                <Button
                  type="button"
                  variant={
                    visitorPreferences.languageOverride === "ar"
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setLanguage("ar")}
                >
                  العربية
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* 3. Theme: Store Default (Global) + Visitor Override (Local) */}
      {activeSection === "theme" ? (
        <div className="space-y-6">
          <Card variant="elevated" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h3 className="font-display text-xl font-medium text-heading">
                  Store Default Theme (Global)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Persisted in MongoDB for new visitors. Individual visitors can
                  override their theme locally in their browser.
                </p>
              </div>
              <Badge variant="gold" size="sm">
                Active: {resolvedTheme === "dark" ? "Dark" : "Light"}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(
                [
                  {
                    id: "light",
                    title: t("settings.theme.light"),
                    desc: t("settings.theme.lightDesc"),
                    previewClass: "bg-[#FAF9F6] border-[#E8E1D8]",
                    barClass: "bg-[#111111]",
                  },
                  {
                    id: "dark",
                    title: t("settings.theme.dark"),
                    desc: t("settings.theme.darkDesc"),
                    previewClass: "bg-[#121211] border-[#2D2A26]",
                    barClass: "bg-[#C4A668]",
                  },
                  {
                    id: "system",
                    title: t("settings.theme.system"),
                    desc: t("settings.theme.systemDesc"),
                    previewClass:
                      "bg-gradient-to-r from-[#FAF9F6] via-[#FAF9F6] to-[#121211] border-border-strong",
                    barClass: "bg-[#B89B5E]",
                  },
                ] as const
              ).map((option) => {
                const selected = adminSettings.defaultTheme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isMutating}
                    onClick={() => void handleUpdateStoreDefaultTheme(option.id)}
                    className={cn(
                      "flex flex-col rounded-[var(--radius-md)] border p-4 text-start transition-editorial cursor-pointer disabled:opacity-60",
                      selected
                        ? "border-brand-gold bg-accent-soft/50 shadow-editorial-xs"
                        : "border-border bg-background hover:border-border-strong",
                    )}
                  >
                    <div
                      aria-hidden="true"
                      className={cn(
                        "mb-3 flex h-14 w-full items-end rounded-[var(--radius-sm)] border p-2",
                        option.previewClass,
                      )}
                    >
                      <span
                        className={cn("h-2 w-10 rounded-full", option.barClass)}
                      />
                    </div>
                    <p className="text-sm font-semibold text-heading">
                      {option.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {option.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card variant="default" padding="md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-heading">
                  Your Personal Browser Theme Override
                </h4>
                <p className="mt-0.5 text-xs text-muted">
                  Active mode: <strong>{theme}</strong> (
                  {visitorPreferences.themeOverride
                    ? "Personal override"
                    : "Inheriting store default"}
                  )
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={
                    visitorPreferences.themeOverride === null
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setTheme(null)}
                >
                  Store Default
                </Button>
                <Button
                  type="button"
                  variant={
                    visitorPreferences.themeOverride === "light"
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setTheme("light")}
                >
                  Light
                </Button>
                <Button
                  type="button"
                  variant={
                    visitorPreferences.themeOverride === "dark"
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setTheme("dark")}
                >
                  Dark
                </Button>
                <Button
                  type="button"
                  variant={
                    visitorPreferences.themeOverride === "system"
                      ? "primary"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => setTheme("system")}
                >
                  System
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* 4. Persisted Admin Notification Preferences */}
      {activeSection === "notifications" ? (
        <Card variant="elevated" padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div>
              <h3 className="font-display text-xl font-medium text-heading">
                {t("settings.notifications.title")}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t("settings.notifications.subtitle")}
              </p>
            </div>
            <Badge variant="gold" size="sm">
              Saved in MongoDB
            </Badge>
          </div>

          <div className="space-y-3">
            <ToggleSwitch
              id="notif-orders"
              disabled={isMutating}
              checked={adminSettings.notifications.orderActivity}
              label={t("settings.notifications.orders")}
              description={t("settings.notifications.ordersDesc")}
              onChange={(next) =>
                void handleTogglePersistedNotification("orderActivity", next)
              }
            />
            <ToggleSwitch
              id="notif-cart"
              disabled={isMutating}
              checked={adminSettings.notifications.cartAndStock}
              label={t("settings.notifications.cart")}
              description={t("settings.notifications.cartDesc")}
              onChange={(next) =>
                void handleTogglePersistedNotification("cartAndStock", next)
              }
            />
            <ToggleSwitch
              id="notif-account"
              disabled={isMutating}
              checked={adminSettings.notifications.accountFeedback}
              label={t("settings.notifications.account")}
              description={t("settings.notifications.accountDesc")}
              onChange={(next) =>
                void handleTogglePersistedNotification("accountFeedback", next)
              }
            />
            <ToggleSwitch
              id="notif-admin"
              disabled={isMutating}
              checked={adminSettings.notifications.adminActions}
              label={t("settings.notifications.admin")}
              description={t("settings.notifications.adminDesc")}
              onChange={(next) =>
                void handleTogglePersistedNotification("adminActions", next)
              }
            />
          </div>

          <p className="rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-xs text-muted">
            These preferences are persisted in MongoDB and control in-app Toast
            categories. Email, SMS, and web-push delivery require external
            providers not yet configured.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
