"use client";

import { evaluatePasswordStrength } from "@/lib/auth-validation";
import { cn } from "@/lib/cn";

export interface PasswordStrengthIndicatorProps {
  password: string;
}

const barColors = {
  empty: "bg-brand-warm-beige",
  weak: "bg-danger",
  fair: "bg-warning",
  good: "bg-brand-gold",
  strong: "bg-success",
} as const;

const textColors = {
  empty: "text-muted",
  weak: "text-danger",
  fair: "text-warning",
  good: "text-brand-gold",
  strong: "text-success",
} as const;

export function PasswordStrengthIndicator({
  password,
}: PasswordStrengthIndicatorProps) {
  const { score, level, label, checks } = evaluatePasswordStrength(password);

  if (!password) return null;

  return (
    <div className="space-y-2 pt-1" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted">Password strength</span>
        <span className={cn("font-semibold", textColors[level])}>{label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-200",
              segment <= score ? barColors[level] : "bg-brand-warm-beige",
            )}
          />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5 text-[11px] text-muted">
        <li className={cn(checks.minLength && "text-success")}>
          {checks.minLength ? "✓" : "·"} 8+ characters
        </li>
        <li className={cn(checks.hasUppercase && "text-success")}>
          {checks.hasUppercase ? "✓" : "·"} Uppercase letter
        </li>
        <li className={cn(checks.hasNumber && "text-success")}>
          {checks.hasNumber ? "✓" : "·"} Number
        </li>
        <li className={cn(checks.hasSymbol && "text-success")}>
          {checks.hasSymbol ? "✓" : "·"} Special symbol
        </li>
      </ul>
    </div>
  );
}
