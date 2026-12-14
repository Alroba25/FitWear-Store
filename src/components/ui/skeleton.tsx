import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type SkeletonVariant = "text" | "rectangular" | "circular";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
}

const variantClasses: Record<SkeletonVariant, string> = {
  text: "h-4 w-full rounded-[var(--radius-sm)]",
  rectangular: "rounded-[var(--radius-md)]",
  circular: "rounded-full",
};

export function Skeleton({
  variant = "rectangular",
  width,
  height,
  style,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer", variantClasses[variant], className)}
      style={{ width, height, ...style }}
      {...props}
    />
  );
}
