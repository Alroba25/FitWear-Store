"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandLogo } from "@/components/layout";
import { Badge, Container } from "@/components/ui";
import { AuthGuard, useAuth } from "@/features/auth";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { formatUnreadBadge } from "@/lib/notifications";
import { useNotifications } from "@/providers/notification-provider";
import { useTranslation } from "@/providers/settings-provider";
import { useWishlist } from "@/providers/wishlist-provider";
import { isApiError } from "@/types/api";

type AccountNavIcon =
  | "overview"
  | "profile"
  | "orders"
  | "notifications"
  | "wishlist"
  | "addresses"
  | "password";

const ACCOUNT_NAV_ITEMS: {
  labelKey: TranslationKey;
  href: string;
  icon: AccountNavIcon;
}[] = [
  { labelKey: "account.nav.overview", href: "/account", icon: "overview" },
  {
    labelKey: "account.nav.profile",
    href: "/account/profile",
    icon: "profile",
  },
  {
    labelKey: "account.nav.orders",
    href: "/account/orders",
    icon: "orders",
  },
  {
    labelKey: "account.nav.notifications",
    href: "/account/notifications",
    icon: "notifications",
  },
  {
    labelKey: "account.nav.wishlist",
    href: "/account/wishlist",
    icon: "wishlist",
  },
  {
    labelKey: "account.nav.addresses",
    href: "/account/addresses",
    icon: "addresses",
  },
  {
    labelKey: "account.nav.password",
    href: "/account/password",
    icon: "password",
  },
];

function NavIcon({ icon }: { icon: AccountNavIcon }) {
  switch (icon) {
    case "overview":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <rect x="3" y="3" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="3" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="3" y="11" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="11" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "profile":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <circle cx="10" cy="6.75" r="3" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M4.5 16.25C4.8 13.4 7.1 11.75 10 11.75C12.9 11.75 15.2 13.4 15.5 16.25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "orders":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <path
            d="M4.25 6.75H15.75L14.95 15.5C14.88 16.22 14.28 16.75 13.56 16.75H6.44C5.72 16.75 5.12 16.22 5.05 15.5L4.25 6.75Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M7.25 6.75V5.75C7.25 4.23 8.48 3 10 3C11.52 3 12.75 4.23 12.75 5.75V6.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "notifications":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <path
            d="M10 3.25C7.38 3.25 5.5 5.25 5.5 7.75V10.5L4.25 13.25H15.75L14.5 10.5V7.75C14.5 5.25 12.62 3.25 10 3.25Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 15.5C8.85 16.25 9.38 16.75 10 16.75C10.62 16.75 11.15 16.25 11.5 15.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "wishlist":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <path
            d="M10 16.25L4.3 10.95C2.75 9.45 2.75 6.95 4.3 5.45C5.75 4.05 8.15 4.1 9.55 5.6L10 6.1L10.45 5.6C11.85 4.1 14.25 4.05 15.7 5.45C17.25 6.95 17.25 9.45 15.7 10.95L10 16.25Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "addresses":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <path
            d="M10 17C10 17 15.5 12.4 15.5 8.25C15.5 5.21 13.04 2.75 10 2.75C6.96 2.75 4.5 5.21 4.5 8.25C4.5 12.4 10 17 10 17Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="8.25" r="2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "password":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
          <rect x="4.5" y="9" width="11" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M7 9V6.5C7 4.84 8.34 3.5 10 3.5C11.66 3.5 13 4.84 13 6.5V9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function AccountShellContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const { count: wishlistCount } = useWishlist();
  const { unreadCount: unreadNotificationsCount } = useNotifications();
  const unreadBadge = formatUnreadBadge(unreadNotificationsCount);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const isNavItemActive = (href: string) => {
    if (href === "/account") return pathname === "/account";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      router.push("/");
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

  if (!user) return null;

  return (
    <main className="flex-1 bg-background">
      {/* Compact Mobile Account Header & Horizontal Navigation */}
      <div className="border-b border-border bg-surface lg:hidden">
        <Container className="py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-heading">
                  {user.fullName}
                </p>
                {user.role === "admin" ? (
                  <Badge variant="gold" size="sm">
                    Admin
                  </Badge>
                ) : null}
              </div>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              className="shrink-0 rounded-[var(--radius-sm)] border border-border-strong px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] uppercase text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black disabled:opacity-50 cursor-pointer"
            >
              {isLoggingOut ? t("nav.signingOut") : t("nav.signOut")}
            </button>
          </div>

          {logoutError ? (
            <p
              role="alert"
              className="mt-2 rounded-[var(--radius-sm)] bg-error/10 px-3 py-1.5 text-xs text-error"
            >
              {logoutError}
            </p>
          ) : null}

          <nav
            aria-label="Account sections"
            className="mt-4 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {ACCOUNT_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-editorial whitespace-nowrap",
                    active
                      ? "border-brand-black bg-brand-black text-brand-white"
                      : "border-border bg-background text-brand-charcoal hover:border-brand-charcoal/50",
                  )}
                >
                  <NavIcon icon={item.icon} />
                  <span>{t(item.labelKey)}</span>
                  {item.icon === "wishlist" && wishlistCount > 0 ? (
                    <span
                      className={cn(
                        "ms-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                        active
                          ? "bg-brand-gold text-brand-white"
                          : "bg-brand-warm-beige text-brand-black",
                      )}
                    >
                      {wishlistCount}
                    </span>
                  ) : null}
                  {item.icon === "notifications" && unreadBadge ? (
                    <span
                      className={cn(
                        "ms-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                        active
                          ? "bg-brand-gold text-brand-white"
                          : "bg-brand-gold/20 text-brand-black",
                      )}
                    >
                      {unreadBadge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </Container>
      </div>

      {/* Main Responsive Two-Column Layout */}
      <Container className="py-7 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Desktop Left Sidebar */}
          <aside
            aria-label="Account dashboard navigation"
            className="hidden lg:sticky lg:top-28 lg:col-span-3 lg:block"
          >
            <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs">
              {/* Brand Logo & Role Badge */}
              <div className="flex items-center justify-between border-b border-border pb-4">
                <BrandLogo surface="light" size="sm" href="/" />
                {user.role === "admin" ? (
                  <Badge variant="gold" size="sm">
                    Admin
                  </Badge>
                ) : null}
              </div>

              {/* Authenticated User Summary */}
              <div className="border-b border-border py-4">
                <p className="truncate text-sm font-semibold text-heading">
                  {user.fullName}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {user.email}
                </p>
                <p className="mt-1.5 text-[11px] text-subtle">
                  Member since {user.memberSince}
                </p>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Account sections" className="py-3">
                <ul className="space-y-1">
                  {ACCOUNT_NAV_ITEMS.map((item) => {
                    const active = isNavItemActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-editorial",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                            active
                              ? "bg-brand-black text-brand-white"
                              : "text-brand-charcoal hover:bg-surface-subtle hover:text-brand-black",
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <NavIcon icon={item.icon} />
                            <span>{t(item.labelKey)}</span>
                          </span>
                          {item.icon === "wishlist" && wishlistCount > 0 ? (
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none",
                                active
                                  ? "bg-brand-gold text-brand-white"
                                  : "bg-brand-warm-beige text-brand-black",
                              )}
                            >
                              {wishlistCount}
                            </span>
                          ) : null}
                          {item.icon === "notifications" && unreadBadge ? (
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none",
                                active
                                  ? "bg-brand-gold text-brand-white"
                                  : "bg-brand-gold/20 text-brand-black",
                              )}
                            >
                              {unreadBadge}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Admin Shortcut & Sign Out Area */}
              <div className="border-t border-border pt-4 space-y-2.5">
                {user.role === "admin" ? (
                  <Link
                    href="/admin"
                    className="inline-flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-gold/15 px-3 text-xs font-semibold tracking-[0.06em] uppercase text-brand-black transition-editorial hover:bg-brand-gold/25"
                  >
                    {t("nav.adminDashboard")}
                  </Link>
                ) : null}

                {logoutError ? (
                  <p
                    role="alert"
                    className="rounded-[var(--radius-sm)] bg-error/10 px-2.5 py-1.5 text-[11px] text-error"
                  >
                    {logoutError}
                  </p>
                ) : null}

                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="inline-flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-background px-3 text-xs font-medium tracking-[0.06em] uppercase text-brand-black transition-editorial hover:border-error hover:text-error disabled:opacity-50 cursor-pointer"
                >
                  {isLoggingOut ? t("nav.signingOut") : t("nav.signOut")}
                </button>
              </div>
            </div>
          </aside>

          {/* Right Main Content Area */}
          <div className="min-w-0 lg:col-span-9">{children}</div>
        </div>
      </Container>
    </main>
  );
}

export function AccountShell({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <AccountShellContent>{children}</AccountShellContent>
    </AuthGuard>
  );
}
