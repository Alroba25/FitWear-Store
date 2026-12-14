"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Button, Container, Skeleton } from "@/components/ui";
import { CATALOG_CATEGORIES } from "@/constants/catalog";
import { CatalogExplorer } from "@/features/shop/components/catalog-explorer";
import { CategoryBanner } from "@/features/shop/components/category-banner";
import type { AdaptedCategory } from "@/lib/adapters/category.adapter";
import {
  clearCategoryCache,
  resolveCategoryBySlug,
} from "@/services/category.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";
import type { CatalogCategory, CategorySlug } from "@/types/catalog";

const FALLBACK_BANNER_IMAGE = "/images/home/hero-campaign.jpg";

function buildBannerCategory(live: AdaptedCategory): CatalogCategory {
  const editorialMeta =
    live.slug in CATALOG_CATEGORIES
      ? CATALOG_CATEGORIES[live.slug as CategorySlug]
      : undefined;

  return {
    slug: (editorialMeta?.slug ?? live.slug) as CategorySlug,
    name: live.name,
    eyebrow: live.parentCategoryName
      ? `${live.parentCategoryName} · Collection`
      : editorialMeta?.eyebrow ?? "FitWear Collection",
    title: live.name,
    description:
      live.description ||
      editorialMeta?.description ||
      `Explore curated ${live.name} essentials from FitWear.`,
    bannerImage:
      live.image || editorialMeta?.bannerImage || FALLBACK_BANNER_IMAGE,
    bannerAlt: editorialMeta?.bannerAlt ?? `${live.name} collection`,
    availableSizes: editorialMeta?.availableSizes ?? ["XS", "S", "M", "L", "XL"],
  };
}

export function LiveCategoryPage({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [retryToken, setRetryToken] = useState(0);
  const requestKey = `${slug}::${retryToken}`;
  const [resolvedState, setResolvedState] = useState<{
    key: string;
    status: "found" | "not_found" | "error";
    category: AdaptedCategory | null;
    errorMessage: string | null;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    resolveCategoryBySlug(slug, controller.signal)
      .then((matched) => {
        if (controller.signal.aborted) return;
        if (!matched) {
          setResolvedState({
            key: requestKey,
            status: "not_found",
            category: null,
            errorMessage: null,
          });
          return;
        }
        setResolvedState({
          key: requestKey,
          status: "found",
          category: matched,
          errorMessage: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResolvedState({
          key: requestKey,
          status: "error",
          category: null,
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load this category from the FitWear catalog.",
        });
      });

    return () => controller.abort();
  }, [slug, requestKey]);

  const status =
    !resolvedState || resolvedState.key !== requestKey
      ? "loading"
      : resolvedState.status;
  const category =
    resolvedState?.key === requestKey ? resolvedState.category : null;
  const errorMessage =
    resolvedState?.key === requestKey ? resolvedState.errorMessage : null;

  if (status === "loading") {
    return (
      <main className="flex-1 bg-background">
        <div className="border-b border-border bg-surface-subtle/70">
          <Container className="py-10 sm:py-14">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-4 h-10 w-64" />
            <Skeleton className="mt-3 h-4 w-96 max-w-full" />
          </Container>
        </div>
        <Container className="py-10">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] w-full" />
            ))}
          </div>
        </Container>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex-1 bg-background">
        <Container className="flex min-h-[60vh] items-center justify-center py-12">
          <div
            role="alert"
            className="w-full max-w-md rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center shadow-editorial-xs"
          >
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
              {t("catalog.unavailableEyebrow")}
            </p>
            <h1 className="mt-2 font-display text-2xl font-medium text-heading">
              {t("catalog.categoryLoadError")}
            </h1>
            <p className="mt-2 text-sm text-muted">{errorMessage}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Button
                variant="primary"
                onClick={() => {
                  clearCategoryCache();
                  setRetryToken((t) => t + 1);
                }}
              >
                {t("common.retry")}
              </Button>
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-black transition-editorial hover:border-brand-black"
              >
                {t("common.exploreShop")}
              </Link>
            </div>
          </div>
        </Container>
      </main>
    );
  }

  if (status === "not_found" || !category) {
    return (
      <main className="flex-1 bg-background">
        <Container className="flex min-h-[60vh] items-center justify-center py-12">
          <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center shadow-editorial-xs">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
              {t("catalog.categoryNotFoundEyebrow")}
            </p>
            <h1 className="mt-2 font-display text-2xl font-medium text-heading">
              {t("catalog.categoryNotFoundTitle")}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("catalog.categoryNotFoundDesc", { slug })}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
              >
                {t("catalog.shopAllCollections")}
              </Link>
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-black transition-editorial hover:border-brand-black"
              >
                {t("common.backHome")}
              </Link>
            </div>
          </div>
        </Container>
      </main>
    );
  }

  const bannerCategory = buildBannerCategory(category);
  const lockedKnownSlug =
    category.slug in CATALOG_CATEGORIES
      ? (category.slug as CategorySlug)
      : undefined;

  return (
    <main className="flex-1 bg-background">
      <CategoryBanner category={bannerCategory} />

      <Suspense
        fallback={
          <Container className="py-10">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[4/5] w-full" />
              ))}
            </div>
          </Container>
        }
      >
        <CatalogExplorer
          lockedCategory={lockedKnownSlug}
          lockedCategoryId={category.id}
        />
      </Suspense>
    </main>
  );
}
