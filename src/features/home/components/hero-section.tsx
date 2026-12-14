"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Container, SlideUp } from "@/components/ui";
import { HERO_CONTENT } from "@/constants/homepage";
import { EDITORIAL_EASE, imageRevealVariants } from "@/lib/animations";
import { useTranslation } from "@/providers/settings-provider";

export function HeroSection() {
  const { t } = useTranslation();
  const highlights = [
    {
      label: t("home.hero.highlight1Label"),
      value: t("home.hero.highlight1Value"),
    },
    {
      label: t("home.hero.highlight2Label"),
      value: t("home.hero.highlight2Value"),
    },
    {
      label: t("home.hero.highlight3Label"),
      value: t("home.hero.highlight3Value"),
    },
  ];
  return (
    <section
      aria-label="Featured seasonal campaign"
      className="relative overflow-hidden border-b border-border bg-background"
    >
      <Container className="py-7 sm:py-12 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left Editorial Column */}
          <div className="flex flex-col items-start lg:col-span-6">
            <SlideUp delay={0.04}>
              <span className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
                <span aria-hidden="true" className="h-px w-6 bg-brand-gold/80" />
                {t("home.hero.eyebrow")}
              </span>
            </SlideUp>

            <SlideUp delay={0.12}>
              <h1 className="mt-4 font-display text-[2.125rem] font-medium leading-[1.1] tracking-tight text-heading sm:mt-5 sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
                {t("home.hero.headline")}
              </h1>
            </SlideUp>

            <SlideUp delay={0.2}>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted sm:mt-6 sm:text-[17px]">
                {t("home.hero.description")}
              </p>
            </SlideUp>

            <SlideUp delay={0.28} className="w-full sm:w-auto">
              <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href={HERO_CONTENT.primaryCta.href}
                  className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
                >
                  <span>{t("home.hero.primaryCta")}</span>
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

                <Link
                  href={HERO_CONTENT.secondaryCta.href}
                  className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-sm)] border border-brand-black/25 bg-transparent px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:border-brand-black hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
                >
                  {t("home.hero.secondaryCta")}
                </Link>
              </div>
            </SlideUp>

            {/* Editorial Metadata Strip */}
            <SlideUp delay={0.36} className="w-full">
              <div className="mt-7 grid grid-cols-3 gap-3 border-t border-border pt-5 sm:mt-10 sm:gap-6 sm:pt-7 lg:mt-14">
                {highlights.map((item) => (
                  <div key={item.label} className="min-w-0">
                    <p className="text-[10px] font-medium tracking-[0.1em] uppercase text-subtle sm:text-[11px] sm:tracking-[0.12em]">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs font-medium leading-snug text-heading sm:text-sm">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </SlideUp>
          </div>

          {/* Right Campaign Visual */}
          <div className="lg:col-span-6">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={imageRevealVariants}
              transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
              className="relative overflow-hidden rounded-[var(--radius-lg)] bg-surface-warm shadow-editorial-md"
            >
              <div className="relative aspect-[4/4.3] w-full sm:aspect-[4/4.5] lg:aspect-[4/5]">
                <Image
                  src={HERO_CONTENT.image.src}
                  alt={HERO_CONTENT.image.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>

              <div className="absolute inset-x-4 bottom-4 rounded-[var(--radius-sm)] border border-white/40 bg-surface/90 px-4 py-3 backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:flex sm:items-center sm:justify-between">
                <p className="text-xs font-medium tracking-[0.06em] text-heading">
                  {t("home.hero.caption")}
                </p>
                <span className="mt-1 inline-block text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-gold sm:mt-0">
                  {t("home.hero.atelier")}
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
}
