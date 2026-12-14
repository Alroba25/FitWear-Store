import type { Metadata } from "next";
import { AccountOrdersView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "My Orders",
  description: "Search, filter, and track your sample FitWear order history.",
};

export default function AccountOrdersPage() {
  return <AccountOrdersView />;
}
