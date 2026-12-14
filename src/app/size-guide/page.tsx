import type { Metadata } from "next";
import { SizeGuideView } from "@/features/support/components/size-guide-view";

export const metadata: Metadata = {
  title: "Size & Fit Guide",
  description:
    "Browse FitWear sizing categories for Men, Women, Kids, and Shoes.",
};

export default function SizeGuidePage() {
  return <SizeGuideView />;
}
