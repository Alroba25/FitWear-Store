import type { Metadata } from "next";
import { AdminCustomersView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Customers Management",
};

export default function AdminCustomersPage() {
  return <AdminCustomersView />;
}
