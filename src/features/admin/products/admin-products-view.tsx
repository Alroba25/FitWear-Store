"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Select, Skeleton } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import {
  AdminConfirmDialog,
  AdminDataTable,
  AdminEmptyState,
  AdminFilters,
  AdminPageHeader,
  AdminPagination,
  AdminSearch,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import type { AdaptedCategory } from "@/lib/adapters/category.adapter";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { fetchAdminCategories } from "@/services/admin-category.service";
import {
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProductStatus,
} from "@/services/admin-product.service";
import { clearAdminAnalyticsCache } from "@/services/admin-analytics.service";
import { clearProductCache } from "@/services/product.service";
import { isApiError, type BackendPagination } from "@/types/api";
import type { SortOption } from "@/types/catalog";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];

export function AdminProductsView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const activeUserId = user?.id ?? null;

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);
  const [refreshToken, setRefreshToken] = useState(0);

  const [categories, setCategories] = useState<AdaptedCategory[]>([]);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdaptedProduct | null>(null);
  const [banner, setBanner] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();
    fetchAdminCategories(controller.signal)
      .then((list) => {
        if (!controller.signal.aborted) setCategories(list);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [activeUserId]);

  const requestKey = activeUserId
    ? `${activeUserId}::${debouncedSearch}::${categoryId}::${sortBy}::${page}::${refreshToken}`
    : "";

  const [loadState, setLoadState] = useState<{
    key: string;
    products: AdaptedProduct[];
    pagination: BackendPagination;
    error: string | null;
  }>({
    key: "",
    products: [],
    pagination: { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 },
    error: null,
  });

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchAdminProducts({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch || undefined,
      category: categoryId || undefined,
      sort: sortBy,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          products: res.products,
          pagination: res.pagination,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          products: [],
          pagination: { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 },
          error: isApiError(error)
            ? error.message
            : "Unable to load products from the Backend.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, page, debouncedSearch, categoryId, sortBy, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const products = loadState.key === requestKey ? loadState.products : [];
  const pagination =
    loadState.key === requestKey
      ? loadState.pagination
      : { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 };
  const loadError = loadState.key === requestKey ? loadState.error : null;

  const handleToggleStatus = async (product: AdaptedProduct) => {
    if (mutatingId) return;
    setMutatingId(product.backendId);
    setBanner(null);

    try {
      const nextActive = !product.isActive;
      await updateAdminProductStatus(product.backendId, nextActive);
      clearProductCache();
      clearAdminAnalyticsCache();
      toast.success(
        `"${product.name}" ${nextActive ? "activated" : "deactivated"}.`,
        {
          title: "Product Updated",
          dedupeKey: `admin-product-status-${product.backendId}`,
        },
      );
      setBanner({
        variant: "success",
        message: `"${product.name}" ${nextActive ? "activated" : "deactivated"}.`,
      });
      setRefreshToken((t) => t + 1);
    } catch (error) {
      toast.apiError(error, "Unable to update product status.", {
        dedupeKey: `admin-product-status-err-${product.backendId}`,
      });
      setBanner({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to update product status.",
      });
    } finally {
      setMutatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || mutatingId) return;
    const target = deleteTarget;
    setMutatingId(target.backendId);
    setBanner(null);

    try {
      await deleteAdminProduct(target.backendId);
      clearProductCache();
      clearAdminAnalyticsCache();
      setDeleteTarget(null);
      toast.success(t("toast.productDeletedMsg", { name: target.name }), {
        title: t("toast.productDeletedTitle"),
        dedupeKey: `admin-product-del-${target.backendId}`,
      });
      setBanner({
        variant: "success",
        message: `Deleted product "${target.name}".`,
      });
      setRefreshToken((t) => t + 1);
    } catch (error) {
      setDeleteTarget(null);
      toast.apiError(error, "Unable to delete product.", {
        dedupeKey: `admin-product-del-err-${target.backendId}`,
      });
      setBanner({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to delete product.",
      });
    } finally {
      setMutatingId(null);
    }
  };

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...categories.map((c) => ({ label: c.name, value: c.id })),
  ];

  return (
    <div>
      <AdminPageHeader
        title={t("admin.productsTitle")}
        description="Manage live FitWear catalog products, variants, server-calculated pricing, and Cloudinary imagery."
        actions={
          <Link
            href="/admin/products/new"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-4 text-xs font-medium tracking-[0.08em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
          >
            {t("admin.addProduct")}
          </Link>
        }
      />

      {banner ? (
        <div
          role={banner.variant === "error" ? "alert" : "status"}
          className={
            banner.variant === "error"
              ? "mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-medium text-danger"
              : "mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-brand-gold/40 bg-accent-soft px-4 py-3 text-xs font-medium text-heading"
          }
        >
          <span>{banner.message}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="cursor-pointer"
          >
            ✕
          </button>
        </div>
      ) : null}

      <AdminFilters>
        <AdminSearch
          value={searchInput}
          onChange={setSearchInput}
          placeholder={t("shop.searchPlaceholder")}
          className="w-full sm:w-64"
        />
        <div className="w-full sm:w-44">
          <Select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            options={categoryOptions}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setPage(1);
            }}
            options={SORT_OPTIONS}
          />
        </div>
      </AdminFilters>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-6 text-center"
        >
          <p className="text-sm font-medium text-danger">{loadError}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setRefreshToken((t) => t + 1)}
          >
            Retry
          </Button>
        </div>
      ) : products.length === 0 ? (
        <AdminEmptyState
          title="No products found"
          description="Try adjusting your search/category filter or create a new product."
        />
      ) : (
        <>
          <AdminDataTable>
            <table className="w-full min-w-[52rem] text-start text-xs">
              <thead className="border-b border-border bg-background text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">{t("admin.col.product")}</th>
                  <th className="px-4 py-3">{t("admin.col.category")}</th>
                  <th className="px-4 py-3">{t("admin.col.price")}</th>
                  <th className="px-4 py-3">{t("admin.col.stock")}</th>
                  <th className="px-4 py-3">{t("admin.col.status")}</th>
                  <th className="px-4 py-3 text-end">{t("admin.col.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((product) => {
                  const busy = mutatingId === product.backendId;
                  const displayStatus = !product.isActive
                    ? "draft"
                    : product.stockCount === 0
                      ? "out_of_stock"
                      : "active";

                  return (
                    <tr
                      key={product.backendId}
                      className="transition-colors hover:bg-background/60"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle">
                            {product.image ? (
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[9px] text-muted">
                                FW
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-heading">
                              {product.name}
                            </p>
                            <p className="font-mono text-[11px] text-muted">
                              {product.sku || product.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {product.categoryName || product.category}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-heading">
                          {product.hasVariablePricing
                            ? `From ${formatEgp(product.minPriceEgp)}`
                            : formatEgp(product.priceEgp)}
                        </p>
                        {product.compareAtPriceEgp ? (
                          <p className="text-[11px] text-subtle line-through">
                            {formatEgp(product.compareAtPriceEgp)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {product.variants.length}{" "}
                        {product.variants.length === 1 ? "variant" : "variants"}{" "}
                        · {product.stockCount} in stock
                      </td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={displayStatus} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/admin/products/${product.backendId}/edit`}
                            className="font-medium text-heading hover:text-brand-gold"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleStatus(product)}
                            className="font-medium text-muted hover:text-heading disabled:opacity-40 cursor-pointer"
                          >
                            {product.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeleteTarget(product)}
                            className="font-medium text-muted hover:text-danger disabled:opacity-40 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </AdminDataTable>

          <AdminPagination
            page={pagination.page}
            totalPages={Math.max(1, pagination.totalPages)}
            totalItems={pagination.total}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete Product"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name}"? Products referenced by existing orders cannot be deleted and should be deactivated instead.`
            : ""
        }
        confirmLabel="Delete Product"
      />
    </div>
  );
}
