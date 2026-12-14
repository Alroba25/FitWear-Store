import type { Metadata } from "next";
import { CartView } from "@/features/cart";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description:
    "Review your FitWear shopping bag, update quantities, apply promotional codes, and check shipping estimates.",
};

export default function CartPage() {
  return <CartView />;
}
