import type { Metadata } from "next";
import { AuthLayout, RegisterForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a FitWear – Fashion Store account.",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      visualVariant="register"
      editorialEyebrow="Member Benefits"
      editorialQuote="Curated fashion for Women, Men & Kids in one refined space."
      editorialSubtext="Save your favorite styles, track deliveries across Egypt, and check out faster."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
