import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type SelectSize = "sm" | "md" | "lg";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  label?: string;
  helperText?: string;
  error?: string;
  placeholder?: string;
  options?: SelectOption[];
  size?: SelectSize;
  containerClassName?: string;
}

const sizeClasses: Record<SelectSize, string> = {
  sm: "h-9 text-xs pl-3 pr-9",
  md: "h-11 text-sm pl-3.5 pr-10",
  lg: "h-12 text-base pl-4 pr-11",
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      id,
      label,
      helperText,
      error,
      placeholder,
      options,
      size = "md",
      required,
      disabled,
      className,
      containerClassName,
      children,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const helperId = `${selectId}-helper`;
    const errorId = `${selectId}-error`;
    const describedBy = error ? errorId : helperText ? helperId : undefined;

    return (
      <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
        {label ? (
          <label
            htmlFor={selectId}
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

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "w-full appearance-none rounded-[var(--radius-sm)] border bg-surface text-brand-black shadow-editorial-xs transition-editorial",
              "focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/25",
              "disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted disabled:opacity-75 disabled:shadow-none",
              error
                ? "border-danger focus:border-danger focus:ring-danger/20"
                : "border-border-strong hover:border-brand-charcoal/45",
              sizeClasses[size],
              className,
            )}
            {...props}
          >
            {placeholder ? (
              <option value="" disabled>
                {placeholder}
              </option>
            ) : null}
            {options
              ? options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </option>
                ))
              : children}
          </select>

          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          >
            <path
              d="M5.5 7.75L10 12.25L14.5 7.75"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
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
  },
);
