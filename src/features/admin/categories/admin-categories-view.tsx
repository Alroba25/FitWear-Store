"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { Button, Input, Modal, Select, Skeleton } from "@/components/ui";
import {
  AdminConfirmDialog,
  AdminDataTable,
  AdminEmptyState,
  AdminFilters,
  AdminPageHeader,
  AdminSearch,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import type { AdaptedCategory } from "@/lib/adapters/category.adapter";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from "@/services/admin-category.service";
import { clearAdminAnalyticsCache } from "@/services/admin-analytics.service";
import { clearCategoryCache } from "@/services/category.service";
import { isApiError } from "@/types/api";

function isDescendant(
  categories: readonly AdaptedCategory[],
  candidateParentId: string,
  targetId: string,
): boolean {
  let cursor: string | null = candidateParentId;
  const visited = new Set<string>();
  while (cursor) {
    if (cursor === targetId) return true;
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    const found = categories.find((c) => c.id === cursor);
    cursor = found?.parentId ?? null;
  }
  return false;
}

export function AdminCategoriesView() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
  const activeUserId = user?.id ?? null;

  const [refreshToken, setRefreshToken] = useState(0);
  const requestKey = activeUserId ? `${activeUserId}::${refreshToken}` : "";
  const [loadState, setLoadState] = useState<{
    key: string;
    categories: AdaptedCategory[];
    error: string | null;
  }>({ key: "", categories: [], error: null });

  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [image, setImage] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdaptedCategory | null>(null);
  const [banner, setBanner] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchAdminCategories(controller.signal)
      .then((categories) => {
        if (controller.signal.aborted) return;
        setLoadState({ key: requestKey, categories, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          categories: [],
          error: isApiError(error)
            ? error.message
            : "Unable to load categories from the Backend.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const categories = useMemo(
    () => (loadState.key === requestKey ? loadState.categories : []),
    [loadState.key, loadState.categories, requestKey],
  );
  const loadError = loadState.key === requestKey ? loadState.error : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
    );
  }, [categories, query]);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setParentId("");
    setImage("");
    setSortOrder("0");
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEdit = (cat: AdaptedCategory) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
    setParentId(cat.parentId ?? "");
    setImage(cat.image);
    setSortOrder(String(cat.sortOrder));
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    if (name.trim().length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }

    const chosenParent = parentId || null;
    if (editingId && chosenParent) {
      if (chosenParent === editingId) {
        setFormError("A category cannot be its own parent.");
        return;
      }
      if (isDescendant(categories, chosenParent, editingId)) {
        setFormError(
          "Invalid hierarchy: cannot assign a child category as parent.",
        );
        return;
      }
    }

    const parsedOrder = Number(sortOrder);
    setIsSaving(true);
    setFormError(null);
    setBanner(null);

    try {
      if (editingId) {
        const updated = await updateAdminCategory(editingId, {
          name: name.trim(),
          description: description.trim(),
          parentId: chosenParent,
          image: image.trim(),
          sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
        });
        toast.success(`Updated category "${updated.name}".`, {
          title: "Category Saved",
          dedupeKey: `admin-cat-update-${updated.id}`,
        });
        setBanner({
          variant: "success",
          message: `Updated category "${updated.name}".`,
        });
      } else {
        const created = await createAdminCategory({
          name: name.trim(),
          description: description.trim() || undefined,
          parentId: chosenParent,
          image: image.trim() || undefined,
          sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
          status: "active",
        });
        toast.success(`Created category "${created.name}".`, {
          title: "Category Created",
          dedupeKey: `admin-cat-create-${created.id}`,
        });
        setBanner({
          variant: "success",
          message: `Created category "${created.name}" (slug: ${created.slug}).`,
        });
      }
      clearCategoryCache();
      clearAdminAnalyticsCache();
      setIsModalOpen(false);
      setRefreshToken((t) => t + 1);
    } catch (error) {
      toast.apiError(
        error,
        "Unable to save category. Please check your inputs.",
        { dedupeKey: "admin-cat-save-err" },
      );
      setFormError(
        isApiError(error)
          ? error.message
          : "Unable to save category. Please check your inputs.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStatus = async (cat: AdaptedCategory) => {
    if (mutatingId) return;
    setMutatingId(cat.id);
    setBanner(null);

    try {
      const nextStatus = cat.status === "active" ? "inactive" : "active";
      await updateAdminCategory(cat.id, { status: nextStatus });
      clearCategoryCache();
      clearAdminAnalyticsCache();
      toast.success(`Category "${cat.name}" is now ${nextStatus}.`, {
        title: "Status Updated",
        dedupeKey: `admin-cat-status-${cat.id}`,
      });
      setBanner({
        variant: "success",
        message: `Category "${cat.name}" is now ${nextStatus}.`,
      });
      setRefreshToken((t) => t + 1);
    } catch (error) {
      toast.apiError(error, "Unable to update category status.", {
        dedupeKey: `admin-cat-status-err-${cat.id}`,
      });
      setBanner({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to update category status.",
      });
    } finally {
      setMutatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || mutatingId) return;
    const target = deleteTarget;
    setMutatingId(target.id);
    setBanner(null);

    try {
      await deleteAdminCategory(target.id);
      clearCategoryCache();
      clearAdminAnalyticsCache();
      setDeleteTarget(null);
      toast.success(t("toast.categoryDeletedMsg", { name: target.name }), {
        title: t("toast.categoryDeletedTitle"),
        dedupeKey: `admin-cat-del-${target.id}`,
      });
      setBanner({
        variant: "success",
        message: `Deleted category "${target.name}".`,
      });
      setRefreshToken((t) => t + 1);
    } catch (error) {
      setDeleteTarget(null);
      toast.apiError(error, "Unable to delete category.", {
        dedupeKey: `admin-cat-del-err-${target.id}`,
      });
      setBanner({
        variant: "error",
        message: isApiError(error)
          ? error.message
          : "Unable to delete category.",
      });
    } finally {
      setMutatingId(null);
    }
  };

  const parentOptions = [
    { label: t("admin.categories.parentNone"), value: "" },
    ...categories
      .filter(
        (c) =>
          !editingId ||
          (c.id !== editingId && !isDescendant(categories, c.id, editingId)),
      )
      .map((c) => ({ label: c.name, value: c.id })),
  ];

  return (
    <div>
      <AdminPageHeader
        title={t("admin.categoriesTitle")}
        description="Manage live store departments and subcategories. Slugs are generated automatically by the Backend."
        actions={
          <Button variant="primary" size="sm" onClick={openCreate}>
            {t("admin.categories.addBtn")}
          </Button>
        }
      />

      {banner ? (
        <div
          role={banner.variant === "error" ? "alert" : "status"}
          className={
            banner.variant === "error"
              ? "mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-medium text-danger"
              : "mb-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-brand-gold/40 bg-accent-soft px-4 py-3 text-xs font-medium text-heading"
          }
        >
          <span>{banner.message}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="cursor-pointer"
          >
            ✕
          </button>
        </div>
      ) : null}

      <AdminFilters>
        <AdminSearch
          value={query}
          onChange={setQuery}
          placeholder="Search category name or slug..."
          className="w-full sm:w-72"
        />
      </AdminFilters>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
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
      ) : filtered.length === 0 ? (
        <AdminEmptyState
          title="No categories found"
          description="Try a different search term or create a new category."
        />
      ) : (
        <AdminDataTable>
          <table className="w-full min-w-[44rem] text-start text-xs">
            <thead className="border-b border-border bg-background text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">{t("admin.col.category")}</th>
                <th className="px-4 py-3">{t("admin.col.slug")}</th>
                <th className="px-4 py-3">{t("admin.col.parent")}</th>
                <th className="px-4 py-3">{t("admin.col.sortOrder")}</th>
                <th className="px-4 py-3">{t("admin.col.status")}</th>
                <th className="px-4 py-3 text-end">{t("admin.col.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((cat) => {
                const parentName =
                  cat.parentCategoryName ??
                  (cat.parentId
                    ? categories.find((c) => c.id === cat.parentId)?.name
                    : null);
                const busy = mutatingId === cat.id;

                return (
                  <tr
                    key={cat.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle">
                          {cat.image ? (
                            <Image
                              src={cat.image}
                              alt={cat.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">
                              FW
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-heading">
                          {cat.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {parentName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {cat.sortOrder}
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={cat.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openEdit(cat)}
                          className="font-medium text-heading hover:text-brand-gold disabled:opacity-40 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void toggleStatus(cat)}
                          className="font-medium text-muted hover:text-heading disabled:opacity-40 cursor-pointer"
                        >
                          {cat.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setDeleteTarget(cat)}
                          className="font-medium text-muted hover:text-danger disabled:opacity-40 cursor-pointer"
                        >
                          Delete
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

      {/* Create / Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          if (!isSaving) setIsModalOpen(false);
        }}
        title={
          editingId
            ? t("admin.categories.editTitle")
            : t("admin.categories.createTitle")
        }
        size="md"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {formError ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {formError}
            </p>
          ) : null}

          <Input
            label={t("admin.categories.nameLabel")}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label={t("admin.categories.descLabel")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Select
            label={t("admin.categories.parentLabel")}
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            options={parentOptions}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("admin.categories.imageLabel")}
              placeholder="https://res.cloudinary.com/..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
            <Input
              label={t("admin.categories.sortLabel")}
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => setIsModalOpen(false)}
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
        title={t("admin.categories.deleteTitle")}
        description={deleteTarget ? deleteTarget.name : ""}
        confirmLabel={t("common.delete")}
      />
    </div>
  );
}
