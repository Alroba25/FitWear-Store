"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge, Card } from "@/components/ui";
import { SupportPageShell } from "@/features/support/components/support-page-shell";
import {
  SIZE_GUIDE_CATEGORIES,
  type SizeGuideCategoryId,
} from "@/features/support/lib/support-validation";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const SIZE_TAB_KEYS: Record<SizeGuideCategoryId, TranslationKey> = {
  men: "nav.men",
  women: "nav.women",
  kids: "nav.kids",
  shoes: "nav.shoes",
};

export function SizeGuideView() {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<SizeGuideCategoryId>("men");

  const currentCategory =
    SIZE_GUIDE_CATEGORIES.find((cat) => cat.id === activeTab) ??
    SIZE_GUIDE_CATEGORIES[0];

  return (
    <SupportPageShell
      currentPath="/size-guide"
      breadcrumbLabel={t("support.sizeGuide.title")}
      eyebrow={t("support.sizeGuide.eyebrow")}
      title={t("support.sizeGuide.title")}
      description={t("support.sizeGuide.desc")}
    >
      <div className="space-y-8">
        {/* Honest Data Availability Notice */}
        <div
          role="status"
          className="rounded-[var(--radius-md)] border border-brand-gold/45 bg-warning-bg px-5 py-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold" size="sm">
              {t("support.sizeGuide.pendingBadge")}
            </Badge>
            <p className="text-xs font-semibold text-heading">
              {t("support.sizeGuide.pendingHeading")}
            </p>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {t("support.sizeGuide.pendingDesc")}
          </p>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Size guide categories"
          className="flex flex-wrap gap-2 border-b border-border pb-4"
        >
          {SIZE_GUIDE_CATEGORIES.map((category) => {
            const isSelected = category.id === activeTab;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`size-tab-${category.id}`}
                aria-selected={isSelected}
                aria-controls={`size-panel-${category.id}`}
                onClick={() => setActiveTab(category.id)}
                className={cn(
                  "inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] px-5 text-xs font-medium tracking-[0.1em] uppercase transition-editorial cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                  isSelected
                    ? "bg-brand-black text-brand-white shadow-editorial-xs"
                    : "border border-border-strong bg-surface text-brand-charcoal hover:border-brand-black hover:text-brand-black",
                )}
              >
                {t(SIZE_TAB_KEYS[category.id])}
              </button>
            );
          })}
        </div>

        {/* Active Category Table */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCategory.id}
            role="tabpanel"
            id={`size-panel-${currentCategory.id}`}
            aria-labelledby={`size-tab-${currentCategory.id}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.22, ease: EDITORIAL_EASE }
            }
          >
            <Card variant="elevated" padding="none">
              <div className="border-b border-border px-5 py-4 sm:px-6">
                <h2 className="font-display text-xl font-medium text-heading">
                  {t(SIZE_TAB_KEYS[currentCategory.id])}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {currentCategory.subtitle}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-start text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle/75 text-[11px] font-semibold tracking-[0.12em] uppercase text-muted">
                      {currentCategory.columns.map((col) => (
                        <th key={col} scope="col" className="px-5 py-3.5">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/80">
                    {currentCategory.sizes.map((sizeLabel) => (
                      <tr
                        key={sizeLabel}
                        className="transition-editorial hover:bg-surface-subtle/35"
                      >
                        <th
                          scope="row"
                          className="px-5 py-3.5 font-semibold text-heading"
                        >
                          {sizeLabel}
                        </th>
                        {currentCategory.columns.slice(1).map((col) => (
                          <td
                            key={`${sizeLabel}-${col}`}
                            className="px-5 py-3.5 text-xs italic text-muted"
                          >
                            {t("support.sizeGuide.awaitingData")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </SupportPageShell>
  );
}
