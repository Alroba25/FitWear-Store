import type { Metadata } from "next";
import { AccountOverviewView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "Account Overview",
  description:
    "View your FitWear demo account overview, recent sample orders, saved wishlist, and default address.",
};

export default function AccountOverviewPage() {
  return <AccountOverviewView />;
}
