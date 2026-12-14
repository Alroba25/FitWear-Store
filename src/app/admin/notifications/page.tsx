import type { Metadata } from "next";
import { AdminNotificationsView } from "@/features/admin/notifications/admin-notifications-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Notifications",
  description:
    "Real-time FitWear Admin notifications for orders, inventory alerts, and customer registrations.",
};

export default function AdminNotificationsPage() {
  return <AdminNotificationsView />;
}
