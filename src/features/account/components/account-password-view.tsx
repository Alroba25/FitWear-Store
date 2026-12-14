"use client";

import { useRef, useState, type FormEvent } from "react";
import { Badge, Button, SlideUp } from "@/components/ui";
import {
  AuthFormMessage,
  PasswordInput,
  PasswordStrengthIndicator,
} from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export function AccountPasswordView() {
  const { t } = useTranslation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: "success" | "error" | "info";
    title: string;
    message: string;
  } | null>(null);
  const submittingRef = useRef(false);

  const validate = (): boolean => {
    const nextErrors: PasswordErrors = {};

    if (!currentPassword) {
      nextErrors.currentPassword = t("validation.currentPasswordRequired");
    }

    if (!newPassword) {
      nextErrors.newPassword = t("validation.newPasswordRequired");
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = t("validation.passwordMin");
    } else if (currentPassword && newPassword === currentPassword) {
      nextErrors.newPassword = t("validation.newPasswordSame");
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = t("validation.confirmPasswordRequired");
    } else if (confirmPassword !== newPassword) {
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
    setFeedback(null);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setFeedback({
        variant: "info",
        title: "Frontend Password Simulation",
        message:
          "Your password fields were validated locally. No real password was changed or stored — live password updates will connect with Backend APIs.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setFeedback({
        variant: "error",
        title: "Unable to process request",
        message: "Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <SlideUp>
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-editorial-xs sm:p-8">
        <div className="border-b border-border pb-5">
          <Badge variant="gold" dot>
            Frontend Simulation
          </Badge>
          <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
            {t("account.passwordTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Choose a strong password of at least 8 characters. Passwords are
            never stored in localStorage or sessionStorage.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 max-w-lg space-y-5"
        >
          {feedback ? (
            <AuthFormMessage
              variant={feedback.variant}
              title={feedback.title}
              message={feedback.message}
            />
          ) : null}

          <PasswordInput
            label="Current Password"
            name="currentPassword"
            autoComplete="current-password"
            required
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (errors.currentPassword) {
                setErrors((prev) => ({ ...prev, currentPassword: undefined }));
              }
            }}
            error={errors.currentPassword}
          />

          <div className="space-y-1.5">
            <PasswordInput
              label="New Password"
              name="newPassword"
              autoComplete="new-password"
              required
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (errors.newPassword) {
                  setErrors((prev) => ({ ...prev, newPassword: undefined }));
                }
              }}
              error={errors.newPassword}
            />
            <PasswordStrengthIndicator password={newPassword} />
          </div>

          <PasswordInput
            label="Confirm New Password"
            name="confirmPassword"
            autoComplete="new-password"
            required
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            error={errors.confirmPassword}
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              loadingText="Updating Password..."
              className="w-full sm:w-auto"
            >
              Update Password
            </Button>
          </div>
        </form>
      </section>
    </SlideUp>
  );
}
