"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Card,
  Input,
  ServiceUnavailableState,
  Skeleton,
} from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import { SupportPageShell } from "@/features/support/components/support-page-shell";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import {
  clearShippingZonesCache,
  getPublicShippingZones,
} from "@/services/shipping.service";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";
import { isApiError } from "@/types/api";

const EMPTY_ZONES: AdaptedShippingZone[] = [];

const DELIVERY_STEPS: {
  step: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
}[] = [
  {
    step: "01",
    titleKey: "support.shipping.step1Title",
    descKey: "support.shipping.step1Desc",
  },
  {
    step: "02",
    titleKey: "support.shipping.step2Title",
    descKey: "support.shipping.step2Desc",
  },
  {
    step: "03",
    titleKey: "support.shipping.step3Title",
    descKey: "support.shipping.step3Desc",
  },
  {
    step: "04",
    titleKey: "support.shipping.step4Title",
    descKey: "support.shipping.step4Desc",
  },
];

export function ShippingView() {
  const { t } = useTranslation();
  const [retryToken, setRetryToken] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [state, setState] = useState<{
    token: number;
    zones: AdaptedShippingZone[];
    errorMessage: string | null;
  }>({
    token: -1,
    zones: [],
    errorMessage: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    getPublicShippingZones({
      forceRefresh: retryToken > 0,
      signal: controller.signal,
    })
      .then((zones) => {
        if (controller.signal.aborted) return;
        const sorted = [...zones].sort((a, b) =>
          a.governorate.localeCompare(b.governorate),
        );
        setState({
          token: retryToken,
          zones: sorted,
          errorMessage: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          token: retryToken,
          zones: [],
          errorMessage: isApiError(error)
            ? error.message
            : "Unable to load live shipping zones right now.",
        });
      });

    return () => controller.abort();
  }, [retryToken]);

  const isLoading = state.token !== retryToken;
  const zones = state.token === retryToken ? state.zones : EMPTY_ZONES;
  const errorMessage = state.token === retryToken ? state.errorMessage : null;

  const filteredZones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return zones;
    return zones.filter(
      (zone) =>
        zone.governorate.toLowerCase().includes(q) ||
        zone.estimatedDelivery.toLowerCase().includes(q),
    );
  }, [zones, searchQuery]);

  const handleRetry = () => {
    clearShippingZonesCache();
    setRetryToken((t) => t + 1);
  };

  return (
    <SupportPageShell
      currentPath="/shipping"
      breadcrumbLabel={t("support.shipping.title")}
      eyebrow={t("support.shipping.eyebrow")}
      title={t("support.shipping.title")}
      description={t("support.shipping.desc")}
    >
      <div className="space-y-12">
        {/* How Delivery Works */}
        <section aria-labelledby="delivery-process-heading">
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              {t("support.shipping.eyebrow")}
            </p>
            <h2
              id="delivery-process-heading"
              className="mt-1.5 font-display text-2xl font-medium text-heading"
            >
              {t("support.shipping.howItWorks")}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DELIVERY_STEPS.map((item) => (
              <Card key={item.step} variant="default" padding="md">
                <span className="text-xs font-semibold tracking-[0.2em] text-brand-gold">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-lg font-medium text-heading">
                  {t(item.titleKey)}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {t(item.descKey)}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Live Shipping Zones from GET /shipping */}
        <section aria-labelledby="shipping-zones-heading">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
                  {t("support.shipping.eyebrow")}
                </p>
                <Badge variant="gold" size="sm">
                  {t("support.shipping.liveBadge")}
                </Badge>
              </div>
              <h2
                id="shipping-zones-heading"
                className="mt-1.5 font-display text-2xl font-medium text-heading"
              >
                {t("support.shipping.liveRates")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {t("support.shipping.desc")}
              </p>
            </div>

            {!isLoading && !errorMessage && zones.length > 0 ? (
              <div className="w-full sm:w-64">
                <Input
                  type="search"
                  size="sm"
                  aria-label={t("support.shipping.searchGov")}
                  placeholder={t("support.shipping.searchGov")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          {isLoading ? (
            <div aria-busy="true" className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton
                  key={idx}
                  className="h-14 w-full rounded-[var(--radius-md)]"
                />
              ))}
            </div>
          ) : errorMessage ? (
            <ServiceUnavailableState
              compact
              title="Unable to Load Shipping Rates"
              description={errorMessage}
              onRetry={handleRetry}
              retryLabel="Retry Loading Rates"
              showHomeAction={false}
            />
          ) : zones.length === 0 ? (
            <Card variant="default" padding="lg" className="text-center">
              <p className="font-display text-xl font-medium text-heading">
                {t("support.shipping.noZonesTitle")}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                {t("support.shipping.noZonesDesc")}
              </p>
            </Card>
          ) : filteredZones.length === 0 ? (
            <Card variant="default" padding="lg" className="text-center">
              <p className="font-display text-lg font-medium text-heading">
                No governorates match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-3 text-xs font-semibold tracking-[0.1em] uppercase text-brand-black underline underline-offset-4 hover:text-brand-gold cursor-pointer"
              >
                Clear Search
              </button>
            </Card>
          ) : (
            <Card variant="elevated" padding="none">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-start text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle/75 text-[11px] font-semibold tracking-[0.12em] uppercase text-muted">
                      <th scope="col" className="px-5 py-3.5">
                        {t("support.shipping.colGovernorate")}
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        {t("support.shipping.colCost")}
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        {t("support.shipping.colEstimate")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/80">
                    {filteredZones.map((zone) => (
                      <tr
                        key={zone.id}
                        className="transition-editorial hover:bg-surface-subtle/40"
                      >
                        <td className="px-5 py-3.5 font-medium text-heading">
                          {zone.governorate}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-brand-black">
                          {formatEgp(zone.costEgp)}
                        </td>
                        <td className="px-5 py-3.5 text-muted">
                          {zone.estimatedDelivery.trim()
                            ? zone.estimatedDelivery
                            : t("support.shipping.confirmedAtCheckout")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </section>

        {/* Checkout CTA */}
        <Card
          variant="warm"
          padding="md"
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold">
              {t("support.shipping.readyTitle")}
            </p>
            <p className="mt-1 text-sm text-heading">
              {t("support.shipping.readyDesc")}
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
          >
            {t("common.exploreShop")}
          </Link>
        </Card>
      </div>
    </SupportPageShell>
  );
}
