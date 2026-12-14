"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge, Container, ImageTransition, ScrollReveal } from "@/components/ui";
import { FEATURED_COLLECTION } from "@/constants/homepage";
import { useTranslation } from "@/providers/settings-provider";

export function FeaturedCollectionSection() {
  const { t } = useTranslation();
  return (
    <section
      id="featured-collection"
      aria-label="Featured Collection"
      className="scroll-mt-24 border-y border-border bg-surface-subtle py-12 sm:py-16 lg:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Asymmetric Editorial Image Column (7 cols on desktop) */}
          <div className="lg:col-span-7">
            <ImageTransition className="relative rounded-[var(--radius-lg)] bg-surface-warm shadow-editorial-md">
              <div className="relative aspect-[4/3.6] w-full sm:aspect-[5/4] lg:aspect-[4/4.4]">
                <Image
                  src={FEATURED_COLLECTION.image}
                  alt={FEATURED_COLLECTION.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-center"
                />
              </div>
            </ImageTransition>
          </div>

          {/* Editorial Narrative Column (5 cols on desktop) */}
          <ScrollReveal className="lg:col-span-5">
            <div className="flex flex-col items-start">
              <Badge variant="gold" dot>
                {FEATURED_COLLECTION.seasonTag}
              </Badge>

              <p className="mt-5 text-xs font-semibold tracking-[0.2em] uppercase text-muted">
                {t("home.featured.eyebrow")}
              </p>

              <h2 className="mt-2 font-display text-2xl font-medium leading-[1.14] tracking-tight text-heading sm:text-4xl">
                {t("home.featured.title")}
              </h2>

              <p className="mt-3.5 text-sm leading-relaxed text-brand-charcoal sm:mt-5 sm:text-base">
                {t("home.featured.description")}
              </p>

              <ul className="mt-5 space-y-2 border-t border-border-strong pt-5 text-sm text-foreground sm:mt-6 sm:space-y-2.5 sm:pt-6">
                {FEATURED_COLLECTION.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 w-full sm:mt-8 sm:w-auto">
                <Link
                  href={FEATURED_COLLECTION.ctaHref}
                  className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface-subtle sm:w-auto"
                >
                  <span>{t("home.featured.cta")}</span>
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
              </div>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
