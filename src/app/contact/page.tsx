import type { Metadata } from "next";
import { ContactView } from "@/features/support/components/contact-view";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach FitWear customer care, review support availability, and access self-service order and delivery resources.",
};

export default function ContactPage() {
  return <ContactView />;
}
