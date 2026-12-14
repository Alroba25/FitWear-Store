import type { Metadata } from "next";
import { AdminPromotionsView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Discounts & Promotions",
};

export default function AdminPromotionsPage() {
  return <AdminPromotionsView />;
}
