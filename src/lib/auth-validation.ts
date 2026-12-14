import { isValidEgyptianMobile } from "@/constants/egypt";

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export { isValidEgyptianMobile };

export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
  label: string;
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(
  password: string,
): PasswordStrengthResult {
  if (!password) {
    return {
      score: 0,
      level: "empty",
      label: "",
      checks: {
        minLength: false,
        hasUppercase: false,
        hasNumber: false,
        hasSymbol: false,
      },
    };
  }

  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;
  const score = Math.max(1, passedCount) as 1 | 2 | 3 | 4;

  const map: Record<1 | 2 | 3 | 4, { level: PasswordStrengthLevel; label: string }> = {
    1: { level: "weak", label: "Weak" },
    2: { level: "fair", label: "Fair" },
    3: { level: "good", label: "Good" },
    4: { level: "strong", label: "Strong" },
  };

  return {
    score,
    level: map[score].level,
    label: map[score].label,
    checks,
  };
}
