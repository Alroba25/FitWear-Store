import Image from "next/image";
import { Container, SlideUp } from "@/components/ui";
import { Breadcrumb } from "@/features/shop/components/breadcrumb";
import type { CatalogCategory } from "@/types/catalog";

export interface CategoryBannerProps {
  category: CatalogCategory;
}

export function CategoryBanner({ category }: CategoryBannerProps) {
  return (
    <section
      aria-label={`${category.name} collection header`}
      className="border-b border-border bg-surface-subtle/70"
    >
      <Container className="py-7 sm:py-10 lg:py-12">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: category.name },
          ]}
          className="mb-5 sm:mb-6"
        />

        <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-editorial-xs md:grid-cols-12 md:gap-0">
          {/* Editorial Text */}
          <div className="p-6 sm:p-8 md:col-span-7 lg:p-12">
            <SlideUp delay={0.04}>
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
                <span aria-hidden="true" className="h-px w-5 bg-brand-gold/80" />
                {category.eyebrow}
              </span>
            </SlideUp>
            <SlideUp delay={0.1}>
              <h1 className="mt-3 font-display text-3xl font-medium leading-[1.12] tracking-tight text-heading sm:text-4xl lg:text-[2.75rem]">
                {category.title}
              </h1>
            </SlideUp>
            <SlideUp delay={0.16}>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                {category.description}
              </p>
            </SlideUp>
          </div>

          {/* Banner Photograph */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-warm md:col-span-5 md:aspect-auto md:h-full md:min-h-[16rem] lg:min-h-[18.5rem]">
            <Image
              src={category.bannerImage}
              alt={category.bannerAlt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
