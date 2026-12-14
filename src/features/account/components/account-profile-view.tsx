"use client";

import { Badge, SlideUp } from "@/components/ui";
import { AuthFormMessage, useAuth } from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";

export function AccountProfileView() {
  const { user } = useAuth();
  const { t } = useTranslation();

  if (!user) return null;

  return (
    <SlideUp className="space-y-6">
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-editorial-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <Badge variant="gold" dot>
              {user.role === "admin" ? "Administrator Profile" : "Verified Account"}
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
              {t("account.profileTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted">
              Your FitWear account details loaded from your active session.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <AuthFormMessage
            variant="info"
            title="Profile editing is not yet available"
            message="The FitWear Backend does not currently expose a remote profile update endpoint. Your profile is displayed read-only from your authenticated session until that endpoint is added."
          />

          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold tracking-[0.12em] uppercase text-subtle">
                {t("auth.fullName")}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-heading">
                {user.fullName}
              </dd>
            </div>
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold tracking-[0.12em] uppercase text-subtle">
                {t("auth.email")}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-heading">
                {user.email}
              </dd>
            </div>
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold tracking-[0.12em] uppercase text-subtle">
                {t("auth.phone")}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-heading">
                {user.phone}
              </dd>
            </div>
            <div className="rounded-[var(--radius-md)] border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold tracking-[0.12em] uppercase text-subtle">
                Member Since
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-heading">
                {user.memberSince}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </SlideUp>
  );
}
