"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Button,
  Container,
  ScrollReveal,
  SectionHeading,
  Skeleton,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui";
import { ProductCard } from "@/features/home/components/product-card";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { getPublicProducts } from "@/services/product.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

export function NewArrivalsSection() {
  const { t } = useTranslation();
  const [products, setProducts] = useState<AdaptedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPublicProducts({ sort: "newest", limit: 4, signal: controller.signal })
      .then((result) => {
        setProducts(result.products);
        setErrorMessage(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setProducts([]);
        setErrorMessage(
          isApiError(error)
            ? error.message
            : "Unable to load new arrivals right now.",
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [retryToken]);

  return (
    <section
      aria-label="New Arrivals"
      className="border-t border-border bg-surface py-12 sm:py-16 lg:py-24"
    >
      <Container>
        <ScrollReveal>
          <SectionHeading
            eyebrow={t("home.newArrivals.eyebrow")}
            title={t("home.newArrivals.title")}
            description={t("home.newArrivals.description")}
            action={
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-brand-black/80 px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:bg-brand-black hover:text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                {t("home.newArrivals.viewAll")}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3.5 w-3.5 rtl:rotate-180"
                >
                  <path
                    d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            }
            className="mb-7 sm:mb-10 lg:mb-12"
          />
        </ScrollReveal>

        {isLoading ? (
          <div
            aria-busy="true"
            className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6"
          >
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
            className="rounded-[var(--radius-lg)] border border-border bg-background px-6 py-12 text-center"
          >
            <p className="text-sm font-medium text-heading">
              Unable to load New Arrivals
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
          <div className="rounded-[var(--radius-lg)] border border-border bg-background px-6 py-12 text-center">
            <p className="text-sm text-muted">
              New seasonal arrivals will appear here once published.
            </p>
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {products.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </Container>
    </section>
  );
}
