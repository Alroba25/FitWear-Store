import type { Metadata } from "next";
import { AccountAddressesView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "Saved Addresses",
  description: "Manage your saved Egyptian delivery addresses in FitWear.",
};

export default function AccountAddressesPage() {
  return <AccountAddressesView />;
}
