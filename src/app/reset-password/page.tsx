import type { Metadata } from "next";
import { AuthLayout, ResetPasswordForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your FitWear account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      imageSrc="/images/home/category-men.jpg"
      imageAlt="FitWear structured charcoal overshirt editorial portrait"
      editorialEyebrow="Account Security"
      editorialQuote="Update your password with confidence."
      editorialSubtext="Choose a strong combination of letters, numbers, and symbols."
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
