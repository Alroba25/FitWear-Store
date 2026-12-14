import type { Metadata } from "next";
import { AdminShippingView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Shipping Zones",
};

export default function AdminShippingPage() {
  return <AdminShippingView />;
}
