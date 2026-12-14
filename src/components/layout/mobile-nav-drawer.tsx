"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { PRIMARY_NAV_ITEMS } from "@/constants/navigation";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { EDITORIAL_EASE, modalBackdropVariants } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

const NAV_LABEL_KEYS: Record<string, TranslationKey> = {
  Shop: "nav.shop",
  Men: "nav.men",
  Women: "nav.women",
  Kids: "nav.kids",
  Shoes: "nav.shoes",
  Bags: "nav.bags",
  Accessories: "nav.accessories",
};

export interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  onOpenSearch,
}: MobileNavDrawerProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isInitialized, logout } = useAuth();
  const { t, isRtl } = useTranslation();
  const [expandedLabel, setExpandedLabel] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousActiveRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousActiveRef.current?.focus();
    };
  }, [isOpen, onClose]);

  const toggleCategory = (label: string) => {
    setExpandedLabel((current) => (current === label ? null : label));
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      onClose();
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

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-brand-black/50 backdrop-blur-[2px]"
          />

          {/* Slide-In Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.openMenu")}
            initial={{ x: isRtl ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "100%" : "-100%" }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="relative z-10 flex h-full w-full max-w-[20.5rem] flex-col bg-surface shadow-editorial-modal"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <BrandLogo surface="light" size="sm" href="/" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={t("nav.close")}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-charcoal transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-5 w-5"
                >
                  <path
                    d="M5 5L15 15M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* Quick Search Trigger */}
            <div className="border-b border-border px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-[var(--radius-sm)] border border-border-strong bg-background px-3.5 text-sm text-subtle transition-editorial hover:border-brand-charcoal/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4 text-muted"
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
                <span>{t("nav.searchPlaceholder")}</span>
              </button>
            </div>

            {/* Scrollable Categories & Subcategories */}
            <nav
              aria-label="Mobile categories"
              className="flex-1 overflow-y-auto px-3 py-3"
            >
              <ul className="space-y-1">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const hasSubcategories = Boolean(item.subcategories?.length);
                  const isExpanded = expandedLabel === item.label;
                  const isActive = pathname === item.href;

                  return (
                    <li
                      key={item.label}
                      className="border-b border-border/60 last:border-b-0"
                    >
                      {hasSubcategories ? (
                        <div>
                          <button
                            type="button"
                            onClick={() => toggleCategory(item.label)}
                            aria-expanded={isExpanded}
                            className="flex min-h-12 w-full items-center justify-between rounded-[var(--radius-sm)] px-3 text-start text-sm font-medium tracking-[0.04em] text-brand-black transition-editorial hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
                          >
                            <span>
                              {NAV_LABEL_KEYS[item.label]
                                ? t(NAV_LABEL_KEYS[item.label])
                                : item.label}
                            </span>
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 20 20"
                              fill="none"
                              className={cn(
                                "h-4 w-4 text-muted transition-transform duration-200",
                                isExpanded && "rotate-180 text-brand-gold",
                              )}
                            >
                              <path
                                d="M5.5 7.75L10 12.25L14.5 7.75"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded ? (
                              <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{
                                  duration: 0.24,
                                  ease: EDITORIAL_EASE,
                                }}
                                className="overflow-hidden ps-4 pb-2"
                              >
                                {item.subcategories?.map((sub) => (
                                  <li key={sub.href}>
                                    <Link
                                      href={sub.href}
                                      onClick={onClose}
                                      className="flex min-h-10 items-center rounded-[var(--radius-sm)] px-3 text-sm text-muted transition-editorial hover:bg-surface-subtle hover:text-brand-black"
                                    >
                                      {sub.label}
                                    </Link>
                                  </li>
                                ))}
                              </motion.ul>
                            ) : null}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium tracking-[0.04em] transition-editorial hover:bg-surface-subtle",
                            isActive
                              ? "text-brand-gold"
                              : "text-brand-black",
                          )}
                        >
                          {NAV_LABEL_KEYS[item.label]
                            ? t(NAV_LABEL_KEYS[item.label])
                            : item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Drawer Footer Utilities */}
            <div className="border-t border-border bg-background px-5 py-4 space-y-3">
              {!isInitialized ? (
                <div className="h-11 animate-pulse rounded-[var(--radius-sm)] bg-brand-warm-beige/60" />
              ) : isAuthenticated && user ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-heading">
                        {user.fullName}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {user.email}
                      </p>
                    </div>
                    {user.role === "admin" ? (
                      <Link
                        href="/admin"
                        onClick={onClose}
                        className="shrink-0 rounded-[var(--radius-sm)] bg-brand-gold/15 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase text-brand-black hover:bg-brand-gold/25"
                      >
                        {t("nav.adminDashboard")}
                      </Link>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/account"
                      onClick={onClose}
                      className="flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3 text-xs font-medium tracking-[0.05em] uppercase text-brand-black transition-editorial hover:border-brand-black"
                    >
                      {t("nav.myAccount")}
                    </Link>
                    <Link
                      href="/account/wishlist"
                      onClick={onClose}
                      className="flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3 text-xs font-medium tracking-[0.05em] uppercase text-brand-black transition-editorial hover:border-brand-black"
                    >
                      {t("nav.myWishlist")}
                    </Link>
                  </div>

                  {logoutError ? (
                    <p
                      role="alert"
                      className="rounded-[var(--radius-sm)] bg-error/10 px-3 py-1.5 text-[11px] text-error"
                    >
                      {logoutError}
                    </p>
                  ) : null}

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="flex min-h-10 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface px-3 text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal transition-editorial hover:border-error hover:text-error disabled:opacity-50 cursor-pointer"
                  >
                    {isLoggingOut ? t("nav.signingOut") : t("nav.signOut")}
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-3 text-xs font-medium tracking-[0.06em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
                  >
                    {t("nav.signIn")}
                  </Link>
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3 text-xs font-medium tracking-[0.06em] uppercase text-brand-black transition-editorial hover:border-brand-black"
                  >
                    {t("nav.createAccount")}
                  </Link>
                </div>
              )}

              <p className="text-center text-[11px] tracking-[0.08em] uppercase text-muted">
                {t("nav.pricesInEgp")}
              </p>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
