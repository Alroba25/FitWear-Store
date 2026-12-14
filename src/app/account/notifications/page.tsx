import type { Metadata } from "next";
import { AccountNotificationsView } from "@/features/notifications";

export const instant = false;

export const metadata: Metadata = {
  title: "Notifications",
  description:
    "View real-time FitWear order updates, delivery alerts, and account notifications.",
};

export default function AccountNotificationsPage() {
  return <AccountNotificationsView />;
}
