import type { Metadata } from "next";
import { AdminProductsView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Products Management",
};

export default function AdminProductsPage() {
  return <AdminProductsView />;
}
