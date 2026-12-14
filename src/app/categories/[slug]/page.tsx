import { Suspense } from "react";
import type { Metadata } from "next";
import { Container, Skeleton } from "@/components/ui";
import { CATALOG_CATEGORIES, CATEGORY_LIST } from "@/constants/catalog";
import { LiveCategoryPage } from "@/features/shop/components/live-category-page";
import type { CategorySlug } from "@/types/catalog";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CATEGORY_LIST.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;

  if (slug in CATALOG_CATEGORIES) {
    const category = CATALOG_CATEGORIES[slug as CategorySlug];
    return {
      title: category.title,
      description: category.description,
    };
  }

  const readable = slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");

  return {
    title: readable || "Category",
    description: `Explore the FitWear ${readable} collection.`,
  };
}

function CategoryPageFallback() {
  return (
    <main className="flex-1 bg-background">
      <div className="border-b border-border bg-surface-subtle/70">
        <Container className="py-10 sm:py-14">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-10 w-64" />
          <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        </Container>
      </div>
      <Container className="py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] w-full" />
          ))}
        </div>
      </Container>
    </main>
  );
}

async function CategoryPageContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  return <LiveCategoryPage slug={slug} />;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryPageFallback />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}
