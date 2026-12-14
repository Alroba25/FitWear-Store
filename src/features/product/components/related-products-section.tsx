"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Container, ScrollReveal, SectionHeading } from "@/components/ui";
import { ProductCard } from "@/features/home";
import { cn } from "@/lib/cn";
import { useTranslation } from "@/providers/settings-provider";
import type { CatalogProduct } from "@/types/catalog";

export interface RelatedProductsSectionProps {
  products: CatalogProduct[];
}

export function RelatedProductsSection({
  products,
}: RelatedProductsSectionProps) {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollControls();
    window.addEventListener("resize", updateScrollControls, { passive: true });
    return () => window.removeEventListener("resize", updateScrollControls);
  }, [updateScrollControls]);

  if (products.length === 0) return null;

  const scrollByCards = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 260);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-label="Related Products"
      className="border-t border-border bg-surface py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <ScrollReveal>
          <SectionHeading
            eyebrow={t("product.relatedEyebrow")}
            title={t("product.relatedTitle")}
            description="Thoughtfully paired silhouettes and essentials from the same collection."
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollByCards("prev")}
                  disabled={!canScrollPrev}
                  aria-label="Previous related products"
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-surface text-brand-black transition-editorial sm:h-11 sm:w-11",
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
                  aria-label="Next related products"
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-surface text-brand-black transition-editorial sm:h-11 sm:w-11",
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
            }
            className="mb-7 sm:mb-10"
          />
        </ScrollReveal>

        <div
          ref={trackRef}
          onScroll={updateScrollControls}
          tabIndex={0}
          aria-label="Related products carousel"
          className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-3 scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-[var(--radius-md)] sm:gap-5 sm:pb-4"
        >
          {products.map((item) => (
            <div
              key={item.id}
              className="w-[64%] shrink-0 snap-start sm:w-[46%] lg:w-[calc(25%-15px)]"
            >
              <ProductCard product={item} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
