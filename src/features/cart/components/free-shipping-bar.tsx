"use client";

import { formatEgp } from "@/constants/homepage";
import { cn } from "@/lib/cn";

export interface FreeShippingBarProps {
  remainingEgp: number;
  progress: number;
  className?: string;
}

export function FreeShippingBar({
  remainingEgp,
  progress,
  className,
}: FreeShippingBarProps) {
  const unlocked = remainingEgp <= 0;

  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border border-border bg-background p-3.5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        {unlocked ? (
          <p className="font-medium text-heading">
            <span className="text-brand-gold">✓</span> You&apos;ve unlocked{" "}
            <span className="font-semibold">complimentary delivery</span> across
            Egypt.
          </p>
        ) : (
          <p className="text-foreground">
            Add{" "}
            <span className="font-semibold text-heading">
              {formatEgp(remainingEgp)}
            </span>{" "}
            more for complimentary delivery
          </p>
        )}
        <span className="shrink-0 text-[11px] font-medium text-muted">
          {progress}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Free shipping progress"
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-brand-warm-beige"
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300 ease-out",
            unlocked ? "bg-brand-gold" : "bg-brand-black",
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
