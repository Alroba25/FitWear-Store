import { Suspense } from "react";
import type { Metadata } from "next";
import { Container, Skeleton } from "@/components/ui";
import { CheckoutSuccessView } from "@/features/checkout";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your FitWear order confirmation summary and shipping details.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-background py-12">
          <Container size="narrow">
            <Skeleton className="h-96 w-full" />
          </Container>
        </main>
      }
    >
      <CheckoutSuccessView />
    </Suspense>
  );
}
