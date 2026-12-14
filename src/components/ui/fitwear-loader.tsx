"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import { useSettings } from "@/providers/settings-provider";

export type FitWearLoaderSize = "sm" | "md" | "lg";

export interface FitWearLoaderProps {
  size?: FitWearLoaderSize;
  label?: string;
  sublabel?: string;
  className?: string;
}

const sizeConfig: Record<
  FitWearLoaderSize,
  {
    bagWidth: string;
    bagHeight: string;
    logoWidth: number;
    logoHeight: number;
    logoClass: string;
    labelClass: string;
  }
> = {
  sm: {
    bagWidth: "w-16",
    bagHeight: "h-20",
    logoWidth: 72,
    logoHeight: 48,
    logoClass: "w-10",
    labelClass: "text-xs",
  },
  md: {
    bagWidth: "w-24",
    bagHeight: "h-28",
    logoWidth: 108,
    logoHeight: 72,
    logoClass: "w-16",
    labelClass: "text-xs tracking-[0.14em]",
  },
  lg: {
    bagWidth: "w-32",
    bagHeight: "h-36",
    logoWidth: 144,
    logoHeight: 96,
    logoClass: "w-22",
    labelClass: "text-xs tracking-[0.18em]",
  },
};

/**
 * Branded FitWear loading scene:
 * A structured fashion shopping bag enters smoothly, its handles settle,
 * and the actual FitWear logo glides down and settles onto the bag front.
 * Fully respects `prefers-reduced-motion`.
 */
export function FitWearLoader({
  size = "md",
  label = "Loading FitWear",
  sublabel,
  className,
}: FitWearLoaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const { customLogoDataUrl, resolvedTheme } = useSettings();
  const cfg = sizeConfig[size];
  const defaultLogoSrc =
    resolvedTheme === "dark"
      ? "/images/fitwear-logo.png"
      : "/images/fitwear-logo-dark.png";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "inline-flex flex-col items-center justify-center text-center",
        className,
      )}
    >
      <div className="relative flex flex-col items-center">
        {/* Shopping Bag + Logo Stage */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : {
                  opacity: [0, 1, 1, 1],
                  y: [12, 0, -2, 0],
                  scale: [0.96, 1, 1.01, 1],
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : {
                  duration: 2.6,
                  times: [0, 0.24, 0.72, 1],
                  ease: EDITORIAL_EASE,
                  repeat: Infinity,
                  repeatDelay: 0.55,
                }
          }
          className={cn("relative flex flex-col items-center", cfg.bagWidth)}
        >
          {/* Braided Bag Handles */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 80 28"
            fill="none"
            className="-mb-2.5 h-6 w-3/5 shrink-0"
            initial={prefersReducedMotion ? false : { scaleY: 0.75, opacity: 0 }}
            animate={
              prefersReducedMotion
                ? { scaleY: 1, opacity: 1 }
                : {
                    scaleY: [0.75, 1.04, 1, 1],
                    opacity: [0, 1, 1, 1],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : {
                    duration: 2.6,
                    times: [0, 0.28, 0.55, 1],
                    ease: EDITORIAL_EASE,
                    repeat: Infinity,
                    repeatDelay: 0.55,
                  }
            }
            style={{ transformOrigin: "bottom center" }}
          >
            {/* Back handle */}
            <path
              d="M22 26V15C22 7.8 29.5 3.5 40 3.5C50.5 3.5 58 7.8 58 15V26"
              stroke="#B89B5E"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Front handle */}
            <path
              d="M17 26V16C17 7.5 26.5 2 40 2C53.5 2 63 7.5 63 16V26"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </motion.svg>

          {/* Structured Boutique Shopping Bag Body */}
          <div
            className={cn(
              "relative flex w-full flex-col items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-brand-warm-beige-dark bg-gradient-to-b from-brand-white via-brand-off-white to-brand-warm-beige-light shadow-editorial-md",
              cfg.bagHeight,
            )}
          >
            {/* Top folded cuff */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-3.5 border-b border-brand-warm-beige bg-brand-warm-beige/45"
            />

            {/* Gold eyelet rivets */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-2.5 flex justify-center gap-7"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold ring-1 ring-brand-black/20" />
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold ring-1 ring-brand-black/20" />
            </div>

            {/* Side gusset shadow lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-3 left-1.5 w-px bg-brand-warm-beige/80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-3 right-1.5 w-px bg-brand-warm-beige/80"
            />

            {/* FitWear Logo settling onto the bag front */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: -16, scale: 1.08 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : {
                      opacity: [0, 0, 1, 1, 1],
                      y: [-16, -16, 1, 0, 0],
                      scale: [1.08, 1.08, 0.98, 1, 1],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : {
                      duration: 2.6,
                      times: [0, 0.22, 0.56, 0.68, 1],
                      ease: EDITORIAL_EASE,
                      repeat: Infinity,
                      repeatDelay: 0.55,
                    }
              }
              className="relative z-10 mt-2 flex items-center justify-center px-2"
            >
              {customLogoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={customLogoDataUrl}
                  alt="FitWear"
                  className={cn(
                    "h-auto max-h-14 object-contain select-none",
                    cfg.logoClass,
                  )}
                />
              ) : (
                <Image
                  src={defaultLogoSrc}
                  alt="FitWear"
                  width={cfg.logoWidth}
                  height={cfg.logoHeight}
                  priority
                  className={cn(
                    "h-auto object-contain select-none",
                    cfg.logoClass,
                  )}
                />
              )}
            </motion.div>

            {/* Subtle finishing gold sheen */}
            {!prefersReducedMotion ? (
              <motion.span
                aria-hidden="true"
                initial={{ x: "-130%", opacity: 0 }}
                animate={{
                  x: ["-130%", "-130%", "140%"],
                  opacity: [0, 0.45, 0],
                }}
                transition={{
                  duration: 2.6,
                  times: [0, 0.6, 0.92],
                  ease: EDITORIAL_EASE,
                  repeat: Infinity,
                  repeatDelay: 0.55,
                }}
                className="pointer-events-none absolute inset-y-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-brand-gold/30 to-transparent"
              />
            ) : null}

            {/* Subtle gold bottom trim */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-brand-gold/65"
            />
          </div>
        </motion.div>

        {/* Ground contact shadow */}
        <motion.div
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { scaleX: 0.7, opacity: 0.15 }}
          animate={
            prefersReducedMotion
              ? { scaleX: 1, opacity: 0.35 }
              : {
                  scaleX: [0.7, 1, 0.94, 1],
                  opacity: [0.15, 0.35, 0.28, 0.35],
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : {
                  duration: 2.6,
                  times: [0, 0.24, 0.72, 1],
                  ease: EDITORIAL_EASE,
                  repeat: Infinity,
                  repeatDelay: 0.55,
                }
          }
          className="mt-2.5 h-2 w-16 rounded-full bg-brand-black/20 blur-[3px]"
        />
      </div>

      {label ? (
        <p
          className={cn(
            "mt-4 font-medium uppercase text-heading",
            cfg.labelClass,
          )}
        >
          {label}
        </p>
      ) : null}

      {sublabel ? (
        <p className="mt-1 max-w-xs text-xs text-muted">{sublabel}</p>
      ) : null}
    </div>
  );
}

export interface FullPageLoaderProps {
  label?: string;
  sublabel?: string;
  className?: string;
}

/**
 * Full-viewport branded FitWear loading screen for route transitions and
 * session verification.
 */
export function FullPageLoader({
  label = "Preparing FitWear",
  sublabel = "Curating your wardrobe experience...",
  className,
}: FullPageLoaderProps) {
  return (
    <div
      className={cn(
        "flex min-h-[70vh] w-full flex-1 flex-col items-center justify-center bg-background px-4 py-16",
        className,
      )}
    >
      <FitWearLoader size="lg" label={label} sublabel={sublabel} />
    </div>
  );
}

export interface SectionLoaderProps {
  label?: string;
  sublabel?: string;
  minHeightClass?: string;
  className?: string;
}

/**
 * Reusable section-level branded loader for major content blocks.
 */
export function SectionLoader({
  label = "Loading",
  sublabel,
  minHeightClass = "min-h-[260px]",
  className,
}: SectionLoaderProps) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-center rounded-[var(--radius-lg)] border border-border/70 bg-surface/70 px-6 py-12",
        minHeightClass,
        className,
      )}
    >
      <FitWearLoader size="md" label={label} sublabel={sublabel} />
    </div>
  );
}
