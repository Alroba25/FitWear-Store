import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
  error?: string;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      id,
      label,
      description,
      error,
      disabled,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;
    const descriptionId = `${checkboxId}-desc`;
    const errorId = `${checkboxId}-error`;

    const describedBy = [
      description ? descriptionId : null,
      error ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={cn("flex flex-col gap-1", containerClassName)}>
        <label
          htmlFor={checkboxId}
          className={cn(
            "inline-flex items-start gap-3 select-none",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          )}
        >
          <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
            <input
              ref={ref}
              id={checkboxId}
              type="checkbox"
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy || undefined}
              className={cn("peer sr-only", className)}
              {...props}
            />
            <span
              aria-hidden="true"
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-[var(--radius-sm)] border bg-surface transition-editorial",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-brand-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                "peer-checked:border-brand-black peer-checked:bg-brand-black",
                error
                  ? "border-danger"
                  : "border-border-strong hover:border-brand-charcoal",
              )}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="pointer-events-none absolute h-3.5 w-3.5 text-brand-white opacity-0 transition-opacity duration-150 peer-checked:opacity-100"
            >
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.75"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          {label || description ? (
            <span className="flex flex-col">
              {label ? (
                <span className="text-sm font-medium text-brand-black leading-snug">
                  {label}
                </span>
              ) : null}
              {description ? (
                <span id={descriptionId} className="text-xs text-muted mt-0.5">
                  {description}
                </span>
              ) : null}
            </span>
          ) : null}
        </label>

        {error ? (
          <p id={errorId} role="alert" className="pl-8 text-xs text-danger">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
