"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { PRIMARY_NAV_ITEMS } from "@/constants/navigation";
import { Container } from "@/components/ui";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NotificationBell } from "@/features/notifications";
import { useSmartHeader } from "@/hooks/use-smart-header";
import { dropdownVariants } from "@/lib/animations";
import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/format";
import { useCart } from "@/providers/cart-provider";
import { useSettings } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import { useWishlist } from "@/providers/wishlist-provider";
import type { TranslationKey } from "@/lib/i18n";

const NAV_TRANSLATION_KEYS: Record<string, TranslationKey> = {
  Men: "nav.men",
  Women: "nav.women",
  Kids: "nav.kids",
  Shoes: "nav.shoes",
  Bags: "nav.bags",
  Accessories: "nav.accessories",
};

const MobileNavDrawer = dynamic(
  () =>
    import("@/components/layout/mobile-nav-drawer").then(
      (mod) => mod.MobileNavDrawer,
    ),
  { ssr: false },
);

const SearchOverlay = dynamic(
  () =>
    import("@/components/layout/search-overlay").then(
      (mod) => mod.SearchOverlay,
    ),
  { ssr: false },
);

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const openSearch = () => {
    setHasOpenedSearch(true);
    setIsSearchOpen(true);
  };

  const openMobileMenu = () => {
    setHasOpenedMobileMenu(true);
    setIsMobileMenuOpen(true);
  };

  const { user, isAuthenticated, isInitialized, logout } = useAuth();
  const { itemCount, isDrawerOpen, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { t, language, setLanguage } = useSettings();
  const toast = useToast();

  const { isVisible, isAtTop } = useSmartHeader({
    forceVisible:
      isSearchOpen ||
      isMobileMenuOpen ||
      isDrawerOpen ||
      isAccountMenuOpen ||
      isNotificationsOpen,
  });

  useEffect(() => {
    if (!isAccountMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAccountMenuOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isAccountMenuOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setIsAccountMenuOpen(false);
      toast.success("You have been signed out.", {
        title: "Signed Out",
        dedupeKey: "auth-logout",
      });
      router.push("/");
    } catch (error) {
      toast.apiError(
        error,
        "Unable to sign out right now. Please try again.",
        { dedupeKey: "auth-logout-error" },
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          isVisible ? "translate-y-0" : "-translate-y-full",
        )}
      >
        <AnnouncementBar />

        <div
          className={cn(
            "border-b transition-editorial",
            isAtTop
              ? "border-border bg-surface"
              : "border-border-strong/70 bg-surface/95 backdrop-blur-md shadow-editorial-xs",
          )}
        >
          <Container className="flex h-16 items-center justify-between gap-4 lg:h-20">
            {/* Mobile Left: Hamburger Menu */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={openMobileMenu}
                aria-label="Open navigation menu"
                aria-expanded={isMobileMenuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-black transition-editorial hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 22 22"
                  fill="none"
                  className="h-5 w-5"
                >
                  <path
                    d="M3.5 6H18.5M3.5 11H18.5M3.5 16H14.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* Logo: Centered on Mobile/Tablet, Left on Desktop */}
            <div className="flex items-center justify-center lg:justify-start">
              <BrandLogo
                surface="light"
                size="sm"
                href="/"
                priority
                className="lg:w-28"
              />
            </div>

            {/* Desktop Center Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex lg:items-center lg:gap-1 xl:gap-2"
            >
              {PRIMARY_NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative px-3 py-2 text-[13px] font-medium tracking-[0.06em] uppercase transition-editorial",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:rounded-[var(--radius-sm)]",
                      isActive
                        ? "text-brand-black"
                        : "text-brand-charcoal/80 hover:text-brand-black",
                    )}
                  >
                    {NAV_TRANSLATION_KEYS[item.label]
                      ? t(NAV_TRANSLATION_KEYS[item.label])
                      : item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-3 bottom-1 h-[1.5px] origin-center bg-brand-gold transition-transform duration-200 ease-out",
                        isActive
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Right Utility Icons */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {/* Visitor Language Switcher (Individual override) */}
              <button
                type="button"
                onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
                aria-label={
                  language === "ar"
                    ? "Switch display language to English"
                    : "التبديل إلى اللغة العربية"
                }
                title={language === "ar" ? "English" : "العربية"}
                className="inline-flex h-9 items-center justify-center rounded-full border border-border/80 px-2.5 text-[11px] font-semibold tracking-[0.08em] text-brand-charcoal transition-editorial hover:border-brand-gold hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                {language === "ar" ? "EN" : "عربي"}
              </button>

              {/* Search */}
              <button
                type="button"
                onClick={openSearch}
                aria-label="Open search"
                aria-expanded={isSearchOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-[19px] w-[19px]"
                >
                  <circle
                    cx="9"
                    cy="9"
                    r="5.75"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M13.5 13.5L17 17"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              {/* Account Menu (Desktop & Tablet) */}
              <div ref={accountMenuRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setIsAccountMenuOpen((prev) => !prev);
                  }}
                  aria-label={
                    isAuthenticated && user
                      ? `Account menu for ${user.fullName}`
                      : "Account menu"
                  }
                  aria-expanded={isAccountMenuOpen}
                  aria-haspopup="menu"
                  className={cn(
                    "inline-flex h-10 items-center justify-center rounded-full text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer",
                    isAuthenticated && user ? "gap-2 px-2.5" : "w-10",
                  )}
                >
                  {!isInitialized ? (
                    <span
                      aria-hidden="true"
                      className="h-5 w-5 animate-pulse rounded-full bg-brand-warm-beige"
                    />
                  ) : isAuthenticated && user ? (
                    <>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-black text-[11px] font-semibold text-brand-gold">
                        {getInitials(user.fullName)}
                      </span>
                      <span className="hidden max-w-[110px] truncate text-xs font-medium text-brand-black xl:inline">
                        {user.fullName.split(" ")[0]}
                      </span>
                    </>
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      className="h-[19px] w-[19px]"
                    >
                      <circle
                        cx="10"
                        cy="6.75"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M4.5 16.25C4.8 13.4 7.1 11.75 10 11.75C12.9 11.75 15.2 13.4 15.5 16.25"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </button>

                <AnimatePresence>
                  {isAccountMenuOpen ? (
                    <motion.div
                      role="menu"
                      variants={dropdownVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute end-0 mt-2 w-60 origin-top-right rounded-[var(--radius-md)] border border-border bg-surface p-2 shadow-editorial-lg"
                    >
                      {!isInitialized ? (
                        <p className="px-3 py-2 text-xs text-muted">
                          {t("nav.checkingSession")}
                        </p>
                      ) : isAuthenticated && user ? (
                        <>
                          <div className="border-b border-border px-3 py-2.5">
                            <p className="truncate text-xs font-semibold text-heading">
                              {user.fullName}
                            </p>
                            <p className="truncate text-[11px] text-muted">
                              {user.email}
                            </p>
                          </div>

                          <div className="mt-1 space-y-0.5">
                            <Link
                              href="/account"
                              role="menuitem"
                              onClick={() => setIsAccountMenuOpen(false)}
                              className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black"
                            >
                              {t("nav.myAccount")}
                            </Link>
                            <Link
                              href="/account/orders"
                              role="menuitem"
                              onClick={() => setIsAccountMenuOpen(false)}
                              className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black"
                            >
                              {t("nav.myOrders")}
                            </Link>
                            <Link
                              href="/account/notifications"
                              role="menuitem"
                              onClick={() => setIsAccountMenuOpen(false)}
                              className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black"
                            >
                              {t("account.nav.notifications")}
                            </Link>
                            {user.role === "admin" ? (
                              <Link
                                href="/admin"
                                role="menuitem"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs font-semibold text-brand-gold transition-editorial hover:bg-surface-subtle hover:text-brand-black"
                              >
                                {t("nav.adminDashboard")}
                              </Link>
                            ) : null}
                          </div>

                          <div className="mt-1.5 border-t border-border pt-1.5">
                            <button
                              type="button"
                              role="menuitem"
                              disabled={isLoggingOut}
                              onClick={() => void handleLogout()}
                              className="flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-start text-xs font-medium text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-error disabled:opacity-50 cursor-pointer"
                            >
                              <span>
                                {isLoggingOut
                                  ? t("nav.signingOut")
                                  : t("nav.signOut")}
                              </span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-1 p-1">
                          <Link
                            href="/login"
                            role="menuitem"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-3 text-xs font-medium tracking-[0.08em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
                          >
                            {t("nav.signIn")}
                          </Link>
                          <Link
                            href="/register"
                            role="menuitem"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-background px-3 text-xs font-medium tracking-[0.08em] uppercase text-brand-black transition-editorial hover:border-brand-black"
                          >
                            {t("nav.createAccount")}
                          </Link>
                        </div>
                      )}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* Customer Notifications Bell (Authenticated Users Only) */}
              <NotificationBell onOpenChange={setIsNotificationsOpen} />

              {/* Wishlist (Desktop & Tablet) */}
              <Link
                href="/account/wishlist"
                aria-label={`Wishlist, ${wishlistCount} saved ${wishlistCount === 1 ? "item" : "items"}`}
                className="relative hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-[19px] w-[19px]"
                >
                  <path
                    d="M10 16.25L4.3 10.95C2.75 9.45 2.75 6.95 4.3 5.45C5.75 4.05 8.15 4.1 9.55 5.6L10 6.1L10.45 5.6C11.85 4.1 14.25 4.05 15.7 5.45C17.25 6.95 17.25 9.45 15.7 10.95L10 16.25Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
                {wishlistCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-semibold leading-none text-brand-white"
                  >
                    {wishlistCount}
                  </span>
                ) : null}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={openDrawer}
                aria-expanded={isDrawerOpen}
                aria-controls="fitwear-cart-drawer"
                aria-label={`Open shopping bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-[19px] w-[19px]"
                >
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
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none text-brand-white transition-colors",
                    itemCount > 0 ? "bg-brand-gold" : "bg-brand-black",
                  )}
                >
                  {itemCount}
                </span>
              </button>
            </div>
          </Container>
        </div>
      </header>

      {hasOpenedSearch ? (
        <SearchOverlay
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />
      ) : null}

      {hasOpenedMobileMenu ? (
        <MobileNavDrawer
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onOpenSearch={openSearch}
        />
      ) : null}
    </>
  );
}
