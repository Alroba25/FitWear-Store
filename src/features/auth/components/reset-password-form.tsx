"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";
import { AuthFormMessage } from "@/features/auth/components/auth-form-message";
import { AuthHeader } from "@/features/auth/components/auth-header";
import { PasswordInput } from "@/features/auth/components/password-input";
import { PasswordStrengthIndicator } from "@/features/auth/components/password-strength-indicator";
import { useTranslation } from "@/providers/settings-provider";

interface ResetErrors {
  password?: string;
  confirmPassword?: string;
}

export function ResetPasswordForm() {
  const { t } = useTranslation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<ResetErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    variant: "success" | "error" | "info";
    title: string;
    message: string;
  } | null>(null);
  const submittingRef = useRef(false);

  const validate = (): boolean => {
    const nextErrors: ResetErrors = {};

    if (!password) {
      nextErrors.password = t("validation.newPasswordRequired");
    } else if (password.length < 8) {
      nextErrors.password = t("validation.passwordMin");
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = t("validation.confirmPasswordRequired");
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = t("validation.passwordsMismatch");
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!validate()) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 750));

      setStatusMessage({
        variant: "info",
        title: "Local Password Reset Simulation",
        message:
          "Your new password format was validated locally. Because Backend APIs are not connected yet, no real account password was changed.",
      });
      setPassword("");
      setConfirmPassword("");
    } catch {
      setStatusMessage({
        variant: "error",
        title: "Unable to simulate reset",
        message: "Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <AuthHeader
        eyebrow={t("auth.loginEyebrow")}
        title={t("auth.forgotTitle")}
        description={t("auth.forgotDesc")}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {statusMessage ? (
          <AuthFormMessage
            variant={statusMessage.variant}
            title={statusMessage.title}
            message={statusMessage.message}
          />
        ) : null}

        <div className="space-y-1.5">
          <PasswordInput
            label={t("auth.password")}
            name="password"
            autoComplete="new-password"
            required
            placeholder={t("auth.password")}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            error={errors.password}
          />
          <PasswordStrengthIndicator password={password} />
        </div>

        <PasswordInput
          label={t("auth.confirmPassword")}
          name="confirmPassword"
          autoComplete="new-password"
          required
          placeholder={t("auth.confirmPassword")}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }
          }}
          error={errors.confirmPassword}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText={t("common.loading")}
        >
          {t("common.save")}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-muted">
        <Link
          href="/login"
          className="font-semibold text-heading underline-offset-4 transition-editorial hover:text-brand-gold hover:underline"
        >
          {t("auth.backToLogin")}
        </Link>
      </p>
    </div>
  );
}
