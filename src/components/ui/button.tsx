import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "@/components/ui/spinner";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "accent"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-black text-brand-white border border-brand-black shadow-editorial-xs hover:bg-brand-charcoal hover:shadow-editorial-sm active:scale-[0.985]",
  secondary:
    "bg-brand-warm-beige text-brand-black border border-brand-warm-beige hover:bg-brand-warm-beige-dark active:scale-[0.985]",
  outline:
    "bg-transparent text-brand-black border border-brand-black/75 hover:bg-brand-black hover:border-brand-black hover:text-brand-white active:scale-[0.985]",
  ghost:
    "bg-transparent text-brand-charcoal border border-transparent hover:bg-surface-subtle hover:text-brand-black active:scale-[0.99]",
  accent:
    "bg-brand-gold text-brand-white border border-brand-gold shadow-editorial-xs hover:bg-brand-gold-hover hover:shadow-editorial-sm active:scale-[0.985]",
  danger:
    "bg-danger text-brand-white border border-danger shadow-editorial-xs hover:opacity-92 active:scale-[0.985]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs tracking-[0.06em] uppercase gap-1.5 rounded-[var(--radius-sm)]",
  md: "h-11 px-6 text-sm tracking-[0.04em] gap-2 rounded-[var(--radius-sm)]",
  lg: "h-13 px-8 text-sm tracking-[0.08em] uppercase gap-2.5 rounded-[var(--radius-sm)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      type = "button",
      isLoading = false,
      loadingText,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          "inline-flex items-center justify-center font-medium select-none cursor-pointer transition-editorial",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Spinner size="sm" tone="current" label={loadingText ?? "Loading"} />
            {loadingText ? <span>{loadingText}</span> : children}
          </>
        ) : (
          <>
            {leftIcon ? <span aria-hidden="true">{leftIcon}</span> : null}
            {children}
            {rightIcon ? <span aria-hidden="true">{rightIcon}</span> : null}
          </>
        )}
      </button>
    );
  },
);
