"use client";

import { Container, SectionHeading } from "@/components/ui";
import { Breadcrumb } from "@/features/shop/components/breadcrumb";
import { useTranslation } from "@/providers/settings-provider";

export function ShopPageHeader() {
  const { t } = useTranslation();

  return (
    <section className="border-b border-border bg-surface-subtle/70">
      <Container className="py-8 sm:py-10 lg:py-12">
        <Breadcrumb
          items={[{ label: t("nav.home"), href: "/" }, { label: t("nav.shop") }]}
          className="mb-4 sm:mb-5"
        />
        <SectionHeading
          as="h1"
          eyebrow={t("shop.eyebrow")}
          title={t("shop.title")}
          description={t("shop.description")}
          size="lg"
        />
      </Container>
    </section>
  );
}
