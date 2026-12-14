import type { Metadata } from "next";
import { AdminOrdersView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Orders Management",
};

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}
