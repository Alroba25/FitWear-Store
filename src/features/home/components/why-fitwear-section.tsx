"use client";

import {
  Container,
  ScrollReveal,
  SectionHeading,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui";
import { WHY_FITWEAR_ITEMS, type BenefitItem } from "@/constants/homepage";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const BENEFIT_KEYS: Record<
  BenefitItem["icon"],
  { title: TranslationKey; desc: TranslationKey }
> = {
  quality: { title: "home.why.qualityTitle", desc: "home.why.qualityDesc" },
  secure: { title: "home.why.secureTitle", desc: "home.why.secureDesc" },
  returns: { title: "home.why.returnsTitle", desc: "home.why.returnsDesc" },
  delivery: { title: "home.why.deliveryTitle", desc: "home.why.deliveryDesc" },
};

function BenefitIcon({ icon }: { icon: BenefitItem["icon"] }) {
  switch (icon) {
    case "quality":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M12 3L14.6 8.3L20.5 9.15L16.25 13.3L17.25 19.15L12 16.4L6.75 19.15L7.75 13.3L3.5 9.15L9.4 8.3L12 3Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "secure":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M12 3.5L19 6.5V12C19 16.2 16 19.6 12 20.8C8 19.6 5 16.2 5 12V6.5L12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M9.25 12.25L11.2 14.2L15 10.25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "returns":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M4.75 9.5H14.5C17.26 9.5 19.5 11.74 19.5 14.5C19.5 17.26 17.26 19.5 14.5 19.5H9.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8 6.25L4.75 9.5L8 12.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "delivery":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M3.5 7.5H14.5V16.5H3.5V7.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M14.5 10.5H18.2L20.5 13.2V16.5H14.5V10.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="7.5" cy="17.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="17" cy="17.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function WhyFitWearSection() {
  const { t } = useTranslation();
  return (
    <section
      aria-label={t("home.why.title")}
      className="bg-surface py-12 sm:py-16 lg:py-24"
    >
      <Container>
        <ScrollReveal>
          <SectionHeading
            eyebrow={t("home.why.eyebrow")}
            title={t("home.why.title")}
            align="center"
            size="md"
            className="mb-8 sm:mb-12"
          />
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {WHY_FITWEAR_ITEMS.map((item) => {
            const keys = BENEFIT_KEYS[item.icon];
            return (
              <StaggerItem key={item.id}>
                <div className="flex h-full flex-col items-start rounded-[var(--radius-md)] border border-border bg-background p-4 transition-editorial hover:border-border-strong hover:shadow-editorial-sm sm:p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-gold/40 bg-accent-soft text-brand-charcoal sm:h-11 sm:w-11">
                    <BenefitIcon icon={item.icon} />
                  </span>
                  <h3 className="mt-3.5 font-display text-base font-medium tracking-tight text-heading sm:mt-5 sm:text-lg">
                    {t(keys.title)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted sm:mt-2 sm:text-sm">
                    {t(keys.desc)}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </Container>
    </section>
  );
}
