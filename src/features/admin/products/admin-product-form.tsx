"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Checkbox, Input, Select } from "@/components/ui";
import { AdminPageHeader } from "@/features/admin/components/admin-primitives";
import type { AdaptedCategory } from "@/lib/adapters/category.adapter";
import type {
  AdaptedProduct,
  AdaptedProductImage,
} from "@/lib/adapters/product.adapter";
import { fetchAdminCategories } from "@/services/admin-category.service";
import {
  createAdminProduct,
  deleteAdminProductImage,
  PRODUCT_IMAGE_UPLOAD_LIMITS,
  updateAdminProduct,
  uploadAdminProductImages,
  validateProductImageFiles,
  type AdminProductMutationPayload,
} from "@/services/admin-product.service";
import { clearAdminAnalyticsCache } from "@/services/admin-analytics.service";
import { clearProductCache } from "@/services/product.service";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import { isApiError } from "@/types/api";

interface VariantRow {
  key: string;
  size: string;
  color: string;
  colorCode: string;
  sku: string;
  price: string;
  stock: string;
}

export interface AdminProductFormProps {
  mode: "create" | "edit";
  initialProduct?: AdaptedProduct;
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

export function AdminProductForm({
  mode,
  initialProduct,
}: AdminProductFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const toast = useToast();

  const [categories, setCategories] = useState<AdaptedCategory[]>([]);
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? "",
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.isFeatured ?? false,
  );
  const [discountType, setDiscountType] = useState<
    "none" | "percentage" | "fixed"
  >(initialProduct?.discount?.type ?? "none");
  const [discountValue, setDiscountValue] = useState(
    initialProduct?.discount?.value ? String(initialProduct.discount.value) : "",
  );
  const [discountStart, setDiscountStart] = useState(
    toDateInputValue(initialProduct?.discount?.startDate),
  );
  const [discountEnd, setDiscountEnd] = useState(
    toDateInputValue(initialProduct?.discount?.endDate),
  );

  const [variants, setVariants] = useState<VariantRow[]>(
    initialProduct && initialProduct.variants.length > 0
      ? initialProduct.variants.map((v, idx) => ({
          key: v.id || `var-${idx}`,
          size: v.size,
          color: v.color,
          colorCode: v.colorHex,
          sku: v.sku,
          price: String(v.originalPriceEgp),
          stock: String(v.stock),
        }))
      : [
          {
            key: "var-0",
            size: "M",
            color: "Charcoal",
            colorCode: "#222222",
            sku: "",
            price: "",
            stock: "10",
          },
        ],
  );

  // Cloudinary images (edit mode) + pending upload files (create or edit)
  const [existingImages, setExistingImages] = useState<AdaptedProductImage[]>(
    initialProduct?.cloudinaryImages ?? [],
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [imageAlt, setImageAlt] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminCategories(controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return;
        setCategories(list);
        if (!categoryId && list.length > 0) {
          const activeFirst = list.find((c) => c.isActive) ?? list[0];
          setCategoryId(activeFirst.id);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [categoryId]);

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      {
        key: `var-${Date.now()}-${prev.length}`,
        size: "",
        color: "",
        colorCode: "#222222",
        sku: "",
        price: prev[0]?.price ?? "",
        stock: "5",
      },
    ]);
  };

  const updateVariant = (
    key: string,
    field: keyof Omit<VariantRow, "key">,
    value: string,
  ) => {
    setVariants((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    );
  };

  const removeVariant = (key: string) => {
    setVariants((prev) =>
      prev.length > 1 ? prev.filter((row) => row.key !== key) : prev,
    );
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const validationErr = validateProductImageFiles(files);
    if (validationErr) {
      setImageError(validationErr);
      event.target.value = "";
      return;
    }

    setImageError(null);
    setPendingFiles(files);
  };

  const handleUploadNow = async () => {
    if (!initialProduct || pendingFiles.length === 0 || isUploadingImages) return;
    setIsUploadingImages(true);
    setImageError(null);
    try {
      const updated = await uploadAdminProductImages(
        initialProduct.backendId,
        pendingFiles,
        imageAlt || name,
      );
      setExistingImages(updated.cloudinaryImages);
      setPendingFiles([]);
      setImageAlt("");
      clearProductCache();
      clearAdminAnalyticsCache();
    } catch (error) {
      setImageError(
        isApiError(error)
          ? error.message
          : error instanceof Error
            ? error.message
            : "Failed to upload images.",
      );
    } finally {
      setIsUploadingImages(false);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!initialProduct || deletingImageId) return;
    setDeletingImageId(imageId);
    setImageError(null);
    try {
      const updated = await deleteAdminProductImage(
        initialProduct.backendId,
        imageId,
      );
      setExistingImages(updated.cloudinaryImages);
      clearProductCache();
      clearAdminAnalyticsCache();
    } catch (error) {
      toast.apiError(error, "Failed to delete product image.", {
        dedupeKey: "admin-product-img-del-err",
      });
      setImageError(
        isApiError(error) ? error.message : "Failed to delete product image.",
      );
    } finally {
      setDeletingImageId(null);
    }
  };

  const submitProduct = async (publishActive: boolean) => {
    if (isSubmitting) return;
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError("Product name must be at least 2 characters.");
      return;
    }
    if (description.trim().length < 5) {
      setFormError("Product description must be at least 5 characters.");
      return;
    }
    if (!categoryId) {
      setFormError("Please select a category.");
      return;
    }

    const parsedVariants = [];
    for (const row of variants) {
      const priceNum = Number(row.price);
      const stockNum = Number(row.stock);
      if (!row.size.trim() || !row.color.trim() || !row.sku.trim()) {
        setFormError(t("validation.variantFieldsRequired"));
        return;
      }
      if (!Number.isFinite(priceNum) || priceNum < 0) {
        setFormError(t("validation.variantFieldsRequired"));
        return;
      }
      if (!Number.isInteger(stockNum) || stockNum < 0) {
        setFormError(t("validation.variantFieldsRequired"));
        return;
      }
      parsedVariants.push({
        size: row.size.trim(),
        color: row.color.trim(),
        ...(row.colorCode.trim() ? { colorCode: row.colorCode.trim() } : {}),
        price: priceNum,
        stock: stockNum,
        sku: row.sku.trim(),
      });
    }

    let discountPayload: AdminProductMutationPayload["discount"] = null;
    if (discountType !== "none") {
      const val = Number(discountValue);
      if (!Number.isFinite(val) || val <= 0) {
        setFormError("Discount value must be greater than 0.");
        return;
      }
      discountPayload = {
        type: discountType,
        value: val,
        ...(discountStart ? { startDate: new Date(discountStart).toISOString() } : {}),
        ...(discountEnd ? { endDate: new Date(discountEnd).toISOString() } : {}),
        isActive: true,
      };
    }

    const payload: AdminProductMutationPayload = {
      name: name.trim(),
      description: description.trim(),
      category: categoryId,
      variants: parsedVariants,
      discount: discountPayload,
      isFeatured,
      isActive: publishActive,
    };

    setIsSubmitting(true);
    try {
      let savedProduct: AdaptedProduct;
      if (mode === "edit" && initialProduct) {
        savedProduct = await updateAdminProduct(initialProduct.backendId, payload);
      } else {
        savedProduct = await createAdminProduct(payload);
      }

      if (pendingFiles.length > 0) {
        await uploadAdminProductImages(
          savedProduct.backendId,
          pendingFiles,
          imageAlt || savedProduct.name,
        );
      }

      clearProductCache();
      clearAdminAnalyticsCache();
      toast.success(
        mode === "edit"
          ? t("toast.productUpdatedMsg", { name: savedProduct.name })
          : t("toast.productCreatedMsg", { name: savedProduct.name }),
        {
          title: t("toast.productSavedTitle"),
          dedupeKey: `admin-product-save-${savedProduct.backendId}`,
        },
      );
      router.push("/admin/products");
    } catch (error) {
      toast.apiError(
        error,
        "Unable to save product. Please check your inputs and try again.",
        { dedupeKey: "admin-product-save-err" },
      );
      setFormError(
        isApiError(error)
          ? error.message
          : "Unable to save product. Please check your inputs and try again.",
      );
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitProduct(true);
  };

  const categoryOptions = categories.map((c) => ({
    label: c.isActive ? c.name : `${c.name} (Inactive)`,
    value: c.id,
  }));

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
      <AdminPageHeader
        title={
          mode === "edit"
            ? `${t("admin.productForm.editTitle")}: ${initialProduct?.name ?? ""}`
            : t("admin.productForm.createTitle")
        }
        description="Configure product details, dynamic per-variant pricing & stock, discounts, and Cloudinary images."
        actions={
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-4 text-xs font-medium uppercase tracking-wider text-brand-charcoal hover:border-brand-black"
          >
            {t("common.goBack")}
          </Link>
        }
      />

      {formError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg px-4 py-3 text-xs font-medium text-danger"
        >
          {formError}
        </div>
      ) : null}

      {/* Basic Details */}
      <section className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
        <h3 className="border-b border-border pb-2.5 text-sm font-semibold text-heading">
          {t("admin.productForm.basicInfo")}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={t("admin.productForm.nameLabel")}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            helperText="Slug is generated automatically on the server."
          />
          <Select
            label="Category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={
              categoryOptions.length > 0
                ? categoryOptions
                : [{ label: "Loading categories...", value: "" }]
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="product-description"
            className="text-xs font-medium uppercase tracking-wider text-brand-charcoal"
          >
            Description *
          </label>
          <textarea
            id="product-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border-strong bg-background px-3.5 py-2.5 text-sm text-brand-black"
          />
        </div>

        <Checkbox
          label="Mark as Featured Product (shown in storefront Featured / Best Sellers)"
          checked={isFeatured}
          onChange={(e) => setIsFeatured(e.target.checked)}
        />
      </section>

      {/* Dynamic Variants */}
      <section className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <h3 className="text-sm font-semibold text-heading">
            Product Variants ({variants.length})
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addVariantRow}
          >
            + Add Variant
          </Button>
        </div>

        <div className="space-y-3">
          {variants.map((variant) => (
            <div
              key={variant.key}
              className="grid grid-cols-2 gap-3 rounded-[var(--radius-sm)] border border-border bg-background p-3 sm:grid-cols-6"
            >
              <Input
                label="Size"
                required
                placeholder="M"
                value={variant.size}
                onChange={(e) => updateVariant(variant.key, "size", e.target.value)}
              />
              <Input
                label="Color"
                required
                placeholder="Sand"
                value={variant.color}
                onChange={(e) =>
                  updateVariant(variant.key, "color", e.target.value)
                }
              />
              <Input
                label="Hex Code"
                placeholder="#222222"
                value={variant.colorCode}
                onChange={(e) =>
                  updateVariant(variant.key, "colorCode", e.target.value)
                }
              />
              <Input
                label="SKU"
                required
                placeholder="FW-001-M"
                value={variant.sku}
                onChange={(e) => updateVariant(variant.key, "sku", e.target.value)}
              />
              <Input
                label="Price (EGP)"
                type="number"
                min={0}
                required
                value={variant.price}
                onChange={(e) =>
                  updateVariant(variant.key, "price", e.target.value)
                }
              />
              <div className="flex items-end gap-2">
                <Input
                  label="Stock"
                  type="number"
                  min={0}
                  required
                  value={variant.stock}
                  onChange={(e) =>
                    updateVariant(variant.key, "stock", e.target.value)
                  }
                />
                {variants.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeVariant(variant.key)}
                    aria-label="Remove variant"
                    className="mb-1 inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border text-xs text-muted hover:border-danger hover:text-danger cursor-pointer"
                  >
                    ✕
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Discount */}
      <section className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
        <h3 className="border-b border-border pb-2.5 text-sm font-semibold text-heading">
          Product Discount (Optional)
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Select
            label="Discount Type"
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "none" | "percentage" | "fixed")
            }
            options={[
              { label: "None", value: "none" },
              { label: "Percentage (%)", value: "percentage" },
              { label: "Fixed (EGP)", value: "fixed" },
            ]}
          />
          {discountType !== "none" ? (
            <>
              <Input
                label={discountType === "percentage" ? "Percent (%)" : "Amount (EGP)"}
                type="number"
                min={1}
                max={discountType === "percentage" ? 100 : undefined}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
              />
              <Input
                label="Start Date"
                type="date"
                value={discountStart}
                onChange={(e) => setDiscountStart(e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                value={discountEnd}
                onChange={(e) => setDiscountEnd(e.target.value)}
              />
            </>
          ) : null}
        </div>
      </section>

      {/* Cloudinary Images */}
      <section className="space-y-4 rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
        <div className="border-b border-border pb-2.5">
          <h3 className="text-sm font-semibold text-heading">
            Product Images (Cloudinary)
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Up to {PRODUCT_IMAGE_UPLOAD_LIMITS.maxFilesPerRequest} images per
            upload · Max 5 MB each · JPEG, PNG, or WebP only.
          </p>
        </div>

        {imageError ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {imageError}
          </p>
        ) : null}

        {existingImages.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {existingImages.map((img) => (
              <div
                key={img.id}
                className="group relative aspect-[4/5] overflow-hidden rounded-[var(--radius-sm)] border border-border bg-surface-subtle"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
                {mode === "edit" ? (
                  <button
                    type="button"
                    disabled={deletingImageId === img.id}
                    onClick={() => void handleDeleteImage(img.id)}
                    className="absolute right-1.5 top-1.5 rounded bg-brand-black/80 px-2 py-1 text-[10px] font-medium text-brand-white hover:bg-danger disabled:opacity-40 cursor-pointer"
                  >
                    {deletingImageId === img.id ? "..." : "Delete"}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-images-upload"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-brand-charcoal"
            >
              Select Image Files
            </label>
            <input
              id="product-images-upload"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="block w-full text-xs text-muted file:mr-3 file:rounded-[var(--radius-sm)] file:border file:border-border-strong file:bg-background file:px-3 file:py-2 file:text-xs file:font-medium file:text-brand-black hover:file:border-brand-black"
            />
          </div>
          <Input
            label="Image Alt Text (Optional)"
            placeholder="e.g. Tailored Linen Trench Coat front view"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
          />
        </div>

        {pendingFiles.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-background px-3.5 py-2.5 text-xs">
            <span className="text-foreground">
              {pendingFiles.length} file(s) ready:{" "}
              {pendingFiles.map((f) => f.name).join(", ")}
            </span>
            {mode === "edit" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isUploadingImages}
                loadingText="Uploading..."
                onClick={() => void handleUploadNow()}
              >
                Upload Now
              </Button>
            ) : (
              <span className="text-muted">
                Will upload automatically after product creation.
              </span>
            )}
          </div>
        ) : null}
      </section>

      {/* Form Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
        <Link
          href="/admin/products"
          className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-4 text-xs font-medium uppercase tracking-wider text-brand-charcoal hover:border-brand-black"
        >
          Cancel
        </Link>
        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={isSubmitting}
          onClick={() => void submitProduct(false)}
        >
          Save as Inactive Draft
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          loadingText="Saving..."
        >
          {mode === "edit" ? "Save & Publish" : "Publish Product"}
        </Button>
      </div>
    </form>
  );
}
