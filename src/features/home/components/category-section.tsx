"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
import { HOME_CATEGORIES } from "@/constants/homepage";
import type { AdaptedCategory } from "@/lib/adapters/category.adapter";
import {
  clearCategoryCache,
  getPublicCategories,
} from "@/services/category.service";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

const FALLBACK_CATEGORY_IMAGE = "/images/home/hero-campaign.jpg";

function resolveCategoryVisual(category: AdaptedCategory) {
  const editorial = HOME_CATEGORIES.find(
    (item) => item.id === category.slug.toLowerCase(),
  );
  return {
    image: category.image || editorial?.image || FALLBACK_CATEGORY_IMAGE,
    imageAlt: editorial?.imageAlt ?? `${category.name} collection`,
    subtitle:
      category.description ||
      editorial?.subtitle ||
      `Explore ${category.name} essentials`,
  };
}

export function CategorySection() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState<AdaptedCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPublicCategories({ signal: controller.signal })
      .then((list) => {
        const topLevel = list.filter((cat) => cat.parentId === null);
        setCategories((topLevel.length > 0 ? topLevel : list).slice(0, 6));
        setErrorMessage(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setCategories([]);
        setErrorMessage(
          isApiError(error)
            ? error.message
            : "Unable to load store categories right now.",
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [retryToken]);

  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="py-12 sm:py-16 lg:py-24"
    >
      <Container>
        <ScrollReveal>
          <SectionHeading
            eyebrow={t("home.categories.eyebrow")}
            title={t("home.categories.title")}
            headingId="shop-by-category-heading"
            description={t("home.categories.description")}
            align="center"
            size="md"
            className="mb-7 sm:mb-10 lg:mb-12"
          />
        </ScrollReveal>

        {isLoading ? (
          <div
            aria-busy="true"
            className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton
                key={index}
                className="aspect-[3/3.6] w-full rounded-[var(--radius-md)] sm:aspect-[4/5]"
              />
            ))}
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-12 text-center"
          >
            <p className="text-sm font-medium text-heading">
              Unable to load categories
            </p>
            <p className="mt-1 text-xs text-muted">{errorMessage}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                clearCategoryCache();
                setIsLoading(true);
                setErrorMessage(null);
                setRetryToken((t) => t + 1);
              }}
            >
              Retry
            </Button>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-12 text-center">
            <p className="text-sm text-muted">
              No active categories are currently published.
            </p>
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {categories.map((category) => {
              const visual = resolveCategoryVisual(category);
              return (
                <StaggerItem key={category.id}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group relative block overflow-hidden rounded-[var(--radius-md)] bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <div className="relative aspect-[3/3.6] w-full overflow-hidden sm:aspect-[4/5]">
                      <Image
                        src={visual.image}
                        alt={visual.imageAlt}
                        fill
                        sizes="(max-width: 640px) 48vw, (max-width: 1024px) 48vw, 33vw"
                        className="object-cover object-center transition-image group-hover:scale-[1.05]"
                      />

                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand-black/80 via-brand-black/35 to-transparent sm:h-2/5 sm:from-brand-black/75 sm:via-brand-black/30"
                      />

                      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1.5 p-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:p-5 lg:p-6">
                        <div>
                          <h3 className="font-display text-lg font-medium tracking-tight text-brand-white sm:text-2xl">
                            {category.name}
                          </h3>
                          <p className="hidden sm:block mt-1 text-xs text-brand-off-white/85 line-clamp-1">
                            {visual.subtitle}
                          </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 border-b border-brand-gold/80 pb-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-brand-white transition-editorial group-hover:border-brand-white group-hover:text-brand-gold sm:gap-1.5 sm:text-[11px] sm:tracking-[0.14em]">
                          Shop Now
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          >
                            <path
                              d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </Container>
    </section>
  );
}
