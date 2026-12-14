"use client";

import { AnimatePresence, motion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { ToastItem, ToastVariant } from "@/lib/toast-utils";

interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  onPauseTimer: (id: string) => void;
  onResumeTimer: (id: string) => void;
}

const variantAccentClasses: Record<ToastVariant, string> = {
  success: "bg-success",
  error: "bg-danger",
  warning: "bg-brand-gold",
  info: "bg-brand-charcoal",
};

const variantIconClasses: Record<ToastVariant, string> = {
  success: "bg-success-bg text-success",
  error: "bg-danger-bg text-danger",
  warning: "bg-warning-bg text-warning",
  info: "bg-info-bg text-info",
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  switch (variant) {
    case "success":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="h-4 w-4"
        >
          <path
            d="M3.25 8.5L6.5 11.75L12.75 4.75"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "error":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="h-4 w-4"
        >
          <circle
            cx="8"
            cy="8"
            r="6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M8 5.25V8.5M8 10.75H8.01"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "warning":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="h-4 w-4"
        >
          <path
            d="M8 2.5L14 13H2L8 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8 6.25V9.25M8 11.25H8.01"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "info":
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="h-4 w-4"
        >
          <circle
            cx="8"
            cy="8"
            r="6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M8 7.25V11M8 5.25H8.01"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function ToastViewport({
  toasts,
  onDismiss,
  onPauseTimer,
  onResumeTimer,
}: ToastViewportProps) {
  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-4 top-4 z-[70] flex flex-col gap-2.5 sm:inset-x-auto sm:top-auto sm:bottom-5 sm:end-5 sm:w-full sm:max-w-[380px]"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            role={toast.variant === "error" ? "alert" : "status"}
            aria-live={toast.variant === "error" ? "assertive" : "polite"}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            onMouseEnter={() => onPauseTimer(toast.id)}
            onMouseLeave={() => onResumeTimer(toast.id)}
            onFocus={() => onPauseTimer(toast.id)}
            onBlur={() => onResumeTimer(toast.id)}
            className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-[var(--radius-md)] border border-border-strong/90 bg-surface/98 p-3.5 pr-3 shadow-editorial-lg backdrop-blur-md"
          >
            {/* Brand/semantic accent edge */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 start-0 w-1",
                variantAccentClasses[toast.variant],
              )}
            />

            <span
              className={cn(
                "ms-1 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                variantIconClasses[toast.variant],
              )}
            >
              <ToastIcon variant={toast.variant} />
            </span>

            <div className="min-w-0 flex-1 py-0.5">
              {toast.title ? (
                <p className="text-xs font-semibold tracking-[0.04em] text-heading">
                  {toast.title}
                </p>
              ) : null}
              <p
                className={cn(
                  "text-xs leading-relaxed text-brand-charcoal",
                  toast.title && "mt-0.5",
                )}
              >
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition-editorial hover:bg-surface-subtle hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <path
                  d="M4.25 4.25L11.75 11.75M11.75 4.25L4.25 11.75"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
