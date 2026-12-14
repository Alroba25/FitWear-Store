import type { Metadata } from "next";
import { AccountPasswordView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "Change Password",
  description: "Simulate updating your FitWear account password.",
};

export default function AccountPasswordPage() {
  return <AccountPasswordView />;
}
