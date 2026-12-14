"use client";

import Image from "next/image";
import Link from "next/link";
import { Container, ScrollReveal } from "@/components/ui";
import { PROMO_BANNER_CONTENT } from "@/constants/homepage";
import { useTranslation } from "@/providers/settings-provider";

export function PromoBannerSection() {
  const { t } = useTranslation();
  return (
    <section
      aria-label="Seasonal promotional campaign"
      className="py-8 sm:py-14 lg:py-20"
    >
      <Container>
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-surface-warm shadow-editorial-md">
            <div className="relative min-h-[21rem] sm:min-h-[28rem] lg:min-h-[32rem] w-full">
              <Image
                src={PROMO_BANNER_CONTENT.image}
                alt={PROMO_BANNER_CONTENT.imageAlt}
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover object-right lg:object-center"
              />

              {/* Clean subtle editorial overlay for left-side text legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-brand-off-white/78 sm:bg-brand-off-white/60 lg:bg-transparent lg:bg-gradient-to-r lg:from-brand-off-white/95 lg:via-brand-off-white/70 lg:to-transparent"
              />

              <div className="relative z-10 flex min-h-[21rem] sm:min-h-[28rem] lg:min-h-[32rem] max-w-xl flex-col justify-center p-5 sm:p-10 lg:p-14">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
                  <span
                    aria-hidden="true"
                    className="h-px w-5 bg-brand-gold/80"
                  />
                  {t("home.promo.eyebrow")}
                </span>

                <h2 className="mt-3 font-display text-2xl font-medium leading-[1.14] tracking-tight text-heading sm:mt-4 sm:text-4xl lg:text-[2.75rem]">
                  {t("home.promo.headline")}
                </h2>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-charcoal sm:mt-4 sm:text-base">
                  {t("home.promo.description")}
                </p>

                <div className="mt-6 sm:mt-7">
                  <Link
                    href={PROMO_BANNER_CONTENT.ctaHref}
                    className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
                  >
                    <span>{t("home.promo.cta")}</span>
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
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
