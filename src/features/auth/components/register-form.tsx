"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button, Checkbox, Input } from "@/components/ui";
import { AuthFormMessage } from "@/features/auth/components/auth-form-message";
import { AuthHeader } from "@/features/auth/components/auth-header";
import { PasswordInput } from "@/features/auth/components/password-input";
import { PasswordStrengthIndicator } from "@/features/auth/components/password-strength-indicator";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import {
  isValidEgyptianMobile,
  isValidEmail,
} from "@/lib/auth-validation";
import { isApiError, isValidationError } from "@/types/api";

interface RegisterErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

export function RegisterForm() {
  const { register } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    variant: "success" | "error" | "info";
    title: string;
    message: string;
  } | null>(null);
  const submittingRef = useRef(false);

  const clearError = (field: keyof RegisterErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: RegisterErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = t("validation.fullNameRequired");
    } else if (fullName.trim().length < 3) {
      nextErrors.fullName = t("validation.fullNameMin", { min: 3 });
    }

    if (!email.trim()) {
      nextErrors.email = t("validation.emailRequired");
    } else if (!isValidEmail(email)) {
      nextErrors.email = t("validation.emailInvalid");
    }

    if (!phone.trim()) {
      nextErrors.phone = t("validation.phoneRequired");
    } else if (!isValidEgyptianMobile(phone)) {
      nextErrors.phone = t("validation.phoneInvalid");
    }

    if (!password) {
      nextErrors.password = t("validation.passwordRequired");
    } else if (password.length < 8) {
      nextErrors.password = t("validation.passwordMin");
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = t("validation.confirmPasswordRequired");
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = t("validation.passwordsMismatch");
    }

    if (!acceptTerms) {
      nextErrors.acceptTerms = t("validation.termsRequired");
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
      const createdUser = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      setRegisteredEmail(createdUser.email);
      setPassword("");
      setConfirmPassword("");
      toast.success(
        t("toast.accountCreatedMsg", { email: createdUser.email }),
        {
          title: t("toast.accountCreatedTitle"),
          dedupeKey: "auth-register-success",
        },
      );
      setStatusMessage({
        variant: "success",
        title: t("toast.accountCreatedTitle"),
        message: t("toast.accountCreatedMsg", { email: createdUser.email }),
      });
    } catch (error) {
      if (isValidationError(error)) {
        const fieldErrors = error.toFieldErrors({ name: "fullName" });
        setErrors((prev) => ({
          ...prev,
          fullName: fieldErrors.fullName,
          email: fieldErrors.email,
          phone: fieldErrors.phone,
          password: fieldErrors.password,
        }));
      }

      toast.apiError(error, t("toast.registerFailed"), {
        dedupeKey: "auth-register-error",
      });

      setStatusMessage({
        variant: "error",
        title: t("toast.registerFailed"),
        message: isApiError(error) ? error.message : t("toast.registerFailed"),
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <AuthHeader
        eyebrow={t("auth.registerEyebrow")}
        title={t("auth.registerTitle")}
        description={t("auth.registerDesc")}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {statusMessage ? (
          <div className="space-y-3">
            <AuthFormMessage
              variant={statusMessage.variant}
              title={statusMessage.title}
              message={statusMessage.message}
            />
            {registeredEmail ? (
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
              >
                Continue to Sign In
              </Link>
            ) : null}
          </div>
        ) : null}

        <Input
          label={t("auth.fullName")}
          name="fullName"
          autoComplete="name"
          required
          placeholder={t("auth.fullName")}
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            clearError("fullName");
          }}
          error={errors.fullName}
        />

        <Input
          label={t("auth.email")}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
          error={errors.email}
        />

        <Input
          label={t("auth.phone")}
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          placeholder="01012345678"
          helperText="010, 011, 012, 015"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            clearError("phone");
          }}
          error={errors.phone}
        />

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
              clearError("password");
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
            clearError("confirmPassword");
          }}
          error={errors.confirmPassword}
        />

        <div className="pt-1">
          <Checkbox
            label={t("auth.agreeTerms")}
            checked={acceptTerms}
            onChange={(e) => {
              setAcceptTerms(e.target.checked);
              clearError("acceptTerms");
            }}
            error={errors.acceptTerms}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText={t("auth.creatingAccount")}
          className="mt-2"
        >
          {t("auth.createAccountBtn")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t("auth.haveAccount")}{" "}
        <Link
          href="/login"
          className="font-semibold text-heading underline-offset-4 transition-editorial hover:text-brand-gold hover:underline"
        >
          {t("auth.signInBtn")}
        </Link>
      </p>
    </div>
  );
}
