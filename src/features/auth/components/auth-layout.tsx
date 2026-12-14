"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/layout";
import { Container } from "@/components/ui";
import {
  AuthBrandVisual,
  type AuthBrandVisualVariant,
} from "@/features/auth/components/auth-brand-visual";
import { EDITORIAL_EASE } from "@/lib/animations";

export interface AuthLayoutProps {
  /**
   * When provided, renders the custom vertical FitWear brand packaging visual
   * instead of a stock editorial photograph (used on `/login` and `/register`).
   */
  visualVariant?: AuthBrandVisualVariant;
  imageSrc?: string;
  imageAlt?: string;
  editorialEyebrow: string;
  editorialQuote: string;
  editorialSubtext: string;
  children: ReactNode;
}

export function AuthLayout({
  visualVariant,
  imageSrc,
  imageAlt,
  editorialEyebrow,
  editorialQuote,
  editorialSubtext,
  children,
}: AuthLayoutProps) {
  return (
    <main className="flex-1 bg-background py-6 sm:py-10 lg:py-14">
      <Container>
        <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-editorial-md lg:grid-cols-12">
          {/* Left Side: Custom FitWear Brand Visual or Editorial Photo */}
          {visualVariant ? (
            <AuthBrandVisual
              variant={visualVariant}
              editorialEyebrow={editorialEyebrow}
              editorialQuote={editorialQuote}
              editorialSubtext={editorialSubtext}
            />
          ) : (
            <div className="relative min-h-[13.5rem] overflow-hidden bg-brand-black sm:min-h-[16rem] lg:col-span-5 lg:min-h-[40rem]">
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt={imageAlt ?? "FitWear editorial"}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />
              ) : null}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brand-black/85 via-brand-black/45 to-brand-black/25"
              />

              <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 lg:p-10">
                <div>
                  <BrandLogo surface="dark" size="md" href="/" />
                </div>

                <div className="mt-8 lg:mt-0">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-gold">
                    <span
                      aria-hidden="true"
                      className="h-px w-5 bg-brand-gold/80"
                    />
                    {editorialEyebrow}
                  </p>
                  <p className="mt-2.5 font-display text-xl font-medium leading-snug text-brand-white sm:text-2xl lg:text-[1.75rem]">
                    {editorialQuote}
                  </p>
                  <p className="mt-2 hidden text-xs leading-relaxed text-brand-off-white/80 sm:block lg:text-sm">
                    {editorialSubtext}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Right Side: Clean Authentication Form Panel */}
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:px-14 lg:py-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
              className="mx-auto w-full max-w-md"
            >
              {children}
            </motion.div>
          </div>
        </div>
      </Container>
    </main>
  );
}
