"use client";

import { motion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";
import type { CheckoutStep } from "@/types/checkout";

const STEPS: { id: CheckoutStep; labelKey: TranslationKey }[] = [
  { id: 1, labelKey: "checkout.step1" },
  { id: 2, labelKey: "checkout.step2" },
  { id: 3, labelKey: "checkout.step3" },
];

export interface CheckoutStepperProps {
  currentStep: CheckoutStep;
  onStepSelect: (step: CheckoutStep) => void;
}

export function CheckoutStepper({
  currentStep,
  onStepSelect,
}: CheckoutStepperProps) {
  const { t } = useTranslation();
  const progressPercent = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <nav aria-label="Checkout progress" className="relative">
      {/* Progress Track */}
      <div
        aria-hidden="true"
        className="absolute left-5 right-5 top-4 h-[2px] bg-brand-warm-beige sm:left-8 sm:right-8"
      >
        <motion.div
          className="h-full bg-brand-gold"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
        />
      </div>

      <ol className="relative flex items-start justify-between gap-2">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const canNavigateBack = isCompleted;

          return (
            <li
              key={step.id}
              className="flex flex-col items-center text-center"
            >
              <button
                type="button"
                disabled={!canNavigateBack}
                onClick={() => canNavigateBack && onStepSelect(step.id)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-editorial",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isCompleted
                    ? "cursor-pointer border-brand-gold bg-brand-gold text-brand-white hover:bg-brand-gold-hover"
                    : isCurrent
                      ? "cursor-default border-brand-black bg-brand-black text-brand-white"
                      : "cursor-default border-border-strong bg-surface text-muted",
                )}
              >
                {isCompleted ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 4.75"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  step.id
                )}
              </button>

              <span
                className={cn(
                  "mt-2 text-[11px] font-medium tracking-[0.06em] uppercase sm:text-xs",
                  isCurrent
                    ? "text-heading"
                    : isCompleted
                      ? "text-brand-charcoal"
                      : "text-subtle",
                )}
              >
                <span>{t(step.labelKey)}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
