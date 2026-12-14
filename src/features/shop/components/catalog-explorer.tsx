"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge, Button, Container, Select, Skeleton } from "@/components/ui";
import { CATALOG_CATEGORIES, SORT_OPTIONS } from "@/constants/catalog";
import { formatEgp, type ProductColorOption } from "@/constants/homepage";
import { ProductCard } from "@/features/home";
import { CatalogFilters } from "@/features/shop/components/catalog-filters";
import { CatalogPagination } from "@/features/shop/components/catalog-pagination";
import type { AdaptedCategory } from "@/lib/adapters/category.adapter";

const MobileFilterDrawer = dynamic(
  () =>
    import("@/features/shop/components/mobile-filter-drawer").then(
      (mod) => mod.MobileFilterDrawer,
    ),
  { ssr: false },
);
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { getPublicCategories } from "@/services/category.service";
import { getPublicProducts } from "@/services/product.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError, type BackendPagination } from "@/types/api";
import type {
  CatalogFilterState,
  CategorySlug,
  SortOption,
} from "@/types/catalog";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 300;

const VALID_CATEGORIES = new Set<CategorySlug>([
  "men",
  "women",
  "kids",
  "shoes",
  "bags",
  "accessories",
]);

const VALID_SORTS = new Set<SortOption>([
  "newest",
  "oldest",
  "price-asc",
  "price-desc",
]);

function parseCsv(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parsePositiveInt(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function countActiveFilters(
  state: CatalogFilterState,
  lockedCategory?: CategorySlug,
): number {
  let count = 0;
  if (!lockedCategory) count += state.categories.length;
  count += state.sizes.length;
  count += state.colors.length;
  if (state.minPrice !== undefined || state.maxPrice !== undefined) count += 1;
  if (state.inStockOnly) count += 1;
  if (state.onSaleOnly) count += 1;
  return count;
}

export interface CatalogExplorerProps {
  lockedCategory?: CategorySlug;
  /** Live Backend MongoDB ObjectId for a locked category page */
  lockedCategoryId?: string;
}

export function CatalogExplorer({
  lockedCategory,
  lockedCategoryId,
}: CatalogExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const localizedSortOptions = useMemo(
    () =>
      SORT_OPTIONS.map((opt) => ({
        value: opt.value,
        label:
          opt.value === "newest"
            ? t("shop.sortNewest")
            : opt.value === "oldest"
              ? t("shop.sortOldest")
              : opt.value === "price-asc"
                ? t("shop.sortPriceAsc")
                : t("shop.sortPriceDesc"),
      })),
    [t],
  );
  const [hasOpenedMobileDrawer, setHasOpenedMobileDrawer] = useState(false);

  const openMobileDrawer = () => {
    setHasOpenedMobileDrawer(true);
    setIsMobileDrawerOpen(true);
  };

  // Live API state (never silently falls back to mock products)
  const [categories, setCategories] = useState<AdaptedCategory[]>([]);
  const [retryToken, setRetryToken] = useState(0);
  const [fetchState, setFetchState] = useState<{
    key: string;
    products: AdaptedProduct[];
    pagination: BackendPagination;
    errorMessage: string | null;
  }>({
    key: "",
    products: [],
    pagination: {
      total: 0,
      page: 1,
      limit: PAGE_SIZE,
      totalPages: 1,
    },
    errorMessage: null,
  });

  // Derive filter state from URL query params so reload/sharing preserves state
  const filters: CatalogFilterState = useMemo(() => {
    const rawSort = searchParams.get("sort") as SortOption | null;
    const sort: SortOption =
      rawSort && VALID_SORTS.has(rawSort) ? rawSort : "newest";

    const urlCategories = lockedCategory
      ? [lockedCategory]
      : parseCsv(searchParams.get("category")).filter(
          (slug): slug is CategorySlug =>
            VALID_CATEGORIES.has(slug as CategorySlug),
        );

    const parsedPage = parsePositiveInt(searchParams.get("page"));

    return {
      query: searchParams.get("q") ?? "",
      sort,
      categories: urlCategories,
      sizes: parseCsv(searchParams.get("size")),
      colors: parseCsv(searchParams.get("color")),
      minPrice: parsePositiveInt(searchParams.get("minPrice")),
      maxPrice: parsePositiveInt(searchParams.get("maxPrice")),
      inStockOnly: searchParams.get("inStock") === "true",
      onSaleOnly: searchParams.get("onSale") === "true",
      page: parsedPage && parsedPage >= 1 ? parsedPage : 1,
    };
  }, [searchParams, lockedCategory]);

  // Local search draft state with debounce to avoid per-keystroke API requests
  const [searchDraft, setSearchDraft] = useState<{
    urlQuery: string;
    value: string;
  }>({ urlQuery: filters.query, value: filters.query });
  const searchInput =
    searchDraft.urlQuery === filters.query ? searchDraft.value : filters.query;
  const setSearchInput = useCallback(
    (nextValue: string) => {
      setSearchDraft({ urlQuery: filters.query, value: nextValue });
    },
    [filters.query],
  );
  const lastUrlQueryRef = useRef(filters.query);

  const updateUrlState = useCallback(
    (next: CatalogFilterState) => {
      const params = new URLSearchParams();

      if (next.query.trim()) params.set("q", next.query.trim());
      if (next.sort !== "newest") params.set("sort", next.sort);
      if (!lockedCategory && next.categories.length > 0) {
        params.set("category", next.categories.join(","));
      }
      if (next.sizes.length > 0) params.set("size", next.sizes.join(","));
      if (next.colors.length > 0) params.set("color", next.colors.join(","));
      if (next.minPrice !== undefined) {
        params.set("minPrice", String(next.minPrice));
      }
      if (next.maxPrice !== undefined) {
        params.set("maxPrice", String(next.maxPrice));
      }
      if (next.inStockOnly) params.set("inStock", "true");
      if (next.onSaleOnly) params.set("onSale", "true");
      if (next.page > 1) params.set("page", String(next.page));

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [lockedCategory, pathname, router],
  );

  const handleFilterChange = useCallback(
    (partial: Partial<CatalogFilterState>) => {
      updateUrlState({ ...filters, ...partial });
    },
    [filters, updateUrlState],
  );

  useEffect(() => {
    if (searchInput === filters.query) return;
    const timer = window.setTimeout(() => {
      lastUrlQueryRef.current = searchInput;
      updateUrlState({ ...filters, query: searchInput, page: 1 });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput, filters, updateUrlState]);

  const handleClearAll = useCallback(() => {
    setSearchInput("");
    updateUrlState({
      query: "",
      sort: filters.sort,
      categories: lockedCategory ? [lockedCategory] : [],
      sizes: [],
      colors: [],
      minPrice: undefined,
      maxPrice: undefined,
      inStockOnly: false,
      onSaleOnly: false,
      page: 1,
    });
  }, [filters.sort, lockedCategory, setSearchInput, updateUrlState]);

  // Fetch public categories once (cached & deduplicated in category.service.ts)
  useEffect(() => {
    const controller = new AbortController();
    getPublicCategories({ signal: controller.signal })
      .then((list) => setCategories(list))
      .catch(() => {
        // Category list is used for slug→ObjectId resolution; product fetch surfaces errors
      });
    return () => controller.abort();
  }, [retryToken]);

  const categoryIdBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.slug.trim().toLowerCase(), cat.id);
    }
    return map;
  }, [categories]);

  // Determine whether any client-side refinement filter is active
  // (Backend supports single category/size/color, no inStockOnly/onSaleOnly params)
  const needsClientRefinement =
    filters.inStockOnly ||
    filters.onSaleOnly ||
    (!lockedCategoryId && filters.categories.length > 1) ||
    filters.sizes.length > 1 ||
    filters.colors.length > 1;

  // Resolve single server-side category ObjectId when applicable
  const resolvedServerCategoryId = useMemo(() => {
    if (lockedCategoryId) return lockedCategoryId;
    if (filters.categories.length === 1) {
      return categoryIdBySlug.get(filters.categories[0].toLowerCase());
    }
    return undefined;
  }, [lockedCategoryId, filters.categories, categoryIdBySlug]);

  const requestPage = needsClientRefinement ? 1 : filters.page;
  const requestLimit = needsClientRefinement ? 100 : PAGE_SIZE;
  const requestSize = filters.sizes.length === 1 ? filters.sizes[0] : undefined;
  const requestColor =
    filters.colors.length === 1 ? filters.colors[0] : undefined;

  const requestKey = JSON.stringify({
    page: requestPage,
    limit: requestLimit,
    search: filters.query.trim(),
    category: resolvedServerCategoryId ?? "",
    minPrice: filters.minPrice ?? "",
    maxPrice: filters.maxPrice ?? "",
    size: requestSize ?? "",
    color: requestColor ?? "",
    sort: filters.sort,
    retryToken,
  });

  // Fetch live products from GET /products
  useEffect(() => {
    // Wait briefly if user filtered by a single category slug and categories haven't loaded yet
    if (
      !lockedCategoryId &&
      filters.categories.length === 1 &&
      categories.length === 0
    ) {
      return;
    }

    const controller = new AbortController();

    getPublicProducts({
      page: requestPage,
      limit: requestLimit,
      search: filters.query.trim() || undefined,
      category: resolvedServerCategoryId,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      size: requestSize,
      color: requestColor,
      sort: filters.sort,
      signal: controller.signal,
    })
      .then((result) => {
        setFetchState({
          key: requestKey,
          products: result.products,
          pagination: result.pagination,
          errorMessage: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setFetchState({
          key: requestKey,
          products: [],
          pagination: {
            total: 0,
            page: 1,
            limit: PAGE_SIZE,
            totalPages: 1,
          },
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load products from the FitWear catalog right now.",
        });
      });

    return () => controller.abort();
  }, [
    lockedCategoryId,
    categories.length,
    filters.categories.length,
    requestPage,
    requestLimit,
    filters.query,
    resolvedServerCategoryId,
    filters.minPrice,
    filters.maxPrice,
    requestSize,
    requestColor,
    filters.sort,
    requestKey,
  ]);

  const isLoading = fetchState.key !== requestKey;
  const products = fetchState.products;
  const pagination = fetchState.pagination;
  const errorMessage =
    fetchState.key === requestKey ? fetchState.errorMessage : null;

  // Client-side refinement ONLY for filters not natively supported by Backend query params
  const displayedAllProducts = useMemo(() => {
    if (!needsClientRefinement) return products;

    return products.filter((product) => {
      if (!lockedCategoryId && filters.categories.length > 1) {
        const matchesCat = filters.categories.some(
          (slug) =>
            product.categorySlug.toLowerCase() === slug.toLowerCase() ||
            product.categorySlugs.includes(slug),
        );
        if (!matchesCat) return false;
      }

      if (filters.sizes.length > 1) {
        const matchesSize = filters.sizes.some((s) =>
          product.sizes.some((ps) => ps.toLowerCase() === s.toLowerCase()),
        );
        if (!matchesSize) return false;
      }

      if (filters.colors.length > 1) {
        const matchesColor = filters.colors.some((c) =>
          product.colors.some(
            (pc) => pc.name.toLowerCase() === c.toLowerCase(),
          ),
        );
        if (!matchesColor) return false;
      }

      if (filters.inStockOnly && !product.inStock) {
        return false;
      }

      if (filters.onSaleOnly && !product.discountApplied && !product.compareAtPriceEgp) {
        return false;
      }

      return true;
    });
  }, [
    products,
    needsClientRefinement,
    lockedCategoryId,
    filters.categories,
    filters.sizes,
    filters.colors,
    filters.inStockOnly,
    filters.onSaleOnly,
  ]);

  const totalItems = needsClientRefinement
    ? displayedAllProducts.length
    : pagination.total;
  const totalPages = Math.max(
    1,
    needsClientRefinement
      ? Math.ceil(displayedAllProducts.length / PAGE_SIZE)
      : pagination.totalPages,
  );
  const safePage = Math.min(filters.page, totalPages);

  const paginatedProducts = useMemo(() => {
    if (!needsClientRefinement) return displayedAllProducts;
    const start = (safePage - 1) * PAGE_SIZE;
    return displayedAllProducts.slice(start, start + PAGE_SIZE);
  }, [displayedAllProducts, needsClientRefinement, safePage]);

  // Dynamic available sizes & colors from fetched live products
  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    for (const product of products) {
      for (const size of product.sizes) set.add(size);
    }
    if (set.size === 0 && lockedCategory && lockedCategory in CATALOG_CATEGORIES) {
      return CATALOG_CATEGORIES[lockedCategory].availableSizes;
    }
    return set.size > 0 ? Array.from(set) : ["XS", "S", "M", "L", "XL"];
  }, [products, lockedCategory]);

  const availableColors: ProductColorOption[] = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      for (const color of product.colors) {
        if (!map.has(color.name)) {
          map.set(color.name, color.hex);
        }
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const activeFilterCount = countActiveFilters(filters, lockedCategory);

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    if (filters.query.trim()) {
      chips.push({
        key: "q",
        label: `Search: "${filters.query.trim()}"`,
        onRemove: () => {
          setSearchInput("");
          handleFilterChange({ query: "", page: 1 });
        },
      });
    }

    if (!lockedCategory) {
      for (const slug of filters.categories) {
        const label =
          categories.find((c) => c.slug === slug)?.name ??
          CATALOG_CATEGORIES[slug]?.name ??
          slug;
        chips.push({
          key: `cat-${slug}`,
          label,
          onRemove: () =>
            handleFilterChange({
              categories: filters.categories.filter((c) => c !== slug),
              page: 1,
            }),
        });
      }
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceLabel =
        filters.minPrice !== undefined && filters.maxPrice !== undefined
          ? `${formatEgp(filters.minPrice)} – ${formatEgp(filters.maxPrice)}`
          : filters.minPrice !== undefined
            ? `From ${formatEgp(filters.minPrice)}`
            : `Up to ${formatEgp(filters.maxPrice ?? 0)}`;
      chips.push({
        key: "price",
        label: priceLabel,
        onRemove: () =>
          handleFilterChange({
            minPrice: undefined,
            maxPrice: undefined,
            page: 1,
          }),
      });
    }

    for (const size of filters.sizes) {
      chips.push({
        key: `size-${size}`,
        label: `Size: ${size}`,
        onRemove: () =>
          handleFilterChange({
            sizes: filters.sizes.filter((s) => s !== size),
            page: 1,
          }),
      });
    }

    for (const color of filters.colors) {
      chips.push({
        key: `color-${color}`,
        label: color,
        onRemove: () =>
          handleFilterChange({
            colors: filters.colors.filter((c) => c !== color),
            page: 1,
          }),
      });
    }

    if (filters.inStockOnly) {
      chips.push({
        key: "inStock",
        label: "In Stock Only",
        onRemove: () => handleFilterChange({ inStockOnly: false, page: 1 }),
      });
    }

    if (filters.onSaleOnly) {
      chips.push({
        key: "onSale",
        label: "On Sale",
        onRemove: () => handleFilterChange({ onSaleOnly: false, page: 1 }),
      });
    }

    return chips;
  }, [filters, lockedCategory, categories, handleFilterChange, setSearchInput]);

  return (
    <Container className="py-7 sm:py-10 lg:py-12">
      {/* Top Toolbar: Product Count, Mobile Filter Trigger, Search & Sorting */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {isLoading
              ? t("common.loading")
              : t("shop.showingCount", {
                  count: paginatedProducts.length,
                  total: totalItems,
                })}
          </p>

          <button
            type="button"
            onClick={openMobileDrawer}
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 text-xs font-medium tracking-[0.08em] uppercase text-brand-black transition-editorial hover:border-brand-black lg:hidden cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 18 18"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <path
                d="M2.5 4.5H15.5M5 9H13M7.5 13.5H10.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span>{t("shop.filters")}</span>
            {activeFilterCount > 0 ? (
              <Badge variant="gold" size="sm">
                {activeFilterCount}
              </Badge>
            ) : null}
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64 lg:w-72">
            <label htmlFor="catalog-search" className="sr-only">
              {t("shop.searchPlaceholder")}
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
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
              id="catalog-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("shop.searchPlaceholder")}
              className="h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface ps-10 pe-8 text-sm text-brand-black placeholder:text-subtle transition-editorial focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
            {searchInput ? (
              <button
                type="button"
                aria-label={t("common.reset")}
                onClick={() => {
                  setSearchInput("");
                  handleFilterChange({ query: "", page: 1 });
                }}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-brand-black cursor-pointer"
              >
                ✕
              </button>
            ) : null}
          </div>

          <div className="sm:w-52">
            <Select
              aria-label={t("shop.sortLabel")}
              value={filters.sort}
              onChange={(e) =>
                handleFilterChange({
                  sort: e.target.value as SortOption,
                  page: 1,
                })
              }
              options={localizedSortOptions}
            />
          </div>
        </div>
      </div>

      {/* Selected Filter Chips */}
      {activeChips.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove filter ${chip.label}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
            >
              <span>{chip.label}</span>
              <span aria-hidden="true" className="text-muted">
                ×
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearAll}
            className="ms-1 text-xs font-medium text-brand-gold underline-offset-4 hover:underline cursor-pointer"
          >
            {t("shop.clearFilters")}
          </button>
        </div>
      ) : null}

      {/* Main Split: Desktop Sidebar Left + Product Grid Right */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Desktop Left Sidebar */}
        <aside
          aria-label="Product filters"
          className="hidden lg:block lg:col-span-3"
        >
          <div className="sticky top-28 rounded-[var(--radius-md)] border border-border bg-surface p-5">
            <CatalogFilters
              filters={filters}
              lockedCategory={lockedCategory}
              availableSizes={availableSizes}
              availableColors={availableColors}
              onChange={handleFilterChange}
              onClearAll={handleClearAll}
              activeFilterCount={activeFilterCount}
            />
          </div>
        </aside>

        {/* Product Grid Column */}
        <div className="lg:col-span-9">
          {isLoading ? (
            <div
              aria-busy="true"
              aria-label="Loading products"
              className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3 lg:gap-6"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <Skeleton className="aspect-[4/5] w-full rounded-[var(--radius-md)]" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-16 text-center"
            >
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
                Catalog Unavailable
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium text-heading">
                Unable to load products
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted">
                {errorMessage}
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => setRetryToken((t) => t + 1)}
                className="mt-6"
              >
                {t("common.retry")}
              </Button>
            </div>
          ) : paginatedProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3 lg:gap-6">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <CatalogPagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={PAGE_SIZE}
                onPageChange={(page) => {
                  handleFilterChange({ page });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-16 text-center">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
                {t("shop.noResultsEyebrow")}
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium text-heading">
                {t("shop.noResultsTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted">
                {t("shop.noResultsDesc")}
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={handleClearAll}
                className="mt-6"
              >
                {t("shop.clearFilters")}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Animated Filter Drawer (lazy-loaded on first open) */}
      {hasOpenedMobileDrawer ? (
        <MobileFilterDrawer
          key={isMobileDrawerOpen ? "open" : "closed"}
          isOpen={isMobileDrawerOpen}
          onClose={() => setIsMobileDrawerOpen(false)}
          filters={filters}
          lockedCategory={lockedCategory}
          availableSizes={availableSizes}
          availableColors={availableColors}
          onApply={updateUrlState}
          onClearAll={handleClearAll}
          countActiveFilters={(state) =>
            countActiveFilters(state, lockedCategory)
          }
        />
      ) : null}
    </Container>
  );
}
