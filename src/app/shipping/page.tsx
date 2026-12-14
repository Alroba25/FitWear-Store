import type { Metadata } from "next";
import { ShippingView } from "@/features/support/components/shipping-view";

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description:
    "View live FitWear shipping zones, active Egyptian governorates, delivery rates in EGP, and order fulfillment milestones.",
};

export default function ShippingPage() {
  return <ShippingView />;
}
