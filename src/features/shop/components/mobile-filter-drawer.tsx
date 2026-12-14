"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Badge, Button } from "@/components/ui";
import { CatalogFilters } from "@/features/shop/components/catalog-filters";
import { EDITORIAL_EASE, modalBackdropVariants } from "@/lib/animations";
import type { ProductColorOption } from "@/constants/homepage";
import { useTranslation } from "@/providers/settings-provider";
import type { CatalogFilterState, CategorySlug } from "@/types/catalog";

export interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: CatalogFilterState;
  lockedCategory?: CategorySlug;
  availableSizes: string[];
  availableColors: ProductColorOption[];
  onApply: (next: CatalogFilterState) => void;
  onClearAll: () => void;
  countActiveFilters: (state: CatalogFilterState) => number;
}

export function MobileFilterDrawer({
  isOpen,
  onClose,
  filters,
  lockedCategory,
  availableSizes,
  availableColors,
  onApply,
  onClearAll,
  countActiveFilters,
}: MobileFilterDrawerProps) {
  const { t, isRtl } = useTranslation();
  const [draft, setDraft] = useState<CatalogFilterState>(filters);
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

  const draftActiveCount = countActiveFilters(draft);

  const handleDraftChange = (partial: Partial<CatalogFilterState>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
  };

  const handleClear = () => {
    onClearAll();
    onClose();
  };

  const handleApply = () => {
    onApply({ ...draft, page: 1 });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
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

          {/* Slide-In Filter Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t("shop.filters")}
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="relative z-10 flex h-full w-full max-w-[22rem] flex-col bg-surface shadow-editorial-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-medium text-heading">
                  {t("shop.filters")}
                </h2>
                {draftActiveCount > 0 ? (
                  <Badge variant="gold" size="sm">
                    {draftActiveCount}
                  </Badge>
                ) : null}
              </div>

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

            {/* Scrollable Filter Controls */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <CatalogFilters
                filters={draft}
                lockedCategory={lockedCategory}
                availableSizes={availableSizes}
                availableColors={availableColors}
                onChange={handleDraftChange}
                onClearAll={handleClear}
                activeFilterCount={0}
              />
            </div>

            {/* Sticky Action Footer */}
            <div className="grid grid-cols-2 gap-3 border-t border-border bg-background px-5 py-4">
              <Button
                variant="outline"
                size="md"
                onClick={handleClear}
              >
                {t("common.reset")}
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleApply}
              >
                {t("shop.applyFilters")}
                {draftActiveCount > 0 ? ` (${draftActiveCount})` : ""}
              </Button>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
