import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "default"
  | "dark"
  | "outline"
  | "gold"
  | "success"
  | "danger"
  | "warning";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-brand-warm-beige text-brand-black border border-transparent",
  dark: "bg-brand-black text-brand-white border border-brand-black",
  outline: "bg-surface text-brand-charcoal border border-border-strong",
  gold: "bg-accent-soft text-brand-charcoal border border-brand-gold/50",
  success: "bg-success-bg text-success border border-success/20",
  danger: "bg-danger-bg text-danger border border-danger/20",
  warning: "bg-warning-bg text-warning border border-warning/25",
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: "px-2.5 py-0.5 text-[11px] tracking-[0.06em]",
  md: "px-3 py-1 text-xs tracking-[0.06em]",
};

export function Badge({
  variant = "default",
  size = "sm",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium uppercase leading-none whitespace-nowrap",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "gold" ? "bg-brand-gold" : "bg-current",
          )}
        />
      ) : null}
      {children}
    </span>
  );
}
