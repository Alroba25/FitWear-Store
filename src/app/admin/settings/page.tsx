import type { Metadata } from "next";
import { AdminSettingsView } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Settings",
};

export default function AdminSettingsPage() {
  return <AdminSettingsView />;
}
