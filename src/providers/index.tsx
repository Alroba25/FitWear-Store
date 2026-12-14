"use client";

import { Suspense, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { EDITORIAL_EASE, MOTION_DURATION } from "@/lib/animations";
import { AuthProvider } from "@/providers/auth-provider";
import { CartProvider } from "@/providers/cart-provider";
import { NotificationProvider } from "@/providers/notification-provider";
import { SettingsProvider } from "@/providers/settings-provider";
import { SocketProvider } from "@/providers/socket-provider";
import { ToastProvider } from "@/providers/toast-provider";
import { WishlistProvider } from "@/providers/wishlist-provider";

const CustomCursor = dynamic(
  () =>
    import("@/components/ui/custom-cursor").then((mod) => mod.CustomCursor),
  { ssr: false },
);

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Root client providers composition.
 * - Globally respects `prefers-reduced-motion` via Framer Motion's MotionConfig.
 * - Provides centralized Language (EN/AR + RTL), Theme (Light/Dark/System), Logo, and Notification preferences.
 * - Provides global Toast notifications across Storefront & Admin.
 * - Hydrates authentication state via HttpOnly cookies (`GET /me`).
 * - Provides centralized Shopping Cart and Wishlist state.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: MOTION_DURATION.base, ease: EDITORIAL_EASE }}
    >
      <SettingsProvider>
        <ToastProvider>
          <AuthProvider>
            <SocketProvider>
              <NotificationProvider>
                <WishlistProvider>
                  <CartProvider>
                    {children}
                    <Suspense fallback={null}>
                      <CustomCursor />
                    </Suspense>
                  </CartProvider>
                </WishlistProvider>
              </NotificationProvider>
            </SocketProvider>
          </AuthProvider>
        </ToastProvider>
      </SettingsProvider>
    </MotionConfig>
  );
}
