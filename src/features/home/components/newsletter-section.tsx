"use client";

import { useState, type FormEvent } from "react";
import { Button, Container, ScrollReveal } from "@/components/ui";
import { useTranslation } from "@/providers/settings-provider";

export function NewsletterSection() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubscribedEmail(trimmed);
    setEmail("");
  };

  return (
    <section
      aria-label="Newsletter signup"
      className="border-t border-border bg-background py-12 sm:py-16 lg:py-24"
    >
      <Container size="narrow">
        <ScrollReveal>
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface-warm/70 px-5 py-8 text-center sm:px-12 sm:py-14">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
              <span aria-hidden="true" className="h-px w-5 bg-brand-gold/80" />
              {t("home.newsletter.eyebrow")}
              <span aria-hidden="true" className="h-px w-5 bg-brand-gold/80" />
            </span>

            <h2 className="mt-4 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl lg:text-4xl">
              {t("home.newsletter.title")}
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              {t("home.newsletter.description")}
            </p>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="home-newsletter-email" className="sr-only">
                {t("auth.email")}
              </label>
              <input
                id="home-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribedEmail) setSubscribedEmail(null);
                }}
                placeholder={t("footer.newsletterPlaceholder")}
                className="h-12 flex-1 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-4 text-sm text-brand-black placeholder:text-subtle transition-editorial focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
              />
              <Button type="submit" size="md" className="h-12 sm:px-7">
                {t("footer.subscribe")}
              </Button>
            </form>

            {subscribedEmail ? (
              <p
                role="status"
                className="mt-4 text-xs font-medium text-brand-black"
              >
                {t("footer.subscribed", { email: subscribedEmail })}
              </p>
            ) : null}
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
