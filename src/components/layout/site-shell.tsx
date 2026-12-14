"use client";

import { Suspense, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const CartDrawer = dynamic(
  () =>
    import("@/features/cart/components/cart-drawer").then(
      (mod) => mod.CartDrawer,
    ),
  { ssr: false },
);

export interface SiteShellProps {
  children: ReactNode;
}

/**
 * Global storefront layout shell (Announcement Bar + Smart Navbar + Main + Footer).
 * Internal `/design-system` preview and `/admin` dashboard render with their own layouts.
 */
export function SiteShell({ children }: SiteShellProps) {
  const pathname = usePathname();
  const isStandaloneLayout =
    pathname?.startsWith("/design-system") || pathname?.startsWith("/admin");

  if (isStandaloneLayout) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
      <Suspense fallback={null}>
        <CartDrawer />
      </Suspense>
    </div>
  );
}
