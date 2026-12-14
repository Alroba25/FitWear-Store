"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { useSettings } from "@/providers/settings-provider";

export type AuthBrandVisualVariant = "login" | "register";

export interface AuthBrandVisualProps {
  variant: AuthBrandVisualVariant;
  editorialEyebrow: string;
  editorialQuote: string;
  editorialSubtext: string;
}

const HIGHLIGHTS: Record<AuthBrandVisualVariant, string[]> = {
  login: ["Curated Silhouettes", "Egypt Delivery", "Verified Quality"],
  register: ["Faster Checkout", "Order Tracking", "Saved Wishlist"],
};

/**
 * Vertically oriented FitWear brand packaging & shopping bag editorial visual
 * for `/login` and `/register`.
 * - Uses the exact existing FitWear transparent logo asset without distortion.
 * - Adapts gracefully to a compact banner on mobile so the form stays accessible.
 */
export function AuthBrandVisual({
  variant,
  editorialEyebrow,
  editorialQuote,
  editorialSubtext,
}: AuthBrandVisualProps) {
  const prefersReducedMotion = useReducedMotion();
  const { customLogoDataUrl } = useSettings();
  const isRegister = variant === "register";
  const highlights = HIGHLIGHTS[variant];
  const logoSrc = customLogoDataUrl || "/images/fitwear-logo-dark.png";

  return (
    <div className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-gradient-to-b from-brand-off-white via-brand-warm-beige-light to-brand-warm-beige/85 p-6 sm:p-8 lg:col-span-5 lg:min-h-[42rem] lg:border-r lg:border-b-0 lg:p-10">
      {/* Subtle architectural geometric hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 hidden rounded-[var(--radius-md)] border border-brand-gold/25 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-brand-white/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 h-60 w-60 rounded-full bg-brand-gold/12 blur-3xl"
      />

      {/* Top Row: Eyebrow & Store Mark */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <Link
          href="/"
          aria-label="FitWear – Fashion Store Home"
          className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-brand-charcoal transition-editorial hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-[var(--radius-sm)]"
        >
          <span aria-hidden="true" className="h-px w-5 bg-brand-gold" />
          <span>{editorialEyebrow}</span>
        </Link>

        <span className="hidden rounded-full border border-brand-gold/40 bg-brand-white/75 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-brand-charcoal sm:inline-flex">
          {isRegister ? "New Member" : "2026 Edit"}
        </span>
      </div>

      {/* Mobile Compact Brand Composition (< lg) */}
      <div className="relative z-10 mt-5 flex items-center gap-4 lg:hidden">
        <div className="relative flex h-20 w-18 shrink-0 flex-col items-center justify-center rounded-[var(--radius-sm)] border border-brand-warm-beige-dark bg-brand-white shadow-editorial-sm">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-2.5 border-b border-brand-warm-beige bg-brand-warm-beige/40"
          />
          <Image
            src={logoSrc}
            alt="FitWear – Fashion Store"
            width={96}
            height={64}
            priority
            className="mt-1 h-auto w-13 object-contain select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-gold/75"
          />
        </div>

        <div className="min-w-0">
          <p className="font-display text-lg font-medium leading-snug text-heading sm:text-xl">
            {editorialQuote}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
            {editorialSubtext}
          </p>
        </div>
      </div>

      {/* Desktop Vertical Editorial Packaging Composition (>= lg) */}
      <div className="relative z-10 my-8 hidden flex-1 flex-col items-center justify-center lg:flex">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.55, ease: EDITORIAL_EASE }
          }
          className="relative flex w-full max-w-[270px] flex-col items-center"
        >
          {/* Architectural Arch / Editorial Frame Backdrop */}
          <div
            aria-hidden="true"
            className={
              isRegister
                ? "absolute -inset-x-5 -top-6 bottom-6 rounded-[var(--radius-lg)] border border-brand-charcoal/10 bg-brand-white/45"
                : "absolute -inset-x-4 -top-7 bottom-5 rounded-t-[140px] rounded-b-[var(--radius-md)] border border-brand-gold/30 bg-brand-white/40"
            }
          />

          {/* Secondary Layered Packaging Card (Register Variant) */}
          {isRegister ? (
            <div
              aria-hidden="true"
              className="absolute -right-4 top-10 h-56 w-48 rotate-3 rounded-[var(--radius-sm)] border border-brand-warm-beige-dark/80 bg-brand-warm-beige/65 shadow-editorial-sm"
            />
          ) : null}

          {/* Braided Shopping Bag Handles */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 44"
            fill="none"
            className="relative z-10 -mb-4 h-11 w-32"
          >
            <path
              d="M32 42V24C32 12.5 44 5 60 5C76 5 88 12.5 88 24V42"
              stroke="#B89B5E"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              d="M24 42V25C24 11.5 39.5 2.5 60 2.5C80.5 2.5 96 11.5 96 25V42"
              stroke="#111111"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          {/* Main Structured Boutique Shopping Bag */}
          <div className="relative z-10 flex h-[288px] w-[224px] flex-col items-center justify-between overflow-hidden rounded-[var(--radius-sm)] border border-brand-warm-beige-dark bg-gradient-to-b from-brand-white via-brand-off-white to-brand-warm-beige-light px-6 py-7 shadow-editorial-lg">
            {/* Top folded paper cuff */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-6 border-b border-brand-warm-beige bg-brand-warm-beige/45"
            />

            {/* Gold eyelet rivets */}
            <div
              aria-hidden="true"
              className="relative z-10 flex w-full items-center justify-center gap-16 pt-0.5"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-brand-gold ring-2 ring-brand-black/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-brand-gold ring-2 ring-brand-black/20" />
            </div>

            {/* Side structural gusset creases */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 left-2.5 w-px bg-brand-warm-beige/85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 right-2.5 w-px bg-brand-warm-beige/85"
            />

            {/* Centerpiece: Actual FitWear Transparent Logo */}
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 1.03 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.5, delay: 0.12, ease: EDITORIAL_EASE }
              }
              className="relative z-10 my-auto flex flex-col items-center"
            >
              <Image
                src={logoSrc}
                alt="FitWear – Fashion Store"
                width={180}
                height={120}
                priority
                className="h-auto w-36 object-contain select-none"
              />
              <div
                aria-hidden="true"
                className="mt-3 h-px w-10 bg-brand-gold/75"
              />
              <span className="mt-2.5 text-[10px] font-medium tracking-[0.24em] uppercase text-brand-charcoal/75">
                {isRegister ? "Atelier Membership" : "Fashion Store"}
              </span>
            </motion.div>

            {/* Bottom packaging stamp */}
            <p className="relative z-10 text-[9px] font-semibold tracking-[0.22em] uppercase text-muted">
              Men · Women · Kids
            </p>

            {/* Gold bottom trim */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1.5 bg-brand-gold/70"
            />
          </div>

          {/* Hanging Editorial Ribbon Tag */}
          <div
            aria-hidden="true"
            className={
              isRegister
                ? "absolute -left-2 top-16 z-20 -rotate-6 rounded-[var(--radius-sm)] border border-brand-black/15 bg-brand-black px-2.5 py-2 text-brand-off-white shadow-editorial-md"
                : "absolute -right-2 top-16 z-20 rotate-6 rounded-[var(--radius-sm)] border border-brand-gold/45 bg-brand-off-white px-2.5 py-2 text-brand-black shadow-editorial-md"
            }
          >
            <span className="block text-[8px] font-semibold tracking-[0.2em] uppercase text-brand-gold">
              FitWear
            </span>
            <span className="mt-0.5 block text-[9px] font-medium tracking-[0.12em] uppercase">
              {isRegister ? "Welcome" : "Cairo Edit"}
            </span>
          </div>

          {/* Soft Studio Contact Shadow */}
          <div
            aria-hidden="true"
            className="mt-4 h-3 w-44 rounded-full bg-brand-black/15 blur-[6px]"
          />
        </motion.div>
      </div>

      {/* Bottom Editorial Copy & Hallmarks (Desktop) */}
      <div className="relative z-10 hidden lg:block">
        <p className="font-display text-[1.6rem] font-medium leading-snug text-heading">
          {editorialQuote}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {editorialSubtext}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-brand-charcoal/10 pt-4 text-[10px] font-semibold tracking-[0.14em] uppercase text-brand-charcoal/80">
          {highlights.map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-3">
              {idx > 0 ? (
                <span aria-hidden="true" className="text-brand-gold">
                  ·
                </span>
              ) : null}
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
