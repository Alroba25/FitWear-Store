import type { Metadata } from "next";
import { AdminProductForm } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Add New Product",
};

export default function AdminNewProductPage() {
  return <AdminProductForm mode="create" />;
}
