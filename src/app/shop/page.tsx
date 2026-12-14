import { Suspense } from "react";
import type { Metadata } from "next";
import { Container, Skeleton } from "@/components/ui";
import { CatalogExplorer } from "@/features/shop";
import { ShopPageHeader } from "@/features/shop/components/shop-page-header";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Explore the complete FitWear collection across Men, Women, Kids, Shoes, Bags, and Accessories.",
};

function CatalogFallback() {
  return (
    <Container className="py-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/5] w-full" />
        ))}
      </div>
    </Container>
  );
}

export default function ShopPage() {
  return (
    <main className="flex-1 bg-background">
      {/* Editorial Shop Header */}
      <ShopPageHeader />

      <Suspense fallback={<CatalogFallback />}>
        <CatalogExplorer />
      </Suspense>
    </main>
  );
}
