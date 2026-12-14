import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/features/admin";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | FitWear Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
