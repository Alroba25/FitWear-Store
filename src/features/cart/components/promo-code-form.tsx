"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button } from "@/components/ui";
import type { PromoApplyResult, PromoCodeDefinition } from "@/types/cart";

export interface PromoCodeFormProps {
  appliedPromo: PromoCodeDefinition | null;
  onApply: (code: string) => PromoApplyResult;
  onRemove: () => void;
}

export function PromoCodeForm({
  appliedPromo,
  onApply,
  onRemove,
}: PromoCodeFormProps) {
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState<PromoApplyResult | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onApply(code);
    setFeedback(result);
    if (result.status === "valid") {
      setCode("");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor="cart-promo-code"
          className="text-xs font-semibold tracking-[0.12em] uppercase text-heading"
        >
          Promo Code
        </label>
        <span className="text-[11px] text-subtle">
          Try: FITWEAR10
        </span>
      </div>

      {appliedPromo ? (
        <div className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-brand-gold/50 bg-accent-soft px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold" size="sm">
              {appliedPromo.code}
            </Badge>
            <span className="text-xs text-heading">
              {appliedPromo.description}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onRemove();
              setFeedback(null);
            }}
            className="shrink-0 text-xs font-medium text-muted hover:text-danger transition-editorial cursor-pointer"
          >
            Remove
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            id="cart-promo-code"
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="Enter promo code"
            className="h-10 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-border-strong bg-background px-3 text-sm uppercase text-brand-black placeholder:normal-case placeholder:text-subtle transition-editorial focus:border-brand-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
          />
          <Button type="submit" variant="secondary" size="sm" className="h-10 px-4">
            Apply
          </Button>
        </form>
      )}

      {feedback ? (
        <p
          role={feedback.status === "valid" ? "status" : "alert"}
          className={
            feedback.status === "valid"
              ? "text-xs font-medium text-success"
              : feedback.status === "expired"
                ? "text-xs font-medium text-warning"
                : "text-xs font-medium text-danger"
          }
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
