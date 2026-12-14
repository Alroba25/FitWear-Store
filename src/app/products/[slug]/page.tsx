import { Suspense } from "react";
import type { Metadata } from "next";
import { Container, Skeleton } from "@/components/ui";
import { CATALOG_PRODUCTS, getProductBySlug } from "@/constants/catalog";
import { LiveProductDetailsPage } from "@/features/product/components/live-product-details-page";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const known = getProductBySlug(slug);

  if (known) {
    return {
      title: known.name,
      description: known.description,
    };
  }

  const readable = slug
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
    .join(" ");

  return {
    title: readable || "Product Details",
    description: `Explore ${readable || "this piece"} at FitWear – Fashion Store.`,
  };
}

function ProductPageFallback() {
  return (
    <main className="flex-1 bg-background">
      <Container className="py-6 sm:py-8 lg:py-12">
        <Skeleton className="mb-6 h-4 w-56 sm:mb-8" />
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14">
          <div className="lg:col-span-7">
            <Skeleton className="aspect-[4/5] w-full rounded-[var(--radius-md)]" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </Container>
    </main>
  );
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;
  return <LiveProductDetailsPage slug={slug} />;
}

export default function ProductDetailsPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductPageFallback />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
