import type { Metadata } from "next";
import { AccountProfileView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile",
  description: "View your FitWear account profile information.",
};

export default function AccountProfilePage() {
  return <AccountProfileView />;
}
