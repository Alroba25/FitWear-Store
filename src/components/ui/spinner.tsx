import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type SpinnerSize = "sm" | "md" | "lg";
export type SpinnerTone = "dark" | "light" | "gold" | "current";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  tone?: SpinnerTone;
  label?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-[1.5px]",
  md: "h-6 w-6 border-2",
  lg: "h-9 w-9 border-2",
};

const toneClasses: Record<SpinnerTone, string> = {
  dark: "border-brand-warm-beige border-t-brand-black",
  light: "border-white/30 border-t-white",
  gold: "border-brand-warm-beige border-t-brand-gold",
  current: "border-current/25 border-t-current",
};

export function Spinner({
  size = "md",
  tone = "dark",
  label = "Loading",
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center justify-center", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block animate-spin rounded-full",
          sizeClasses[size],
          toneClasses[tone],
        )}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
