"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import { useTranslation } from "@/providers/settings-provider";

export interface ErrorStateProps {
  eyebrow: string;
  title: string;
  description: string;
  code?: string;
  onRetry?: () => void | Promise<void>;
  retryLabel?: string;
  showHomeAction?: boolean;
  showShopAction?: boolean;
  showBackAction?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Reusable FitWear-branded error view for 404, general runtime errors,
 * and service unavailability. Never exposes stack traces or technical dumps.
 */
export function ErrorState({
  eyebrow,
  title,
  description,
  code,
  onRetry,
  retryLabel = "Try Again",
  showHomeAction = true,
  showShopAction = false,
  showBackAction = false,
  compact = false,
  className,
}: ErrorStateProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { t } = useTranslation();
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (!onRetry || isRetrying) return;
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "flex w-full items-center justify-center bg-background",
        compact ? "py-10" : "min-h-[68vh] flex-1 py-16 sm:py-24",
        className,
      )}
    >
      <Container size="narrow">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.36, ease: EDITORIAL_EASE }
          }
          className="mx-auto max-w-xl rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-10 text-center shadow-editorial-sm sm:px-10 sm:py-12"
        >
          <div className="flex justify-center">
            <BrandLogo surface="light" size="md" href="/" />
          </div>

          <div
            aria-hidden="true"
            className="mx-auto mt-6 h-px w-12 bg-brand-gold/70"
          />

          <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-gold">
            {code ? `${code} · ${eyebrow}` : eyebrow}
          </p>

          <h1 className="mt-2.5 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl lg:text-4xl">
            {title}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
            {description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {onRetry ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                isLoading={isRetrying}
                loadingText="Retrying..."
                onClick={() => void handleRetry()}
              >
                {retryLabel}
              </Button>
            ) : null}

            {showHomeAction ? (
              <Link
                href="/"
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] px-6 text-xs font-medium tracking-[0.12em] uppercase transition-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                  onRetry
                    ? "border border-border-strong bg-surface text-brand-black hover:border-brand-black"
                    : "bg-brand-black text-brand-white shadow-editorial-xs hover:bg-brand-charcoal",
                )}
              >
                {t("common.backHome")}
              </Link>
            ) : null}

            {showShopAction ? (
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:border-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                {t("common.exploreShop")}
              </Link>
            ) : null}

            {showBackAction ? (
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => router.back()}
              >
                {t("common.goBack")}
              </Button>
            ) : null}
          </div>
        </motion.div>
      </Container>
    </div>
  );
}

export interface ServiceUnavailableStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void | Promise<void>;
  retryLabel?: string;
  showHomeAction?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Branded state for temporary Backend/API unavailability with a built-in Retry action.
 */
export function ServiceUnavailableState({
  title = "Service Temporarily Unavailable",
  description = "We couldn't reach the FitWear store service right now. Please check your connection and try again in a moment.",
  onRetry,
  retryLabel = "Retry Connection",
  showHomeAction = true,
  compact = false,
  className,
}: ServiceUnavailableStateProps) {
  return (
    <ErrorState
      code="503"
      eyebrow="Service Unavailable"
      title={title}
      description={description}
      onRetry={onRetry}
      retryLabel={retryLabel}
      showHomeAction={showHomeAction}
      compact={compact}
      className={className}
    />
  );
}
