"use client";

import { AnimatePresence, motion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";

export interface AuthFormMessageProps {
  variant: "success" | "error" | "info";
  title?: string;
  message: string | null;
}

const variantClasses = {
  success: "border-success/30 bg-success-bg text-success",
  error: "border-danger/30 bg-danger-bg text-danger",
  info: "border-brand-gold/40 bg-accent-soft text-heading",
} as const;

export function AuthFormMessage({
  variant,
  title,
  message,
}: AuthFormMessageProps) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          role={variant === "error" ? "alert" : "status"}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          className={cn(
            "rounded-[var(--radius-md)] border px-4 py-3 text-xs leading-relaxed",
            variantClasses[variant],
          )}
        >
          {title ? (
            <p className="font-semibold text-heading">{title}</p>
          ) : null}
          <p className={cn(title && "mt-1")}>{message}</p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
