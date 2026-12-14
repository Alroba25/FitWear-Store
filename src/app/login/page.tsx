import { Suspense } from "react";
import type { Metadata } from "next";
import { SectionLoader } from "@/components/ui/fitwear-loader";
import { AuthLayout, LoginForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your FitWear – Fashion Store account.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      visualVariant="login"
      editorialEyebrow="FitWear Atelier"
      editorialQuote="Timeless silhouettes crafted for effortless everyday dressing."
      editorialSubtext="Access your saved pieces, track deliveries across Egypt, and enjoy a seamless wardrobe experience."
    >
      <Suspense fallback={<SectionLoader label="Loading Sign In" minHeightClass="min-h-[260px]" />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
