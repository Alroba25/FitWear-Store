"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Checkbox, Input } from "@/components/ui";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { AuthFormMessage } from "@/features/auth/components/auth-form-message";
import { AuthHeader } from "@/features/auth/components/auth-header";
import { PasswordInput } from "@/features/auth/components/password-input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import { getSafeRedirectPath } from "@/lib/auth-redirect";
import { isValidEmail } from "@/lib/auth-validation";
import { isApiError, isValidationError } from "@/types/api";

interface LoginErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    variant: "success" | "error" | "info";
    title: string;
    message: string;
  } | null>(null);
  const submittingRef = useRef(false);

  const safeDestination = getSafeRedirectPath(
    searchParams.get("next"),
    "/account",
  );

  const validate = (): boolean => {
    const nextErrors: LoginErrors = {};

    if (!email.trim()) {
      nextErrors.email = t("validation.emailRequired");
    } else if (!isValidEmail(email)) {
      nextErrors.email = t("validation.emailInvalid");
    }

    if (!password) {
      nextErrors.password = t("validation.passwordRequired");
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
      const signedInUser = await login({ email: email.trim(), password });

      toast.success(
        t("toast.signedInMsg", { name: signedInUser.fullName.split(" ")[0] }),
        {
          title: t("toast.signedInTitle"),
          dedupeKey: "auth-login-success",
        },
      );

      setStatusMessage({
        variant: "success",
        title: t("toast.signedInTitle"),
        message: t("toast.signedInMsg", {
          name: signedInUser.fullName.split(" ")[0],
        }),
      });

      router.replace(safeDestination);
    } catch (error) {
      if (isValidationError(error)) {
        const fieldErrors = error.toFieldErrors();
        setErrors({
          email: fieldErrors.email,
          password: fieldErrors.password,
        });
      }

      toast.apiError(error, t("toast.signInFailed"), {
        dedupeKey: "auth-login-error",
      });

      setStatusMessage({
        variant: "error",
        title: t("toast.signInFailed"),
        message: isApiError(error) ? error.message : t("toast.signInFailed"),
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
        title={t("auth.loginTitle")}
        description={t("auth.loginDesc")}
      />

      {isAuthenticated && user ? (
        <div className="mb-5 rounded-[var(--radius-md)] border border-brand-gold/40 bg-surface-subtle p-4 text-sm text-brand-charcoal">
          <p className="font-medium text-heading">
            You are already signed in as {user.fullName}.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-3">
            <Link
              href={safeDestination}
              className="text-xs font-semibold tracking-[0.08em] uppercase text-brand-black underline underline-offset-4 hover:text-brand-gold"
            >
              Continue to Account
            </Link>
            {user.role === "admin" ? (
              <Link
                href="/admin"
                className="text-xs font-semibold tracking-[0.08em] uppercase text-brand-gold underline underline-offset-4 hover:text-brand-black"
              >
                Open Admin Dashboard
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {statusMessage ? (
          <AuthFormMessage
            variant={statusMessage.variant}
            title={statusMessage.title}
            message={statusMessage.message}
          />
        ) : null}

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
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
        />

        <PasswordInput
          label={t("auth.password")}
          name="password"
          autoComplete="current-password"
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <Checkbox
            label={t("auth.rememberMe")}
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-brand-charcoal underline-offset-4 transition-editorial hover:text-brand-gold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-[var(--radius-sm)]"
          >
            {t("auth.forgotPassword")}
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText={t("auth.signingIn")}
        >
          {t("auth.signInBtn")}
        </Button>
      </form>

      <AuthDivider label={t("auth.or")} />

      <Link
        href="/shop"
        className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-transparent px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:border-brand-black hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        {t("auth.continueAsGuest")}
      </Link>

      <p className="mt-7 text-center text-sm text-muted">
        {t("auth.noAccount")}{" "}
        <Link
          href="/register"
          className="font-semibold text-heading underline-offset-4 transition-editorial hover:text-brand-gold hover:underline"
        >
          {t("auth.createAccountBtn")}
        </Link>
      </p>
    </div>
  );
}
