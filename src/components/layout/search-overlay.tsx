"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  POPULAR_SEARCH_TERMS,
  PRIMARY_NAV_ITEMS,
} from "@/constants/navigation";
import { Button, Container } from "@/components/ui";
import { EDITORIAL_EASE, modalBackdropVariants } from "@/lib/animations";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const NAV_LABEL_KEYS: Record<string, TranslationKey> = {
  Shop: "nav.shop",
  Men: "nav.men",
  Women: "nav.women",
  Kids: "nav.kids",
  Shoes: "nav.shoes",
  Bags: "nav.bags",
  Accessories: "nav.accessories",
};

export interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousActiveRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousActiveRef.current?.focus();
    };
  }, [isOpen, onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSuggestionClick = (term: string) => {
    setQuery(term);
    onClose();
    router.push(`/shop?q=${encodeURIComponent(term)}`);
  };

  const handleClose = () => {
    onClose();
  };

  const categoryShortcuts = PRIMARY_NAV_ITEMS.filter(
    (item) => item.href !== "/",
  );

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={handleClose}
            className="fixed inset-0 bg-brand-black/45 backdrop-blur-[2px]"
          />

          {/* Top Search Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search FitWear"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="relative z-10 w-full border-b border-border bg-surface shadow-editorial-lg"
          >
            <Container className="py-6 sm:py-8">
              <div className="flex items-center justify-between gap-4 pb-4">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-muted">
                  {t("nav.openSearch")}
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={t("nav.close")}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4.5 w-4.5"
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

              <form
                onSubmit={handleSubmit}
                role="search"
                className="flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="pointer-events-none absolute start-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted"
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

                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("nav.searchPlaceholder")}
                    aria-label={t("shop.searchPlaceholder")}
                    className="h-12 w-full rounded-[var(--radius-sm)] border border-border-strong bg-background ps-11 pe-20 text-sm text-brand-black placeholder:text-subtle transition-editorial focus:border-brand-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
                  />

                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        inputRef.current?.focus();
                      }}
                      className="absolute end-3 top-1/2 -translate-y-1/2 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium text-muted transition-editorial hover:text-brand-black cursor-pointer"
                    >
                      {t("common.reset")}
                    </button>
                  ) : null}
                </div>

                <Button type="submit" size="md" className="h-12 sm:px-7">
                  {t("nav.searchAction")}
                </Button>
              </form>

              {/* Popular Searches & Category Shortcuts */}
              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-border pt-6 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
                    {t("nav.popularSearches")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {POPULAR_SEARCH_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleSuggestionClick(term)}
                        className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-brand-charcoal transition-editorial hover:border-brand-black hover:bg-brand-black hover:text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-muted">
                    {t("home.categories.eyebrow")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {categoryShortcuts.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={handleClose}
                        className="rounded-[var(--radius-sm)] bg-surface-subtle px-3.5 py-1.5 text-xs font-medium text-brand-black transition-editorial hover:bg-brand-warm-beige focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                      >
                        {NAV_LABEL_KEYS[item.label]
                          ? t(NAV_LABEL_KEYS[item.label])
                          : item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </Container>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
