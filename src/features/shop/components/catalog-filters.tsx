"use client";

import { Button, Checkbox } from "@/components/ui";
import {
  CATEGORY_LIST,
  PRICE_RANGE_PRESETS,
} from "@/constants/catalog";
import type { ProductColorOption } from "@/constants/homepage";
import type { CatalogFilterState, CategorySlug } from "@/types/catalog";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const CATEGORY_LABEL_KEYS: Record<CategorySlug, TranslationKey> = {
  men: "nav.men",
  women: "nav.women",
  kids: "nav.kids",
  shoes: "nav.shoes",
  bags: "nav.bags",
  accessories: "nav.accessories",
};

export interface CatalogFiltersProps {
  filters: CatalogFilterState;
  lockedCategory?: CategorySlug;
  availableSizes: string[];
  availableColors: ProductColorOption[];
  onChange: (next: Partial<CatalogFilterState>) => void;
  onClearAll: () => void;
  activeFilterCount: number;
  className?: string;
}

export function CatalogFilters({
  filters,
  lockedCategory,
  availableSizes,
  availableColors,
  onChange,
  onClearAll,
  activeFilterCount,
  className,
}: CatalogFiltersProps) {
  const { t } = useTranslation();
  const toggleCategory = (slug: CategorySlug) => {
    const exists = filters.categories.includes(slug);
    const next = exists
      ? filters.categories.filter((c) => c !== slug)
      : [...filters.categories, slug];
    onChange({ categories: next, page: 1 });
  };

  const toggleSize = (size: string) => {
    const exists = filters.sizes.includes(size);
    const next = exists
      ? filters.sizes.filter((s) => s !== size)
      : [...filters.sizes, size];
    onChange({ sizes: next, page: 1 });
  };

  const toggleColor = (colorName: string) => {
    const exists = filters.colors.includes(colorName);
    const next = exists
      ? filters.colors.filter((c) => c !== colorName)
      : [...filters.colors, colorName];
    onChange({ colors: next, page: 1 });
  };

  const applyPricePreset = (min?: number, max?: number) => {
    const isSame = filters.minPrice === min && filters.maxPrice === max;
    if (isSame) {
      onChange({ minPrice: undefined, maxPrice: undefined, page: 1 });
    } else {
      onChange({ minPrice: min, maxPrice: max, page: 1 });
    }
  };

  return (
    <div className={cn("space-y-7", className)}>
      {/* Category Filter (Shop page only) */}
      {!lockedCategory ? (
        <fieldset className="space-y-3 border-b border-border pb-6">
          <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-heading">
            {t("shop.filterCategory")}
          </legend>
          <div className="space-y-2.5 pt-1">
            {CATEGORY_LIST.map((cat) => (
              <Checkbox
                key={cat.slug}
                label={t(CATEGORY_LABEL_KEYS[cat.slug])}
                checked={filters.categories.includes(cat.slug)}
                onChange={() => toggleCategory(cat.slug)}
              />
            ))}
          </div>
        </fieldset>
      ) : null}

      {/* Price Range */}
      <fieldset className="space-y-3 border-b border-border pb-6">
        <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-heading">
          {t("shop.filterPrice")}
        </legend>

        <div className="flex flex-col gap-2 pt-1">
          {PRICE_RANGE_PRESETS.map((preset) => {
            const isSelected =
              filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => applyPricePreset(preset.min, preset.max)}
                className={cn(
                  "flex items-center justify-between rounded-[var(--radius-sm)] border px-3 py-2 text-left text-xs font-medium transition-editorial cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                  isSelected
                    ? "border-brand-black bg-brand-black text-brand-white"
                    : "border-border bg-surface text-brand-charcoal hover:border-brand-charcoal/50",
                )}
              >
                <span>{preset.label}</span>
                {isSelected ? (
                  <span aria-hidden="true" className="text-brand-gold">
                    ✓
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Custom Min / Max EGP */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-[11px] font-medium text-muted"
            >
              Min (EGP)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              step={100}
              placeholder="0"
              value={filters.minPrice ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  minPrice: raw === "" ? undefined : Math.max(0, Number(raw)),
                  page: 1,
                });
              }}
              className="mt-1 h-9 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 text-xs text-brand-black focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-[11px] font-medium text-muted"
            >
              Max (EGP)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              step={100}
              placeholder="5000"
              value={filters.maxPrice ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                onChange({
                  maxPrice: raw === "" ? undefined : Math.max(0, Number(raw)),
                  page: 1,
                });
              }}
              className="mt-1 h-9 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 text-xs text-brand-black focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
          </div>
        </div>
      </fieldset>

      {/* Size Filter */}
      {availableSizes.length > 0 ? (
        <fieldset className="space-y-3 border-b border-border pb-6">
          <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-heading">
            {t("shop.filterSize")}
          </legend>
          <div className="flex flex-wrap gap-2 pt-1">
            {availableSizes.map((size) => {
              const isSelected = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleSize(size)}
                  className={cn(
                    "min-h-9 min-w-11 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-editorial cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    isSelected
                      ? "border-brand-black bg-brand-black text-brand-white"
                      : "border-border-strong bg-surface text-brand-charcoal hover:border-brand-black",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Color Filter */}
      {availableColors.length > 0 ? (
        <fieldset className="space-y-3 border-b border-border pb-6">
          <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-heading">
            {t("shop.filterColor")}
          </legend>
          <div className="flex flex-wrap gap-2 pt-1">
            {availableColors.map((color) => {
              const isSelected = filters.colors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleColor(color.name)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-editorial cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    isSelected
                      ? "border-brand-black bg-brand-black text-brand-white"
                      : "border-border-strong bg-surface text-brand-charcoal hover:border-brand-black",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Availability & Discount */}
      <fieldset className="space-y-3">
        <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-heading">
          {t("shop.filters")}
        </legend>
        <div className="space-y-3 pt-1">
          <Checkbox
            label={t("shop.filterInStock")}
            checked={filters.inStockOnly}
            onChange={(e) =>
              onChange({ inStockOnly: e.target.checked, page: 1 })
            }
          />
          <Checkbox
            label={t("shop.filterOnSale")}
            checked={filters.onSaleOnly}
            onChange={(e) =>
              onChange({ onSaleOnly: e.target.checked, page: 1 })
            }
          />
        </div>
      </fieldset>

      {activeFilterCount > 0 ? (
        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={onClearAll}
          >
            {t("shop.clearFilters")} ({activeFilterCount})
          </Button>
        </div>
      ) : null}
    </div>
  );
}
