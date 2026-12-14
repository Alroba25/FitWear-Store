import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SectionHeadingAlign = "left" | "center";
export type SectionHeadingSize = "sm" | "md" | "lg";

export interface SectionHeadingProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title: string;
  headingId?: string;
  description?: string;
  align?: SectionHeadingAlign;
  size?: SectionHeadingSize;
  as?: "h1" | "h2" | "h3";
  action?: ReactNode;
}

const titleSizeClasses: Record<SectionHeadingSize, string> = {
  sm: "text-xl sm:text-2xl",
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-4xl lg:text-[2.75rem]",
};

export function SectionHeading({
  eyebrow,
  title,
  headingId,
  description,
  align = "left",
  size = "md",
  as: HeadingTag = "h2",
  action,
  className,
  ...props
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        !isCentered &&
          Boolean(action) &&
          "sm:flex-row sm:items-end sm:justify-between",
        isCentered && "items-center text-center",
        className,
      )}
      {...props}
    >
      <div className={cn("flex flex-col gap-2", isCentered && "items-center max-w-2xl")}>
        {eyebrow ? (
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold">
            <span
              aria-hidden="true"
              className="h-px w-5 bg-brand-gold/70"
            />
            {eyebrow}
          </span>
        ) : null}

        <HeadingTag
          id={headingId}
          className={cn(
            "font-display font-medium tracking-tight text-heading leading-[1.15]",
            titleSizeClasses[size],
          )}
        >
          {title}
        </HeadingTag>

        {description ? (
          <p className="max-w-2xl text-sm sm:text-base text-muted leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
