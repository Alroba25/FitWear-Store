"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminNotificationBell } from "@/features/admin/notifications/admin-notification-bell";
import { useAuth } from "@/features/auth";
import { getInitials } from "@/lib/format";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import { clearAdminAnalyticsCache } from "@/services/admin-analytics.service";
import { isApiError } from "@/types/api";

function derivePageTitleKey(pathname: string): TranslationKey {
  if (pathname === "/admin") return "admin.nav.overview";
  if (pathname.startsWith("/admin/products")) return "admin.productsTitle";
  if (pathname.startsWith("/admin/categories")) return "admin.categoriesTitle";
  if (pathname.startsWith("/admin/orders")) return "admin.ordersTitle";
  if (pathname.startsWith("/admin/customers")) return "admin.customersTitle";
  if (pathname.startsWith("/admin/notifications")) return "admin.notifications.title";
  if (pathname.startsWith("/admin/promotions")) return "admin.promotionsTitle";
  if (pathname.startsWith("/admin/shipping")) return "admin.shippingTitle";
  if (pathname.startsWith("/admin/settings")) return "settings.title";
  return "nav.adminDashboard";
}

export interface AdminHeaderProps {
  onOpenMobileSidebar: () => void;
}

export function AdminHeader({ onOpenMobileSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const title = t(derivePageTitleKey(pathname));
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const menusRef = useRef<HTMLDivElement>(null);

  const adminName = user?.fullName ?? "Administrator";
  const adminEmail = user?.email ?? "";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      clearAdminAnalyticsCache();
      setProfileOpen(false);
      toast.success("You have been signed out.", {
        title: "Signed Out",
        dedupeKey: "admin-logout",
      });
      router.push("/login");
    } catch (error) {
      toast.apiError(
        error,
        "Unable to sign out right now. Please try again.",
        { dedupeKey: "admin-logout-error" },
      );
      setLogoutError(
        isApiError(error)
          ? error.message
          : "Unable to sign out right now. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  useEffect(() => {
    if (!notificationsOpen && !profileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        menusRef.current &&
        !menusRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [notificationsOpen, profileOpen]);

  const handleQuickSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    router.push(`/admin/products`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Breadcrumb & Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open admin menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border text-brand-black transition-editorial hover:bg-surface-subtle lg:hidden cursor-pointer"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
            <path
              d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H13.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium tracking-[0.08em] uppercase text-muted">
            {t("nav.adminDashboard")}
          </p>
          <h1 className="truncate text-sm font-semibold text-heading sm:text-base">
            {title}
          </h1>
        </div>
      </div>

      {/* Right: Quick Search, Notifications & Profile */}
      <div ref={menusRef} className="flex items-center gap-2 sm:gap-3">
        <form
          onSubmit={handleQuickSearch}
          role="search"
          className="relative hidden md:block md:w-56 lg:w-64"
        >
          <label htmlFor="admin-global-search" className="sr-only">
            {t("admin.searchPlaceholder")}
          </label>
          <input
            id="admin-global-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t("admin.searchPlaceholder")}
            className="h-9 w-full rounded-[var(--radius-sm)] border border-border-strong bg-background px-3 text-xs text-brand-black placeholder:text-subtle transition-editorial focus:border-brand-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
          />
        </form>

        {/* Real-Time Admin Notifications Bell & Dropdown */}
        <AdminNotificationBell
          isOpen={notificationsOpen}
          onToggle={() => {
            setNotificationsOpen((prev) => !prev);
            setProfileOpen(false);
          }}
          onClose={() => setNotificationsOpen(false)}
        />

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            aria-expanded={profileOpen}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-heading transition-editorial hover:border-brand-black cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-black text-[11px] font-semibold text-brand-gold">
              {getInitials(adminName, "AD")}
            </span>
            <span className="hidden max-w-[130px] truncate sm:inline">
              {adminName}
            </span>
          </button>

          {profileOpen ? (
            <div className="absolute end-0 mt-2 w-56 rounded-[var(--radius-md)] border border-border bg-surface p-2 shadow-editorial-lg">
              <div className="border-b border-border px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-heading">
                  {adminName}
                </p>
                <p className="truncate text-[11px] text-muted">{adminEmail}</p>
              </div>
              <div className="mt-1 space-y-0.5">
                <Link
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="block rounded-[var(--radius-sm)] px-2.5 py-2 text-xs text-brand-charcoal hover:bg-surface-subtle hover:text-brand-black"
                >
                  {t("settings.title")}
                </Link>
                <Link
                  href="/"
                  onClick={() => setProfileOpen(false)}
                  className="block rounded-[var(--radius-sm)] px-2.5 py-2 text-xs text-brand-charcoal hover:bg-surface-subtle hover:text-brand-black"
                >
                  {t("admin.viewStore")}
                </Link>
              </div>
              {logoutError ? (
                <p
                  role="alert"
                  className="mt-1.5 rounded-[var(--radius-sm)] bg-error/10 px-2.5 py-1.5 text-[11px] text-error"
                >
                  {logoutError}
                </p>
              ) : null}
              <div className="mt-1.5 border-t border-border pt-1.5">
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="block w-full rounded-[var(--radius-sm)] px-2.5 py-2 text-start text-xs font-medium text-brand-charcoal hover:bg-surface-subtle hover:text-error disabled:opacity-50 cursor-pointer"
                >
                  {isLoggingOut ? t("nav.signingOut") : t("nav.signOut")}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
