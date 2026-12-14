import type { Metadata } from "next";
import { AdminCategoriesView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Categories Management",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}
