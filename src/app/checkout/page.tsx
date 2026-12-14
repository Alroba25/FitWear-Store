import type { Metadata } from "next";
import { CheckoutFlow } from "@/features/checkout";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your FitWear order with shipping address, order review, and confirmation.",
};

export default function CheckoutPage() {
  return <CheckoutFlow />;
}
