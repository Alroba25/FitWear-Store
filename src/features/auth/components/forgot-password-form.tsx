"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge, Button, Input } from "@/components/ui";
import { AuthHeader } from "@/features/auth/components/auth-header";
import { isValidEmail } from "@/lib/auth-validation";
import { useTranslation } from "@/providers/settings-provider";

export function ForgotPasswordForm() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    if (!email.trim()) {
      setError(t("validation.emailRequired"));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t("validation.emailInvalid"));
      return;
    }

    setError(undefined);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 750));
      setSubmittedEmail(email.trim());
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (submittedEmail) {
    return (
      <div className="space-y-6">
        <Badge variant="gold" dot>
          Frontend Demonstration
        </Badge>

        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-heading">
            Password Recovery
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We received your password reset request for{" "}
            <strong className="font-medium text-heading">
              {submittedEmail}
            </strong>
            . Because this is a frontend-only demonstration,{" "}
            <strong className="font-medium text-heading">
              no real email was sent
            </strong>
            .
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-border bg-background p-4 text-xs leading-relaxed text-muted">
          Password reset emails are currently being activated. For immediate
          assistance with your FitWear account, please reach out to Customer Care.
          will be delivered to your inbox.
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href="/login"
            className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            Return to Login
          </Link>
          <Link
            href="/reset-password"
            className="inline-flex h-11 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-6 text-xs font-medium tracking-[0.1em] uppercase text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            Preview Reset Password Page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AuthHeader
        eyebrow={t("auth.loginEyebrow")}
        title={t("auth.forgotTitle")}
        description={t("auth.forgotDesc")}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
            if (error) setError(undefined);
          }}
          error={error}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText={t("common.loading")}
        >
          {t("auth.sendResetLink")}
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
