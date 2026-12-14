import type { Metadata } from "next";
import { FaqView } from "@/features/support/components/faq-view";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Verified answers to common questions about FitWear orders, shipping zones, shopping bags, accounts, returns, and sizing.",
};

export default function FaqPage() {
  return <FaqView />;
}
