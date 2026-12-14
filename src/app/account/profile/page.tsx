import type { Metadata } from "next";
import { AccountProfileView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile",
  description: "View and edit your FitWear demo account profile information.",
};

export default function AccountProfilePage() {
  return <AccountProfileView />;
}
