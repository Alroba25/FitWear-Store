import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  helperText?: string;
  error?: string;
  size?: InputSize;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  containerClassName?: string;
}

const sizeClasses: Record<InputSize, string> = {
  sm: "h-9 text-xs px-3",
  md: "h-11 text-sm px-3.5",
  lg: "h-12 text-base px-4",
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    helperText,
    error,
    size = "md",
    leftAdornment,
    rightAdornment,
    required,
    disabled,
    className,
    containerClassName,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal"
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-brand-gold">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className="relative flex items-center">
        {leftAdornment ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 flex items-center text-muted"
          >
            {leftAdornment}
          </span>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full rounded-[var(--radius-sm)] border bg-surface text-brand-black placeholder:text-subtle shadow-editorial-xs transition-editorial",
            "focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/25",
            "disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted disabled:opacity-75 disabled:shadow-none",
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-border-strong hover:border-brand-charcoal/45",
            sizeClasses[size],
            Boolean(leftAdornment) && "pl-10",
            Boolean(rightAdornment) && "pr-10",
            className,
          )}
          {...props}
        />

        {rightAdornment ? (
          <span className="absolute right-3.5 flex items-center text-muted">
            {rightAdornment}
          </span>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});
