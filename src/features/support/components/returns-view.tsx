"use client";

import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { SupportPageShell } from "@/features/support/components/support-page-shell";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const PENDING_POLICY_SECTIONS: {
  id: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
}[] = [
  {
    id: "eligibility-window",
    titleKey: "support.returns.card1Title",
    descKey: "support.returns.card1Desc",
  },
  {
    id: "item-condition",
    titleKey: "support.returns.card2Title",
    descKey: "support.returns.card2Desc",
  },
  {
    id: "size-exchanges",
    titleKey: "support.returns.card3Title",
    descKey: "support.returns.card3Desc",
  },
  {
    id: "refund-timeline",
    titleKey: "support.returns.card4Title",
    descKey: "support.returns.card4Desc",
  },
];

export function ReturnsView() {
  const { t } = useTranslation();
  return (
    <SupportPageShell
      currentPath="/returns"
      breadcrumbLabel={t("support.returns.title")}
      eyebrow={t("support.returns.eyebrow")}
      title={t("support.returns.title")}
      description={t("support.returns.desc")}
    >
      <div className="space-y-10">
        {/* Verified Order Cancellation Section */}
        <Card variant="elevated" padding="lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
                {t("support.returns.availableNow")}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-medium text-heading">
                {t("support.returns.cancelPendingTitle")}
              </h2>
            </div>
            <Badge variant="dark" size="sm">
              {t("support.returns.verifiedBadge")}
            </Badge>
          </div>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            {t("support.returns.cancelPendingDesc")}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                {t("support.returns.step1Title")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t("support.returns.step1Desc")}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                {t("support.returns.step2Title")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t("support.returns.step2Desc")}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-heading">
                {t("support.returns.step3Title")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t("support.returns.step3Desc")}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href="/account/orders"
              className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
            >
              {t("nav.myOrders")}
            </Link>
          </div>
        </Card>

        {/* Honest Policy Review Banner */}
        <section aria-labelledby="returns-policy-heading">
          <div className="mb-6 rounded-[var(--radius-md)] border border-brand-gold/45 bg-warning-bg px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold" size="sm">
                {t("support.returns.pendingBadge")}
              </Badge>
              <p className="text-xs font-semibold text-heading">
                {t("support.returns.pendingHeading")}
              </p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {t("support.returns.pendingNotice")}
            </p>
          </div>

          <h2
            id="returns-policy-heading"
            className="font-display text-2xl font-medium text-heading"
          >
            {t("support.returns.structureTitle")}
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PENDING_POLICY_SECTIONS.map((section) => (
              <Card key={section.id} variant="default" padding="md">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-medium text-heading">
                    {t(section.titleKey)}
                  </h3>
                  <Badge variant="outline" size="sm">
                    {t("support.returns.pendingReview")}
                  </Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {t(section.descKey)}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </SupportPageShell>
  );
}
