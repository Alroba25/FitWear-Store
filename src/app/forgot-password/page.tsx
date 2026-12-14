import type { Metadata } from "next";
import { AuthLayout, ForgotPasswordForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset for your FitWear account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      imageSrc="/images/home/category-women.jpg"
      imageAlt="FitWear ivory belted trench coat editorial portrait"
      editorialEyebrow="Account Care"
      editorialQuote="Quietly designed around trust, comfort, and ease."
      editorialSubtext="We'll guide you smoothly back into your FitWear experience."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
