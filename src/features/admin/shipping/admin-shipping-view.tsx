"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, Input, Modal, Select, Skeleton } from "@/components/ui";
import { EGYPT_GOVERNORATES } from "@/constants/egypt";
import { formatEgp } from "@/constants/homepage";
import {
  AdminConfirmDialog,
  AdminDataTable,
  AdminEmptyState,
  AdminPageHeader,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import type { AdaptedShippingZone } from "@/lib/adapters/shipping.adapter";
import {
  createAdminShippingZone,
  deleteAdminShippingZone,
  fetchAdminShippingZones,
  updateAdminShippingZone,
} from "@/services/admin-shipping.service";
import { clearShippingZonesCache } from "@/services/shipping.service";
import { isApiError } from "@/types/api";

const GOV_OPTIONS = EGYPT_GOVERNORATES.map((g) => ({ label: g, value: g }));

export function AdminShippingView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const activeUserId = user?.id ?? null;

  const [refreshToken, setRefreshToken] = useState(0);
  const requestKey = activeUserId ? `${activeUserId}::${refreshToken}` : "";
  const [loadState, setLoadState] = useState<{
    key: string;
    zones: AdaptedShippingZone[];
    error: string | null;
  }>({ key: "", zones: [], error: null });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [governorate, setGovernorate] = useState("Cairo");
  const [costEgp, setCostEgp] = useState("75");
  const [estimatedDelivery, setEstimatedDelivery] =
    useState("2–3 Business Days");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isMutatingId, setIsMutatingId] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdaptedShippingZone | null>(
    null,
  );

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchAdminShippingZones(controller.signal)
      .then((zones) => {
        if (controller.signal.aborted) return;
        setLoadState({ key: requestKey, zones, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          zones: [],
          error: isApiError(error)
            ? error.message
            : "Unable to load shipping zones from the Backend.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const zones = loadState.key === requestKey ? loadState.zones : [];
  const loadError = loadState.key === requestKey ? loadState.error : null;

  const openCreate = () => {
    setEditingId(null);
    setGovernorate("Cairo");
    setCostEgp("75");
    setEstimatedDelivery("2–3 Business Days");
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (zone: AdaptedShippingZone) => {
    setEditingId(zone.id);
    setGovernorate(zone.governorate);
    setCostEgp(String(zone.costEgp));
    setEstimatedDelivery(zone.estimatedDelivery);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const parsedCost = Number(costEgp);
    if (!governorate.trim()) {
      setFormError(t("validation.governorateRequired"));
      return;
    }
    if (!Number.isFinite(parsedCost) || parsedCost < 0) {
      setFormError(t("validation.shippingCostInvalid"));
      return;
    }
    if (estimatedDelivery.trim().length < 2) {
      setFormError(t("validation.estimatedDeliveryRequired"));
      return;
    }

    setIsSaving(true);
    setFormError(null);
    setActionBanner(null);

    try {
      if (editingId) {
        const updated = await updateAdminShippingZone(editingId, {
          governorate,
          costEgp: parsedCost,
          estimatedDelivery: estimatedDelivery.trim(),
        });
        toast.success(`Updated shipping zone "${updated.governorate}".`, {
          title: "Shipping Zone Saved",
          dedupeKey: `admin-ship-update-${updated.id}`,
        });
        setActionBanner({
          variant: "success",
          message: `Updated shipping zone "${updated.governorate}".`,
        });
      } else {
        const created = await createAdminShippingZone({
          governorate,
          costEgp: parsedCost,
          estimatedDelivery: estimatedDelivery.trim(),
          status: "active",
        });
        toast.success(`Created shipping zone "${created.governorate}".`, {
          title: "Shipping Zone Created",
          dedupeKey: `admin-ship-create-${created.id}`,
        });
        setActionBanner({
          variant: "success",
          message: `Created shipping zone "${created.governorate}".`,
        });
      }
      clearShippingZonesCache();
      setModalOpen(false);
      setRefreshToken((t) => t + 1);
    } catch (error) {
      toast.apiError(
        error,
        "Unable to save shipping zone. Please try again.",
        { dedupeKey: "admin-ship-save-err" },
      );
      setFormError(
        isApiError(error)
          ? error.message
          : "Unable to save shipping zone. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStatus = async (zone: AdaptedShippingZone) => {
    if (isMutatingId) return;
    setIsMutatingId(zone.id);
    setActionBanner(null);

    try {
      const nextStatus = zone.status === "active" ? "inactive" : "active";
      await updateAdminShippingZone(zone.id, { status: nextStatus });
      clearShippingZonesCache();
      toast.success(`"${zone.governorate}" marked as ${nextStatus}.`, {
        title: "Status Updated",
        dedupeKey: `admin-ship-status-${zone.id}`,
      });
      setActionBanner({
        variant: "success",
        message: `"${zone.governorate}" marked as ${nextStatus}.`,
      });
      setRefreshToken((t) => t + 1);
    } catch (error) {
      toast.apiError(error, "Unable to update shipping zone status.", {
        dedupeKey: `admin-ship-status-err-${zone.id}`,
      });
      setActionBanner({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to update shipping zone status.",
      });
    } finally {
      setIsMutatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || isMutatingId) return;
    const target = deleteTarget;
    setIsMutatingId(target.id);
    setActionBanner(null);

    try {
      await deleteAdminShippingZone(target.id);
      clearShippingZonesCache();
      setDeleteTarget(null);
      toast.success(
        t("toast.shippingDeletedMsg", { name: target.governorate }),
        {
          title: t("toast.shippingDeletedTitle"),
          dedupeKey: `admin-ship-del-${target.id}`,
        },
      );
      setActionBanner({
        variant: "success",
        message: `Deleted shipping zone "${target.governorate}".`,
      });
      setRefreshToken((t) => t + 1);
    } catch (error) {
      setDeleteTarget(null);
      toast.apiError(error, "Unable to delete shipping zone.", {
        dedupeKey: `admin-ship-del-err-${target.id}`,
      });
      setActionBanner({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to delete shipping zone.",
      });
    } finally {
      setIsMutatingId(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={t("admin.shippingTitle")}
        description="Manage live Egyptian governorate delivery rates and timeframes connected to Checkout."
        actions={
          <Button variant="primary" size="sm" onClick={openCreate}>
            {t("admin.shipping.addBtn")}
          </Button>
        }
      />

      {actionBanner ? (
        <div
          role={actionBanner.variant === "error" ? "alert" : "status"}
          className={
            actionBanner.variant === "error"
              ? "mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-medium text-danger"
              : "mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-brand-gold/40 bg-accent-soft px-4 py-3 text-xs font-medium text-heading"
          }
        >
          <span>{actionBanner.message}</span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="cursor-pointer"
          >
            ✕
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-6 text-center"
        >
          <p className="text-sm font-medium text-danger">{loadError}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setRefreshToken((t) => t + 1)}
          >
            Retry
          </Button>
        </div>
      ) : zones.length === 0 ? (
        <AdminEmptyState
          title="No shipping zones configured"
          description="Add your first Egyptian governorate shipping zone so customers can complete checkout."
        />
      ) : (
        <AdminDataTable>
          <table className="w-full min-w-[40rem] text-start text-xs">
            <thead className="border-b border-border bg-background text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">{t("admin.col.governorate")}</th>
                <th className="px-4 py-3">{t("admin.col.shippingCost")}</th>
                <th className="px-4 py-3">{t("admin.col.estimatedDelivery")}</th>
                <th className="px-4 py-3">{t("admin.col.status")}</th>
                <th className="px-4 py-3 text-end">{t("admin.col.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {zones.map((zone) => {
                const busy = isMutatingId === zone.id;
                return (
                  <tr
                    key={zone.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-4 py-3 font-medium text-heading">
                      {zone.governorate}
                    </td>
                    <td className="px-4 py-3 font-semibold text-heading">
                      {formatEgp(zone.costEgp)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {zone.estimatedDelivery}
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={zone.status} />
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openEdit(zone)}
                          className="font-medium text-heading hover:text-brand-gold disabled:opacity-40 cursor-pointer"
                        >
                          {t("common.edit")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void toggleStatus(zone)}
                          className="font-medium text-muted hover:text-heading disabled:opacity-40 cursor-pointer"
                        >
                          {zone.status === "active"
                            ? t("common.inactive")
                            : t("common.active")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setDeleteTarget(zone)}
                          className="font-medium text-muted hover:text-danger disabled:opacity-40 cursor-pointer"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </AdminDataTable>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!isSaving) setModalOpen(false);
        }}
        title={
          editingId
            ? t("admin.shipping.editTitle")
            : t("admin.shipping.createTitle")
        }
        size="sm"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {formError ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {formError}
            </p>
          ) : null}

          <Select
            label={t("checkout.governorate")}
            required
            value={governorate}
            onChange={(e) => setGovernorate(e.target.value)}
            options={GOV_OPTIONS}
          />
          <Input
            label={t("admin.shipping.costLabel")}
            type="number"
            min={0}
            required
            value={costEgp}
            onChange={(e) => setCostEgp(e.target.value)}
          />
          <Input
            label={t("admin.shipping.estimateLabel")}
            required
            placeholder="2–3 Business Days"
            value={estimatedDelivery}
            onChange={(e) => setEstimatedDelivery(e.target.value)}
          />

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => setModalOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSaving}
              loadingText={t("common.loading")}
            >
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title={t("admin.shipping.deleteTitle")}
        description={
          deleteTarget
            ? `${deleteTarget.governorate}`
            : ""
        }
        confirmLabel={t("common.delete")}
      />
    </div>
  );
}
