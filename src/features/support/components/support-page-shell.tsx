"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Container, PageTransition, SectionHeading } from "@/components/ui";
import { Breadcrumb } from "@/features/shop";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

export interface SupportNavLink {
  href: string;
  labelKey: TranslationKey;
  descriptionKey: TranslationKey;
}

const SUPPORT_LINKS: SupportNavLink[] = [
  {
    href: "/contact",
    labelKey: "footer.contactUs",
    descriptionKey: "support.contact.eyebrow",
  },
  {
    href: "/shipping",
    labelKey: "footer.shipping",
    descriptionKey: "support.shipping.eyebrow",
  },
  {
    href: "/returns",
    labelKey: "footer.returns",
    descriptionKey: "support.returns.eyebrow",
  },
  {
    href: "/size-guide",
    labelKey: "footer.sizeGuide",
    descriptionKey: "support.sizeGuide.eyebrow",
  },
  {
    href: "/faq",
    labelKey: "footer.faq",
    descriptionKey: "support.faq.eyebrow",
  },
];

export interface SupportPageShellProps {
  currentPath: string;
  breadcrumbLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function SupportPageShell({
  currentPath,
  breadcrumbLabel,
  eyebrow,
  title,
  description,
  children,
}: SupportPageShellProps) {
  const { t } = useTranslation();
  const relatedLinks = SUPPORT_LINKS.filter(
    (link) => link.href !== currentPath,
  );

  return (
    <main className="flex-1 bg-background">
      {/* Editorial Header */}
      <section className="border-b border-border bg-surface-subtle/70">
        <Container className="py-8 sm:py-10 lg:py-12">
          <Breadcrumb
            items={[
              { label: t("nav.home"), href: "/" },
              { label: t("support.breadcrumb") },
              { label: breadcrumbLabel },
            ]}
            className="mb-4"
          />
          <SectionHeading
            as="h1"
            eyebrow={eyebrow}
            title={title}
            description={description}
            size="md"
          />
        </Container>
      </section>

      {/* Main Content */}
      <PageTransition>
        <Container className="py-10 sm:py-12 lg:py-16">{children}</Container>
      </PageTransition>

      {/* Related Customer Service Links */}
      <section
        aria-label={t("support.exploreRelated")}
        className="border-t border-border bg-surface/65 py-10 sm:py-12"
      >
        <Container>
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-gold">
            {t("support.customerCare")}
          </p>
          <h2 className="mt-1.5 font-display text-xl font-medium text-heading sm:text-2xl">
            {t("support.exploreRelated")}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "group rounded-[var(--radius-md)] border border-border bg-surface p-4 shadow-editorial-xs transition-editorial",
                  "hover:-translate-y-0.5 hover:border-brand-gold/60 hover:shadow-editorial-sm",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                )}
              >
                <p className="text-sm font-medium text-heading transition-editorial group-hover:text-brand-gold">
                  {t(link.labelKey)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {t(link.descriptionKey)}
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}
