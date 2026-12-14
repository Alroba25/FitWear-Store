"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Container } from "@/components/ui";
import { ServiceUnavailableState } from "@/components/ui/error-state";
import { FullPageLoader } from "@/components/ui/fitwear-loader";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { buildLoginUrl } from "@/lib/auth-redirect";
import type { BackendUserRole } from "@/types/backend-dto";

export interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: BackendUserRole;
}

/**
 * Reusable client-side route guard for UX protection.
 * Backend `authenticate` + `authorizeRoles` middleware remains the actual security boundary.
 */
export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status, isAuthenticated, isInitialized, sessionError, refreshUser } =
    useAuth();

  const shouldRedirectToLogin =
    isInitialized && status === "unauthenticated" && !isAuthenticated;

  useEffect(() => {
    if (!shouldRedirectToLogin) return;
    router.replace(buildLoginUrl(pathname));
  }, [shouldRedirectToLogin, pathname, router]);

  if (!isInitialized) {
    return (
      <FullPageLoader
        label="Verifying Session"
        sublabel="Preparing your FitWear account..."
      />
    );
  }

  if (status === "error") {
    return (
      <ServiceUnavailableState
        title="Unable to Verify Session"
        description={
          sessionError ??
          "We could not reach the FitWear server to verify your session. Your sign-in status has not been cleared."
        }
        onRetry={() => refreshUser().then(() => undefined)}
        retryLabel="Retry Verification"
        showHomeAction
      />
    );
  }

  if (shouldRedirectToLogin || !user) {
    return (
      <FullPageLoader
        label="Redirecting to Sign In"
        sublabel="Taking you to the FitWear sign-in page..."
      />
    );
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <Container className="flex min-h-[65vh] items-center justify-center py-12">
        <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-border bg-surface p-6 text-center shadow-editorial-xs sm:p-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
            403 · Access Restricted
          </p>
          <h1 className="mt-2 font-display text-2xl font-medium text-heading">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            You are signed in as{" "}
            <span className="font-medium text-heading">{user.fullName}</span> (
            {user.role}), which does not have permission to view the FitWear
            Admin Dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/account"
              className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
            >
              Go to My Account
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-black transition-editorial hover:border-brand-black"
            >
              Return to Store
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  return <>{children}</>;
}
