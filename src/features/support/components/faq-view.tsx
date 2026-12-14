"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button, Card, Input } from "@/components/ui";
import { SupportPageShell } from "@/features/support/components/support-page-shell";
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  filterFaqItems,
  type FaqCategoryId,
} from "@/features/support/lib/support-validation";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const FAQ_CAT_KEYS: Record<FaqCategoryId, TranslationKey> = {
  all: "support.faq.cat.all",
  orders: "support.faq.cat.orders",
  shipping: "support.faq.cat.shipping",
  cart: "support.faq.cat.cart",
  account: "support.faq.cat.account",
  "returns-sizing": "support.faq.cat.returns-sizing",
};

const FAQ_ITEM_KEYS: Record<
  string,
  { q: TranslationKey; a: TranslationKey }
> = {
  "order-lifecycle": {
    q: "support.faq.q.order-lifecycle",
    a: "support.faq.a.order-lifecycle",
  },
  "cancel-order": {
    q: "support.faq.q.cancel-order",
    a: "support.faq.a.cancel-order",
  },
  "track-order": {
    q: "support.faq.q.track-order",
    a: "support.faq.a.track-order",
  },
  "shipping-rates": {
    q: "support.faq.q.shipping-rates",
    a: "support.faq.a.shipping-rates",
  },
  "delivery-areas": {
    q: "support.faq.q.delivery-areas",
    a: "support.faq.a.delivery-areas",
  },
  "guest-cart": {
    q: "support.faq.q.guest-cart",
    a: "support.faq.a.guest-cart",
  },
  "variant-pricing": {
    q: "support.faq.q.variant-pricing",
    a: "support.faq.a.variant-pricing",
  },
  "register-signin": {
    q: "support.faq.q.register-signin",
    a: "support.faq.a.register-signin",
  },
  "session-security": {
    q: "support.faq.q.session-security",
    a: "support.faq.a.session-security",
  },
  "returns-policy-status": {
    q: "support.faq.q.returns-policy-status",
    a: "support.faq.a.returns-policy-status",
  },
  "sizing-measurements": {
    q: "support.faq.q.sizing-measurements",
    a: "support.faq.a.sizing-measurements",
  },
};

export function FaqView() {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] =
    useState<FaqCategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const localizedFaqItems = useMemo(
    () =>
      FAQ_ITEMS.map((item) => {
        const keys = FAQ_ITEM_KEYS[item.id];
        return {
          ...item,
          question: keys ? t(keys.q) : item.question,
          answer: keys ? t(keys.a) : item.answer,
        };
      }),
    [t],
  );

  const visibleItems = useMemo(
    () => filterFaqItems(localizedFaqItems, selectedCategory, searchQuery),
    [localizedFaqItems, selectedCategory, searchQuery],
  );

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
  };

  return (
    <SupportPageShell
      currentPath="/faq"
      breadcrumbLabel={t("support.faq.title")}
      eyebrow={t("support.faq.eyebrow")}
      title={t("support.faq.title")}
      description={t("support.faq.desc")}
    >
      <div className="space-y-8">
        {/* Search & Category Filters */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter FAQs by category"
            className="flex flex-wrap gap-2"
          >
            {FAQ_CATEGORIES.map((category) => {
              const isSelected = category.id === selectedCategory;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    "inline-flex h-9 items-center justify-center rounded-full px-4 text-xs font-medium transition-editorial cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    isSelected
                      ? "bg-brand-black text-brand-white shadow-editorial-xs"
                      : "border border-border-strong bg-surface text-brand-charcoal hover:border-brand-black hover:text-brand-black",
                  )}
                >
                  {t(FAQ_CAT_KEYS[category.id])}
                </button>
              );
            })}
          </div>

          <div className="w-full lg:w-72">
            <Input
              type="search"
              size="sm"
              aria-label={t("support.faq.searchPlaceholder")}
              placeholder={t("support.faq.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Accordion List or Empty State */}
        {visibleItems.length === 0 ? (
          <Card variant="default" padding="lg" className="text-center">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              {t("shop.noResultsEyebrow")}
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-heading">
              {t("support.faq.noResults")}
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={handleResetFilters}
            >
              {t("support.faq.resetSearch")}
            </Button>
          </Card>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-editorial-xs">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-trigger-${item.id}`;

              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition-editorial hover:bg-surface-subtle/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold sm:px-6 sm:py-5 cursor-pointer"
                    >
                      <span className="text-sm font-medium text-heading sm:text-[15px]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-strong text-brand-charcoal transition-transform duration-200",
                          isOpen && "rotate-45 border-brand-gold text-brand-gold",
                        )}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          className="h-3.5 w-3.5"
                        >
                          <path
                            d="M8 3.5V12.5M3.5 8H12.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={
                          prefersReducedMotion
                            ? false
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : { height: 0, opacity: 0 }
                        }
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { duration: 0.24, ease: EDITORIAL_EASE }
                        }
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">
                          {item.answer}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SupportPageShell>
  );
}
