"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { Button, Input, Select, Skeleton } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import { useTranslation } from "@/providers/settings-provider";
import type {
  ShippingAddress,
  ShippingAddressErrors,
} from "@/types/checkout";

export interface ShippingAddressStepProps {
  address: ShippingAddress;
  errors: ShippingAddressErrors;
  shippingZones: AdaptedShippingZone[];
  selectedZone: AdaptedShippingZone | null;
  isLoadingZones: boolean;
  zonesError: string | null;
  onRetryZones: () => void;
  onChange: (field: keyof ShippingAddress, value: string) => void;
  onNext: () => void;
}

export function ShippingAddressStep({
  address,
  errors,
  shippingZones,
  selectedZone,
  isLoadingZones,
  zonesError,
  onRetryZones,
  onChange,
  onNext,
}: ShippingAddressStepProps) {
  const { t } = useTranslation();
  const governorateOptions = shippingZones.map((zone) => ({
    label: `${zone.governorate} — ${formatEgp(zone.costEgp)}`,
    value: zone.governorate,
  }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-editorial-xs sm:p-7"
    >
      <div className="border-b border-border pb-4">
        <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
          Step 1 of 3
        </p>
        <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-heading">
          {t("checkout.step1")}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Enter your delivery details within Egypt. Fields marked with{" "}
          <span className="text-brand-gold">*</span> are required.
        </p>
      </div>

      {zonesError ? (
        <div
          role="alert"
          className="mt-5 flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-4 sm:flex-row sm:items-center"
        >
          <p className="text-xs font-medium text-danger">{zonesError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetryZones}
            className="shrink-0"
          >
            {t("common.retry")}
          </Button>
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Input
          label={t("checkout.fullName")}
          name="fullName"
          autoComplete="name"
          required
          placeholder={t("checkout.fullName")}
          value={address.fullName}
          onChange={(e) => onChange("fullName", e.target.value)}
          error={errors.fullName}
        />

        <Input
          label={t("checkout.phone")}
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          placeholder="01012345678"
          helperText="010, 011, 012, 015"
          value={address.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          error={errors.phone}
        />

        <div className="flex flex-col gap-1.5">
          {isLoadingZones ? (
            <div className="space-y-1.5">
              <span className="text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal">
                {t("checkout.governorate")} *
              </span>
              <Skeleton className="h-11 w-full rounded-[var(--radius-sm)]" />
            </div>
          ) : (
            <Select
              label={t("checkout.governorate")}
              name="governorate"
              required
              disabled={shippingZones.length === 0}
              placeholder={t("checkout.governorate")}
              options={governorateOptions}
              value={address.governorate}
              onChange={(e) => onChange("governorate", e.target.value)}
              error={errors.governorate}
            />
          )}
          {selectedZone ? (
            <p className="text-[11px] text-muted">
              {t("checkout.shippingCost")}:{" "}
              <strong className="text-heading">
                {formatEgp(selectedZone.costEgp)}
              </strong>
              {selectedZone.estimatedDelivery
                ? ` · ${selectedZone.estimatedDelivery}`
                : ""}
            </p>
          ) : null}
        </div>

        <Input
          label={t("checkout.cityArea")}
          name="cityArea"
          autoComplete="address-level2"
          required
          placeholder={t("checkout.cityArea")}
          value={address.cityArea}
          onChange={(e) => onChange("cityArea", e.target.value)}
          error={errors.cityArea}
        />

        <Input
          label={t("checkout.street")}
          name="streetAddress"
          autoComplete="street-address"
          required
          placeholder={t("checkout.street")}
          value={address.streetAddress}
          onChange={(e) => onChange("streetAddress", e.target.value)}
          error={errors.streetAddress}
          containerClassName="sm:col-span-2"
        />

        <Input
          label={t("checkout.building")}
          name="buildingNumber"
          required
          placeholder={t("checkout.building")}
          value={address.buildingNumber}
          onChange={(e) => onChange("buildingNumber", e.target.value)}
          error={errors.buildingNumber}
        />

        <Input
          label={t("checkout.apartment")}
          name="apartmentFloor"
          placeholder={t("checkout.apartment")}
          value={address.apartmentFloor}
          onChange={(e) => onChange("apartmentFloor", e.target.value)}
          error={errors.apartmentFloor}
        />

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="checkout-notes"
            className="text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal"
          >
            {t("checkout.notes")}
          </label>
          <textarea
            id="checkout-notes"
            name="notes"
            rows={3}
            placeholder={t("checkout.notes")}
            value={address.notes}
            onChange={(e) => onChange("notes", e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-brand-black placeholder:text-subtle transition-editorial hover:border-brand-charcoal/40 focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/cart"
          className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          {t("checkout.back")}
        </Link>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isLoadingZones || shippingZones.length === 0}
          className="w-full sm:w-auto"
        >
          {t("checkout.continue")}
        </Button>
      </div>
    </form>
  );
}
