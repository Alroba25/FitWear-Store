"use client";

import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Modal,
  Select,
  SlideUp,
} from "@/components/ui";
import {
  EGYPT_GOVERNORATES,
  EMPTY_SHIPPING_ADDRESS,
  validateShippingAddress,
} from "@/constants/egypt";
import { useSavedAddresses } from "@/features/account/hooks/use-account-store";
import type { SavedAddress } from "@/features/account/types/account";
import { useTranslation } from "@/providers/settings-provider";
import type { ShippingAddressErrors } from "@/types/checkout";

const GOVERNORATE_OPTIONS = EGYPT_GOVERNORATES.map((g) => ({
  label: g,
  value: g,
}));

interface AddressFormDraft {
  id: string | null;
  label: string;
  isDefault: boolean;
  fullName: string;
  phone: string;
  governorate: string;
  cityArea: string;
  streetAddress: string;
  buildingNumber: string;
  apartmentFloor: string;
  notes: string;
}

const INITIAL_DRAFT: AddressFormDraft = {
  id: null,
  label: "Home",
  isDefault: false,
  ...EMPTY_SHIPPING_ADDRESS,
};

export function AccountAddressesView() {
  const { t } = useTranslation();
  const {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  } = useSavedAddresses();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState<AddressFormDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<
    ShippingAddressErrors & { label?: string }
  >({});
  const [deleteTarget, setDeleteTarget] = useState<SavedAddress | null>(null);

  const openAddModal = () => {
    setDraft({
      ...INITIAL_DRAFT,
      isDefault: addresses.length === 0,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (address: SavedAddress) => {
    setDraft({
      id: address.id,
      label: address.label,
      isDefault: address.isDefault,
      fullName: address.fullName,
      phone: address.phone,
      governorate: address.governorate,
      cityArea: address.cityArea,
      streetAddress: address.streetAddress,
      buildingNumber: address.buildingNumber,
      apartmentFloor: address.apartmentFloor,
      notes: address.notes,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const handleFieldChange = (
    field: keyof AddressFormDraft,
    value: string | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof typeof next];
        return next;
      });
    }
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateShippingAddress(draft);
    const nextErrors: ShippingAddressErrors & { label?: string } = {
      fullName: validation.errors.fullName
        ? !draft.fullName.trim()
          ? t("validation.fullNameRequired")
          : t("validation.fullNameMin", { min: 3 })
        : undefined,
      phone: validation.errors.phone
        ? !draft.phone.trim()
          ? t("validation.phoneRequired")
          : t("validation.phoneInvalid")
        : undefined,
      governorate: validation.errors.governorate
        ? t("validation.governorateRequired")
        : undefined,
      cityArea: validation.errors.cityArea
        ? t("validation.cityRequired")
        : undefined,
      streetAddress: validation.errors.streetAddress
        ? t("validation.streetRequired")
        : undefined,
      buildingNumber: validation.errors.buildingNumber
        ? t("validation.buildingRequired")
        : undefined,
    };
    if (!draft.label.trim()) {
      nextErrors.label = t("validation.addressLabelRequired");
    }

    const filteredErrors = Object.fromEntries(
      Object.entries(nextErrors).filter(([, v]) => Boolean(v)),
    ) as ShippingAddressErrors & { label?: string };

    if (Object.keys(filteredErrors).length > 0) {
      setErrors(filteredErrors);
      return;
    }

    const payload = {
      label: draft.label.trim(),
      isDefault: draft.isDefault,
      fullName: draft.fullName.trim(),
      phone: draft.phone.trim(),
      governorate: draft.governorate,
      cityArea: draft.cityArea.trim(),
      streetAddress: draft.streetAddress.trim(),
      buildingNumber: draft.buildingNumber.trim(),
      apartmentFloor: draft.apartmentFloor.trim(),
      notes: draft.notes.trim(),
    };

    if (draft.id) {
      updateAddress({ id: draft.id, ...payload });
    } else {
      addAddress(payload);
    }

    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteAddress(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <SlideUp className="space-y-6">
      <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-editorial-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <Badge variant="gold" dot>
              Egypt Delivery Book
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
              {t("account.addressesTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {t("account.addresses.desc")}
            </p>
          </div>

          <Button variant="primary" size="sm" onClick={openAddModal}>
            {t("account.addresses.addNew")}
          </Button>
        </div>

        {addresses.length === 0 ? (
          <div className="mt-6 rounded-[var(--radius-md)] border border-border bg-background px-6 py-12 text-center">
            <p className="font-display text-xl font-medium text-heading">
              {t("account.addresses.emptyTitle")}
            </p>
            <p className="mt-2 text-sm text-muted">
              {t("account.addresses.emptyDesc")}
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={openAddModal}
              className="mt-5"
            >
              {t("account.addresses.addNew")}
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address.id}
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-border bg-background p-5 transition-editorial hover:border-border-strong"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold tracking-[0.06em] uppercase text-heading">
                      {address.label}
                    </h2>
                    {address.isDefault ? (
                      <Badge variant="gold" size="sm" dot>
                        {t("account.addresses.defaultBadge")}
                      </Badge>
                    ) : null}
                  </div>

                  <p className="mt-3 text-sm font-medium text-heading">
                    {address.fullName}
                  </p>
                  <p className="text-xs text-muted">{address.phone}</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground">
                    {address.streetAddress}, {address.buildingNumber}
                    {address.apartmentFloor
                      ? `, ${address.apartmentFloor}`
                      : ""}
                    <br />
                    {address.cityArea}, {address.governorate}, Egypt
                  </p>
                  {address.notes ? (
                    <p className="mt-2 text-xs text-muted">
                      Note: {address.notes}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => openEditModal(address)}
                    className="font-medium text-heading underline-offset-4 hover:text-brand-gold hover:underline cursor-pointer"
                  >
                    {t("common.edit")}
                  </button>
                  {!address.isDefault ? (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(address.id)}
                      className="font-medium text-muted underline-offset-4 hover:text-heading hover:underline cursor-pointer"
                    >
                      {t("account.addresses.setDefault")}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(address)}
                    className="ms-auto font-medium text-muted underline-offset-4 hover:text-danger hover:underline cursor-pointer"
                  >
                    {t("common.delete")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Add / Edit Address Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={
          draft.id
            ? t("account.addresses.modalEditTitle")
            : t("account.addresses.modalAddTitle")
        }
        description={t("account.addresses.desc")}
        size="lg"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("account.addresses.labelField")}
              required
              placeholder={t("account.addresses.labelField")}
              value={draft.label}
              onChange={(e) => handleFieldChange("label", e.target.value)}
              error={errors.label}
            />
            <Input
              label={t("checkout.fullName")}
              required
              value={draft.fullName}
              onChange={(e) => handleFieldChange("fullName", e.target.value)}
              error={errors.fullName}
            />
            <Input
              label={t("checkout.phone")}
              type="tel"
              required
              placeholder="01012345678"
              value={draft.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              error={errors.phone}
            />
            <Select
              label={t("checkout.governorate")}
              required
              placeholder={t("checkout.governorate")}
              options={GOVERNORATE_OPTIONS}
              value={draft.governorate}
              onChange={(e) => handleFieldChange("governorate", e.target.value)}
              error={errors.governorate}
            />
            <Input
              label={t("checkout.cityArea")}
              required
              value={draft.cityArea}
              onChange={(e) => handleFieldChange("cityArea", e.target.value)}
              error={errors.cityArea}
            />
            <Input
              label={t("checkout.building")}
              required
              value={draft.buildingNumber}
              onChange={(e) =>
                handleFieldChange("buildingNumber", e.target.value)
              }
              error={errors.buildingNumber}
            />
            <Input
              label={t("checkout.street")}
              required
              value={draft.streetAddress}
              onChange={(e) =>
                handleFieldChange("streetAddress", e.target.value)
              }
              error={errors.streetAddress}
              containerClassName="sm:col-span-2"
            />
            <Input
              label={t("checkout.apartment")}
              value={draft.apartmentFloor}
              onChange={(e) =>
                handleFieldChange("apartmentFloor", e.target.value)
              }
            />
            <Input
              label={t("checkout.notes")}
              value={draft.notes}
              onChange={(e) => handleFieldChange("notes", e.target.value)}
            />
          </div>

          <Checkbox
            label={t("account.addresses.makeDefault")}
            checked={draft.isDefault}
            onChange={(e) => handleFieldChange("isDefault", e.target.checked)}
          />

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFormOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary">
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={t("account.addresses.deleteTitle")}
        description={t("account.addresses.deleteConfirm")}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t("common.cancel")}
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              {t("common.delete")}
            </Button>
          </>
        }
      >
        {deleteTarget ? (
          <div className="rounded-[var(--radius-sm)] border border-border bg-background p-3.5 text-xs text-muted">
            <p className="font-semibold text-heading">{deleteTarget.label}</p>
            <p className="mt-1">
              {deleteTarget.streetAddress}, {deleteTarget.buildingNumber},{" "}
              {deleteTarget.cityArea}, {deleteTarget.governorate}
            </p>
          </div>
        ) : null}
      </Modal>
    </SlideUp>
  );
}
