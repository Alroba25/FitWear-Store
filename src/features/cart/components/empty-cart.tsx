"use client";

import Link from "next/link";
import { CATALOG_PRODUCTS } from "@/constants/catalog";
import { ProductCard } from "@/features/home";
import { useTranslation } from "@/providers/settings-provider";

const RECOMMENDED_PRODUCTS = CATALOG_PRODUCTS.filter((p) => p.inStock).slice(
  0,
  4,
);

export function EmptyCart() {
  const { t } = useTranslation();
  return (
    <div className="space-y-14">
      <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-14 text-center sm:py-20">
        <span
          aria-hidden="true"
          className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-brand-gold/40 bg-accent-soft text-brand-black"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-7 w-7"
          >
            <path
              d="M5 8.25H19L18 18.75C17.92 19.6 17.2 20.25 16.35 20.25H7.65C6.8 20.25 6.08 19.6 6 18.75L5 8.25Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M8.75 8.25V7C8.75 5.2 10.2 3.75 12 3.75C13.8 3.75 15.25 5.2 15.25 7V8.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>

        <p className="mt-6 text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
          {t("cart.title")}
        </p>
        <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
          {t("cart.emptyTitle")}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          {t("cart.emptyDescription")}
        </p>

        <Link
          href="/shop"
          className="mt-7 inline-flex h-12 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {t("cart.continueShopping")}
        </Link>
      </div>

      {/* Curated Recommendations */}
      <section aria-label={t("home.bestSellers.title")}>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
              {t("home.bestSellers.eyebrow")}
            </p>
            <h3 className="mt-1 font-display text-2xl font-medium text-heading">
              {t("home.bestSellers.title")}
            </h3>
          </div>
          <Link
            href="/shop"
            className="text-xs font-medium tracking-[0.1em] uppercase text-brand-black underline-offset-4 hover:text-brand-gold hover:underline"
          >
            {t("home.newArrivals.viewAll")}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {RECOMMENDED_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
