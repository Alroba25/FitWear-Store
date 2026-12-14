"use client";

import { useState, type FormEvent } from "react";
import { Button, Input, Modal, Select } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import {
  AdminConfirmDialog,
  AdminDataTable,
  AdminPageHeader,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { useAdminPromotions } from "@/features/admin/hooks/use-admin-store";
import { useTranslation } from "@/providers/settings-provider";
import type { AdminPromotion } from "@/features/admin/types/admin";

const TYPE_OPTIONS = [
  { label: "Percentage (%)", value: "percentage" },
  { label: "Fixed Amount (EGP)", value: "fixed" },
];

export function AdminPromotionsView() {
  const { t } = useTranslation();
  const { promotions, setPromotions } = useAdminPromotions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage",
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderEgp, setMinOrderEgp] = useState("0");
  const [usageLimit, setUsageLimit] = useState("200");
  const [startDate, setStartDate] = useState("2026-12-01");
  const [endDate, setEndDate] = useState("2027-01-31");
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPromotion | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setCode("");
    setDiscountType("percentage");
    setDiscountValue("10");
    setMinOrderEgp("0");
    setUsageLimit("200");
    setStartDate("2026-12-01");
    setEndDate("2027-01-31");
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (promo: AdminPromotion) => {
    setEditingId(promo.id);
    setCode(promo.code);
    setDiscountType(promo.discountType);
    setDiscountValue(String(promo.discountValue));
    setMinOrderEgp(String(promo.minOrderEgp));
    setUsageLimit(String(promo.usageLimit));
    setStartDate(promo.startDate);
    setEndDate(promo.endDate);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const val = Number(discountValue);
    if (!cleanCode || cleanCode.length < 3) {
      setError("Promo code must be at least 3 characters.");
      return;
    }
    if (!Number.isFinite(val) || val <= 0) {
      setError("Discount value must be greater than 0.");
      return;
    }
    if (discountType === "percentage" && val > 90) {
      setError("Percentage discount cannot exceed 90%.");
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError("End date must be on or after the start date.");
      return;
    }

    if (editingId) {
      setPromotions((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                code: cleanCode,
                discountType,
                discountValue: val,
                minOrderEgp: Math.max(0, Number(minOrderEgp) || 0),
                usageLimit: Math.max(1, Number(usageLimit) || 1),
                startDate,
                endDate,
              }
            : p,
        ),
      );
    } else {
      const next: AdminPromotion = {
        id: `promo-${Date.now()}`,
        code: cleanCode,
        discountType,
        discountValue: val,
        minOrderEgp: Math.max(0, Number(minOrderEgp) || 0),
        usageLimit: Math.max(1, Number(usageLimit) || 1),
        usedCount: 0,
        startDate,
        endDate,
        status: "active",
      };
      setPromotions((prev) => [next, ...prev]);
    }
    setModalOpen(false);
  };

  const toggleStatus = (id: string) => {
    setPromotions((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "active" ? "inactive" : "active" }
          : p,
      ),
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setPromotions((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div>
      <AdminPageHeader
        title={t("admin.promotionsTitle")}
        description="Manage demo promotional codes. This admin module is separate from storefront Cart calculations until Backend integration."
        actions={
          <Button variant="primary" size="sm" onClick={openCreate}>
            + Create Promotion
          </Button>
        }
      />

      <AdminDataTable>
        <table className="w-full min-w-[50rem] text-start text-xs">
          <thead className="border-b border-border bg-background text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Expires</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {promotions.map((promo) => (
              <tr
                key={promo.id}
                className="transition-colors hover:bg-background/60"
              >
                <td className="px-4 py-3 font-mono font-semibold text-heading">
                  {promo.code}
                </td>
                <td className="px-4 py-3 capitalize text-muted">
                  {promo.discountType}
                </td>
                <td className="px-4 py-3 font-semibold text-heading">
                  {promo.discountType === "percentage"
                    ? `${promo.discountValue}%`
                    : formatEgp(promo.discountValue)}
                </td>
                <td className="px-4 py-3 text-foreground">
                  {promo.minOrderEgp > 0 ? formatEgp(promo.minOrderEgp) : "None"}
                </td>
                <td className="px-4 py-3 text-muted">
                  {promo.usedCount} / {promo.usageLimit}
                </td>
                <td className="px-4 py-3 text-muted">{promo.endDate}</td>
                <td className="px-4 py-3">
                  <AdminStatusBadge status={promo.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(promo)}
                      className="font-medium text-heading hover:text-brand-gold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStatus(promo.id)}
                      className="font-medium text-muted hover:text-heading cursor-pointer"
                    >
                      {promo.status === "active" ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(promo)}
                      className="font-medium text-muted hover:text-danger cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminDataTable>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Promotion" : "Create Promotion"}
        size="md"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {error ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Promotion Code"
              required
              placeholder="e.g. WINTER15"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <Select
              label="Discount Type"
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percentage" | "fixed")
              }
              options={TYPE_OPTIONS}
            />
            <Input
              label={
                discountType === "percentage"
                  ? "Discount (%)"
                  : "Discount (EGP)"
              }
              type="number"
              min={1}
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
            />
            <Input
              label="Minimum Order (EGP)"
              type="number"
              min={0}
              value={minOrderEgp}
              onChange={(e) => setMinOrderEgp(e.target.value)}
            />
            <Input
              label="Usage Limit"
              type="number"
              min={1}
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
            />
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="Expiration Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              containerClassName="sm:col-span-2"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingId ? "Save Promotion" : "Create Promotion"}
            </Button>
          </div>
        </form>
      </Modal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Promotion"
        description={
          deleteTarget
            ? `Remove promotion code "${deleteTarget.code}" from local admin demo records?`
            : ""
        }
        confirmLabel="Delete Promotion"
      />
    </div>
  );
}
