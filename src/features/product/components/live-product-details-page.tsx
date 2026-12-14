"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Container, Skeleton } from "@/components/ui";
import { ProductGallery } from "@/features/product/components/product-gallery";
import { ProductInfoPanel } from "@/features/product/components/product-info-panel";
import { RelatedProductsSection } from "@/features/product/components/related-products-section";
import { Breadcrumb } from "@/features/shop";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import {
  clearProductCache,
  getPublicProducts,
  resolveProductBySlug,
} from "@/services/product.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

export function LiveProductDetailsPage({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [retryToken, setRetryToken] = useState(0);
  const requestKey = `${slug}::${retryToken}`;
  const [resolvedState, setResolvedState] = useState<{
    key: string;
    status: "found" | "not_found" | "error";
    product: AdaptedProduct | null;
    errorMessage: string | null;
  } | null>(null);
  const [relatedState, setRelatedState] = useState<{
    key: string;
    items: AdaptedProduct[];
  }>({ key: "", items: [] });

  useEffect(() => {
    const controller = new AbortController();

    resolveProductBySlug(slug, controller.signal)
      .then(async (resolved) => {
        if (controller.signal.aborted) return;
        if (!resolved) {
          setResolvedState({
            key: requestKey,
            status: "not_found",
            product: null,
            errorMessage: null,
          });
          return;
        }

        setResolvedState({
          key: requestKey,
          status: "found",
          product: resolved,
          errorMessage: null,
        });

        // Load related products from the same Backend category (non-blocking)
        if (resolved.categoryId) {
          try {
            const relatedRes = await getPublicProducts({
              category: resolved.categoryId,
              limit: 8,
              signal: controller.signal,
            });
            if (!controller.signal.aborted) {
              setRelatedState({
                key: requestKey,
                items: relatedRes.products
                  .filter((item) => item.backendId !== resolved.backendId)
                  .slice(0, 6),
              });
            }
          } catch {
            // Related products are supplemental; do not fail the main product view
          }
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResolvedState({
          key: requestKey,
          status: "error",
          product: null,
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load this product from the FitWear catalog.",
        });
      });

    return () => controller.abort();
  }, [slug, requestKey]);

  const status =
    !resolvedState || resolvedState.key !== requestKey
      ? "loading"
      : resolvedState.status;
  const product =
    resolvedState?.key === requestKey ? resolvedState.product : null;
  const errorMessage =
    resolvedState?.key === requestKey ? resolvedState.errorMessage : null;
  const relatedProducts =
    relatedState.key === requestKey ? relatedState.items : [];

  if (status === "loading") {
    return (
      <main className="flex-1 bg-background">
        <Container className="py-6 sm:py-8 lg:py-12">
          <Skeleton className="mb-6 h-4 w-56 sm:mb-8" />
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14">
            <div className="lg:col-span-7">
              <Skeleton className="aspect-[4/5] w-full rounded-[var(--radius-md)]" />
            </div>
            <div className="space-y-4 lg:col-span-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-7 w-36" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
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
              {t("catalog.productLoadError")}
            </h1>
            <p className="mt-2 text-sm text-muted">{errorMessage}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Button
                variant="primary"
                onClick={() => {
                  clearProductCache();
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

  if (status === "not_found" || !product) {
    return (
      <main className="flex-1 bg-background">
        <Container className="flex min-h-[60vh] items-center justify-center py-12">
          <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center shadow-editorial-xs">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
              {t("catalog.productNotFoundEyebrow")}
            </p>
            <h1 className="mt-2 font-display text-2xl font-medium text-heading">
              {t("catalog.productNotFoundTitle")}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("catalog.productNotFoundDesc", { slug })}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
              >
                {t("common.exploreShop")}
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

  const galleryImages =
    product.gallery.length > 0
      ? product.gallery
      : [{ src: "/images/home/hero-campaign.jpg", alt: product.name }];

  return (
    <main className="flex-1 bg-background">
      <Container className="py-6 sm:py-8 lg:py-12">
        <Breadcrumb
          items={[
            { label: t("nav.home"), href: "/" },
            { label: t("nav.shop"), href: "/shop" },
            ...(product.categorySlug
              ? [
                  {
                    label: product.categoryName || product.category,
                    href: `/categories/${product.categorySlug}`,
                  },
                ]
              : []),
            { label: product.name },
          ]}
          className="mb-6 sm:mb-8"
        />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery
              images={galleryImages}
              productName={product.name}
              badge={product.badge}
            />
          </div>

          {/* Right: Sticky Product Information & Authoritative Variant Actions */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <ProductInfoPanel key={product.backendId} product={product} />
          </div>
        </div>
      </Container>

      {relatedProducts.length > 0 ? (
        <RelatedProductsSection products={relatedProducts} />
      ) : null}
    </main>
  );
}
