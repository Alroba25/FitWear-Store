"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge, Button, Card, Input } from "@/components/ui";
import { SupportPageShell } from "@/features/support/components/support-page-shell";
import {
  HAS_CONTACT_BACKEND_ENDPOINT,
  validateContactForm,
  type ContactFormErrors,
} from "@/features/support/lib/support-validation";
import { cn } from "@/lib/cn";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";

export function ContactView() {
  const { t } = useTranslation();
  const toast = useToast();
  const submittingRef = useRef(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const validation = validateContactForm({
      fullName,
      email,
      subject,
      message,
    });

    if (!validation.isValid) {
      const localizedErrors: ContactFormErrors = {
        fullName: validation.errors.fullName
          ? t("validation.fullNameMin", { min: 2 })
          : undefined,
        email: !email.trim()
          ? t("validation.emailRequired")
          : validation.errors.email
            ? t("validation.emailInvalid")
            : undefined,
        subject: validation.errors.subject
          ? t("validation.subjectMin")
          : undefined,
        message: validation.errors.message
          ? t("validation.messageMin")
          : undefined,
      };
      setErrors(localizedErrors);
      toast.error(t("toast.contactIncompleteMsg"), {
        title: t("toast.contactIncompleteTitle"),
        dedupeKey: "contact-validation-error",
      });
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setIsSubmitting(true);

    // Source-verified: Backend does not currently expose a contact/message endpoint.
    if (!HAS_CONTACT_BACKEND_ENDPOINT) {
      setHasAttemptedSubmit(true);
      toast.warning(t("toast.contactUnavailableMsg"), {
        title: t("toast.contactUnavailableTitle"),
        dedupeKey: "contact-endpoint-unavailable",
      });
      submittingRef.current = false;
      setIsSubmitting(false);
      return;
    }
  };

  return (
    <SupportPageShell
      currentPath="/contact"
      breadcrumbLabel={t("support.contact.title")}
      eyebrow={t("support.contact.eyebrow")}
      title={t("support.contact.title")}
      description={t("support.contact.desc")}
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Honest Support Information Cards */}
        <div className="space-y-5 lg:col-span-5">
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
                Support Channels
              </p>
              <Badge variant="outline" size="sm">
                Status
              </Badge>
            </div>
            <h2 className="mt-2 font-display text-xl font-medium text-heading">
              Direct Messaging Availability
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Online contact form submission and direct email/phone concierge
              channels are currently awaiting Backend and business contact
              configuration. We do not display unverified phone numbers or
              placeholder email addresses.
            </p>
          </Card>

          <Card variant="default" padding="md">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              Immediate Self-Service
            </p>
            <h3 className="mt-2 font-display text-lg font-medium text-heading">
              Manage Orders &amp; Delivery Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start justify-between gap-3 border-b border-border/70 pb-3">
                <div>
                  <p className="font-medium text-heading">
                    Order Status &amp; Cancellation
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Track order progress or cancel Pending orders directly.
                  </p>
                </div>
                <Link
                  href="/account/orders"
                  className="shrink-0 text-xs font-semibold tracking-[0.08em] uppercase text-brand-black underline underline-offset-4 hover:text-brand-gold"
                >
                  My Orders
                </Link>
              </li>
              <li className="flex items-start justify-between gap-3 border-b border-border/70 pb-3">
                <div>
                  <p className="font-medium text-heading">
                    Governorate Shipping Rates
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Check live active delivery zones and costs across Egypt.
                  </p>
                </div>
                <Link
                  href="/shipping"
                  className="shrink-0 text-xs font-semibold tracking-[0.08em] uppercase text-brand-black underline underline-offset-4 hover:text-brand-gold"
                >
                  Shipping
                </Link>
              </li>
              <li className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-heading">
                    Frequently Asked Questions
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Browse verified answers about accounts, bags, and orders.
                  </p>
                </div>
                <Link
                  href="/faq"
                  className="shrink-0 text-xs font-semibold tracking-[0.08em] uppercase text-brand-black underline underline-offset-4 hover:text-brand-gold"
                >
                  View FAQs
                </Link>
              </li>
            </ul>
          </Card>
        </div>

        {/* Right: Validated Contact Form */}
        <div className="lg:col-span-7">
          <Card variant="elevated" padding="lg">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
                  Send an Inquiry
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-medium text-heading">
                  Write to FitWear
                </h2>
              </div>
              <Badge variant="gold" size="sm">
                Backend Pending
              </Badge>
            </div>

            {hasAttemptedSubmit ? (
              <div
                role="status"
                className="mb-6 rounded-[var(--radius-md)] border border-brand-gold/45 bg-warning-bg px-4 py-3.5 text-xs leading-relaxed text-heading"
              >
                <p className="font-semibold text-heading">
                  Online message submission is not yet connected
                </p>
                <p className="mt-1 text-muted">
                  Your inquiry passed form validation, but no Backend messaging
                  endpoint is currently enabled—so no message was transmitted.
                  Once the support API is connected, submissions will be
                  delivered directly to our team.
                </p>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label={t("auth.fullName")}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  error={errors.fullName}
                  placeholder={t("auth.fullName")}
                />

                <Input
                  label={t("auth.email")}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  error={errors.email}
                  placeholder="you@example.com"
                />
              </div>

              <Input
                label={t("support.contact.subject")}
                name="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (errors.subject) {
                    setErrors((prev) => ({ ...prev, subject: undefined }));
                  }
                }}
                error={errors.subject}
                placeholder={t("support.contact.subject")}
              />

              <div className="flex w-full flex-col gap-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal"
                >
                  {t("support.contact.message")}
                  <span aria-hidden="true" className="ms-0.5 text-brand-gold">
                    *
                  </span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) {
                      setErrors((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                  placeholder="Share your order number or details so we can assist you..."
                  className={cn(
                    "w-full rounded-[var(--radius-sm)] border bg-surface px-3.5 py-2.5 text-sm text-brand-black placeholder:text-subtle shadow-editorial-xs transition-editorial",
                    "focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/25",
                    errors.message
                      ? "border-danger focus:border-danger focus:ring-danger/20"
                      : "border-border-strong hover:border-brand-charcoal/45",
                  )}
                />
                {errors.message ? (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="text-xs text-danger"
                  >
                    {errors.message}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-muted">
                  Form validation is active; live submission awaits Backend API
                  support.
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  loadingText={t("common.loading")}
                >
                  {t("support.contact.sendBtn")}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </SupportPageShell>
  );
}
