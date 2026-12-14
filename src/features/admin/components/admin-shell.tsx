"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PageTransition } from "@/components/ui";
import { AuthGuard } from "@/features/auth";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { cn } from "@/lib/cn";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AuthGuard requiredRole="admin">
      <div className="min-h-screen bg-background text-foreground">
        <AdminSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div
          className={cn(
            "flex min-h-screen flex-col transition-[padding] duration-250 ease-out",
            sidebarCollapsed ? "lg:ps-20" : "lg:ps-64",
          )}
        >
          <AdminHeader onOpenMobileSidebar={() => setMobileOpen(true)} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <PageTransition key={pathname}>{children}</PageTransition>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
