import type { Metadata } from "next";
import { ReturnsView } from "@/features/support/components/returns-view";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description:
    "Learn how to cancel pending orders online and view the publication status of FitWear's post-delivery returns and exchanges policy.",
};

export default function ReturnsPage() {
  return <ReturnsView />;
}
