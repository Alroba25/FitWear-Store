"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/layout";
import { Badge } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { EDITORIAL_EASE, modalBackdropVariants } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { formatUnreadBadge } from "@/lib/notifications";
import { useNotifications } from "@/providers/notification-provider";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

type AdminNavIcon =
  | "dashboard"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "notifications"
  | "promotions"
  | "shipping"
  | "settings";

export const ADMIN_NAV_ITEMS: {
  label: string;
  labelKey: TranslationKey;
  href: string;
  icon: AdminNavIcon;
}[] = [
  {
    label: "Dashboard Overview",
    labelKey: "admin.nav.overview",
    href: "/admin",
    icon: "dashboard",
  },
  {
    label: "Products",
    labelKey: "admin.nav.products",
    href: "/admin/products",
    icon: "products",
  },
  {
    label: "Categories",
    labelKey: "admin.nav.categories",
    href: "/admin/categories",
    icon: "categories",
  },
  {
    label: "Orders",
    labelKey: "admin.nav.orders",
    href: "/admin/orders",
    icon: "orders",
  },
  {
    label: "Customers",
    labelKey: "admin.nav.customers",
    href: "/admin/customers",
    icon: "customers",
  },
  {
    label: "Notifications",
    labelKey: "admin.nav.notifications",
    href: "/admin/notifications",
    icon: "notifications",
  },
  {
    label: "Promotions",
    labelKey: "admin.nav.promotions",
    href: "/admin/promotions",
    icon: "promotions",
  },
  {
    label: "Shipping",
    labelKey: "admin.nav.shipping",
    href: "/admin/shipping",
    icon: "shipping",
  },
  {
    label: "Settings",
    labelKey: "admin.nav.settings",
    href: "/admin/settings",
    icon: "settings",
  },
];

function SidebarIcon({ icon }: { icon: AdminNavIcon }) {
  switch (icon) {
    case "dashboard":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <rect x="3" y="3" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="3" width="6" height="4" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="3" y="11" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="9" width="6" height="8" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "products":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <path d="M10 2.75L16.5 6.25V13.75L10 17.25L3.5 13.75V6.25L10 2.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M3.5 6.25L10 9.75L16.5 6.25M10 9.75V17.25" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case "categories":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4H8.2L9.8 5.75H15.5A1.5 1.5 0 0 1 17 7.25V14.5A1.5 1.5 0 0 1 15.5 16H4.5A1.5 1.5 0 0 1 3 14.5V5.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case "orders":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <path d="M4.25 6.75H15.75L14.95 15.5C14.88 16.22 14.28 16.75 13.56 16.75H6.44C5.72 16.75 5.12 16.22 5.05 15.5L4.25 6.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M7.25 6.75V5.75C7.25 4.23 8.48 3 10 3C11.52 3 12.75 4.23 12.75 5.75V6.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "customers":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <circle cx="8" cy="6.75" r="2.75" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3.25 16.25C3.55 13.6 5.5 12 8 12C10.5 12 12.45 13.6 12.75 16.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="14" cy="7.5" r="2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M14.25 12.25C15.7 12.45 16.8 13.5 17 15.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "notifications":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <path d="M15 13.5H5L6.25 11.75V8.5C6.25 6.43 7.93 4.75 10 4.75C12.07 4.75 13.75 6.43 13.75 8.5V11.75L15 13.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M8.5 15.5C8.85 16.25 9.38 16.5 10 16.5C10.62 16.5 11.15 16.25 11.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "promotions":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <path d="M3.5 10.2V4.75C3.5 4.06 4.06 3.5 4.75 3.5H10.2L16.5 9.8L10.3 16L3.5 10.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="7.25" cy="7.25" r="1" fill="currentColor" />
        </svg>
      );
    case "shipping":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <path d="M2.75 6.25H12V13.75H2.75V6.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 8.75H15.2L17.25 11V13.75H12V8.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="6.25" cy="14.75" r="1.5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="14.25" cy="14.75" r="1.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "settings":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5 shrink-0">
          <circle cx="10" cy="10" r="2.75" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 3.25V5M10 15V16.75M3.25 10H5M15 10H16.75M5.2 5.2L6.45 6.45M13.55 13.55L14.8 14.8M14.8 5.2L13.55 6.45M6.45 13.55L5.2 14.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const unreadBadge = formatUnreadBadge(unreadCount);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      onNavigate?.();
      router.push("/login");
    } catch (error) {
      setLogoutError(
        isApiError(error)
          ? error.message
          : "Unable to sign out right now. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-full flex-col bg-brand-black text-brand-off-white">
      {/* Logo */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-white/10 px-4",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        <BrandLogo
          surface="dark"
          size="sm"
          href="/admin"
          className={collapsed ? "w-14" : undefined}
        />
        {!collapsed ? (
          <Badge variant="gold" size="sm">
            Admin
          </Badge>
        ) : null}
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? t(item.labelKey) : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-editorial",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    collapsed && "justify-center px-2",
                    active
                      ? "bg-brand-gold text-brand-black"
                      : "text-brand-warm-beige/85 hover:bg-white/10 hover:text-brand-white",
                  )}
                >
                  <span className="relative inline-flex shrink-0">
                    <SidebarIcon icon={item.icon} />
                    {collapsed && item.icon === "notifications" && unreadBadge ? (
                      <span
                        aria-hidden="true"
                        className="absolute -end-1 -top-1 h-2 w-2 rounded-full bg-brand-gold"
                      />
                    ) : null}
                  </span>
                  {!collapsed ? (
                    <span className="flex flex-1 items-center justify-between gap-2 min-w-0">
                      <span className="truncate">{t(item.labelKey)}</span>
                      {item.icon === "notifications" && unreadBadge ? (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                            active
                              ? "bg-brand-black text-brand-gold"
                              : "bg-brand-gold text-brand-black",
                          )}
                        >
                          {unreadBadge}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer: View Store + Demo Admin Profile */}
      <div className="border-t border-white/10 p-3 space-y-3">
        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "View Store" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-white/15 px-3 py-2 text-xs font-medium tracking-[0.06em] uppercase text-brand-off-white transition-editorial hover:border-brand-gold hover:text-brand-gold",
            collapsed && "justify-center px-2",
          )}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
            <path d="M11 4H16V9M16 4L9.5 10.5M14 11.5V15.5H4.5V6H8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {!collapsed ? <span>{t("admin.viewStore")}</span> : null}
        </Link>

        {!collapsed ? (
          <div className="rounded-[var(--radius-sm)] bg-white/5 px-3 py-2.5 space-y-2">
            <div>
              <p className="truncate text-xs font-semibold text-brand-white">
                {user?.fullName ?? "Administrator"}
              </p>
              <p className="truncate text-[11px] text-brand-warm-beige/65">
                {user?.email ?? ""}
              </p>
            </div>
            {logoutError ? (
              <p role="alert" className="text-[11px] text-error">
                {logoutError}
              </p>
            ) : null}
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              className="w-full rounded-[var(--radius-sm)] border border-white/15 px-2.5 py-1.5 text-[11px] font-medium tracking-[0.06em] uppercase text-brand-warm-beige transition-editorial hover:border-brand-gold hover:text-brand-gold disabled:opacity-50 cursor-pointer"
            >
              {isLoggingOut ? "Signing Out..." : "Sign Out"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Fixed/Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:fixed lg:inset-y-0 lg:start-0 lg:z-30 lg:flex lg:flex-col transition-[width] duration-250 ease-out",
          collapsed ? "lg:w-20" : "lg:w-64",
        )}
      >
        <SidebarContent collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -end-3 top-14 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full border border-border-strong bg-surface text-brand-black shadow-editorial-xs transition-editorial hover:border-brand-gold hover:text-brand-gold cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-200",
              collapsed && "rotate-180",
            )}
          >
            <path
              d="M10 3.5L5.5 8L10 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </aside>

      {/* Mobile Off-Canvas Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="presentation">
            <motion.div
              aria-hidden="true"
              variants={modalBackdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={onCloseMobile}
              className="fixed inset-0 bg-brand-black/55 backdrop-blur-[2px]"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="relative z-10 h-full w-64 shadow-editorial-modal"
            >
              <SidebarContent collapsed={false} onNavigate={onCloseMobile} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
