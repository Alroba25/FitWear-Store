import type { Metadata } from "next";
import { DesignSystemPreview } from "./design-system-preview";

export const metadata: Metadata = {
  title: "Design System Preview",
  description:
    "Internal UI foundation, brand tokens, components, and motion reference for FitWear – Fashion Store.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  return <DesignSystemPreview />;
}
