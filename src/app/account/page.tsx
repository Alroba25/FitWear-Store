import type { Metadata } from "next";
import { AccountOverviewView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "Account Overview",
  description:
    "View your FitWear account overview, recent orders, saved wishlist, and delivery addresses.",
};

export default function AccountOverviewPage() {
  return <AccountOverviewView />;
}
