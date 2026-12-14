"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  Container,
  ScrollReveal,
  SectionHeading,
  Skeleton,
} from "@/components/ui";
import { ProductCard } from "@/features/home/components/product-card";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { cn } from "@/lib/cn";
import { getPublicProducts } from "@/services/product.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

/**
 * Best Sellers / Curated Featured Slider.
 * Temporary presentation strategy: Backend does not currently track sales-ranked
 * best-seller counts, so this section loads `isFeatured=true` active products
 * (falling back to newest active products only if zero products are marked featured).
 */
export function BestSellersSection() {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<AdaptedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getPublicProducts({
      isFeatured: true,
      sort: "newest",
      limit: 8,
      signal: controller.signal,
    })
      .then(async (featuredResult) => {
        if (controller.signal.aborted) return;
        if (featuredResult.products.length > 0) {
          setProducts(featuredResult.products);
          setErrorMessage(null);
          setIsLoading(false);
          return;
        }
        const fallbackResult = await getPublicProducts({
          sort: "newest",
          limit: 8,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setProducts(fallbackResult.products);
          setErrorMessage(null);
          setIsLoading(false);
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setProducts([]);
        setErrorMessage(
          isApiError(error)
            ? error.message
            : "Unable to load featured pieces right now.",
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [retryToken]);

  useEffect(() => {
    updateScrollControls();
    window.addEventListener("resize", updateScrollControls, { passive: true });
    return () => window.removeEventListener("resize", updateScrollControls);
  }, [updateScrollControls, products.length]);

  const scrollByCards = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 280);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label={t("home.bestSellers.title")} className="py-12 sm:py-16 lg:py-24">
      <Container>
        <ScrollReveal>
          <SectionHeading
            eyebrow={t("home.bestSellers.eyebrow")}
            title={t("home.bestSellers.title")}
            description={t("home.bestSellers.description")}
            action={
              products.length > 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollByCards("prev")}
                    disabled={!canScrollPrev}
                    aria-label="Previous best sellers"
                    className={cn(
                      "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-brand-black transition-editorial",
                      "hover:border-brand-black hover:bg-brand-black hover:text-brand-white",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                      "disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-surface disabled:hover:text-brand-black disabled:hover:border-border-strong cursor-pointer",
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-4 w-4"
                    >
                      <path
                        d="M10 3.5L5.5 8L10 12.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByCards("next")}
                    disabled={!canScrollNext}
                    aria-label="Next best sellers"
                    className={cn(
                      "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-brand-black transition-editorial",
                      "hover:border-brand-black hover:bg-brand-black hover:text-brand-white",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                      "disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-surface disabled:hover:text-brand-black disabled:hover:border-border-strong cursor-pointer",
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-4 w-4"
                    >
                      <path
                        d="M6 3.5L10.5 8L6 12.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              ) : null
            }
            className="mb-7 sm:mb-10 lg:mb-12"
          />
        </ScrollReveal>

        {isLoading ? (
          <div aria-busy="true" className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-[3/3.6] w-full rounded-[var(--radius-md)] sm:aspect-[4/5]" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-12 text-center"
          >
            <p className="text-sm font-medium text-heading">
              Unable to load featured pieces
            </p>
            <p className="mt-1 text-xs text-muted">{errorMessage}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setIsLoading(true);
                setErrorMessage(null);
                setRetryToken((t) => t + 1);
              }}
            >
              Retry
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-12 text-center">
            <p className="text-sm text-muted">
              Curated featured pieces will appear here once published.
            </p>
          </div>
        ) : (
          <div
            ref={trackRef}
            onScroll={updateScrollControls}
            tabIndex={0}
            aria-label="Best selling products carousel"
            className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-3 scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-[var(--radius-md)] sm:gap-5 sm:pb-4"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="w-[64%] shrink-0 snap-start sm:w-[46%] lg:w-[calc(25%-15px)]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
