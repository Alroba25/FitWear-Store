"use client";

import type { ReactNode } from "react";
import { Badge, Button, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";

/* ==========================================================================
   AdminPageHeader
   ========================================================================== */
export interface AdminPageHeaderProps {
  title: string;
  description?: string;
  badge?: string;
  actions?: ReactNode;
}

export function AdminPageHeader({
  title,
  description,
  badge,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {badge ? (
          <Badge variant="gold" size="sm" dot className="mb-2">
            {badge}
          </Badge>
        ) : null}
        <h2 className="font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      ) : null}
    </div>
  );
}

/* ==========================================================================
   AdminStatCard
   ========================================================================== */
export interface AdminStatCardProps {
  label: string;
  value: string;
  trend: string;
  trendPositive?: boolean;
  icon: ReactNode;
}

export function AdminStatCard({
  label,
  value,
  trend,
  trendPositive = true,
  icon,
}: AdminStatCardProps) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-editorial-xs">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.1em] uppercase text-muted">
          {label}
        </p>
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-background text-brand-charcoal">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-heading">
        {value}
      </p>
      <p
        className={cn(
          "mt-1.5 text-xs font-medium",
          trendPositive ? "text-success" : "text-danger",
        )}
      >
        {trendPositive ? "↑" : "↓"} {trend}
      </p>
    </div>
  );
}

/* ==========================================================================
   AdminStatusBadge
   ========================================================================== */
const STATUS_STYLES: Record<
  string,
  { label: string; variant: "success" | "warning" | "danger" | "gold" | "dark" | "outline" | "default" }
> = {
  active: { label: "Active", variant: "success" },
  inactive: { label: "Inactive", variant: "outline" },
  draft: { label: "Draft", variant: "default" },
  out_of_stock: { label: "Out of Stock", variant: "danger" },
  pending: { label: "Pending", variant: "warning" },
  approved: { label: "Approved", variant: "outline" },
  processing: { label: "Processing", variant: "gold" },
  shipped: { label: "Shipped", variant: "dark" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "danger" },
  rejected: { label: "Rejected", variant: "danger" },
  paid: { label: "Paid", variant: "success" },
  refunded: { label: "Refunded", variant: "outline" },
  failed: { label: "Failed", variant: "danger" },
};

export function AdminStatusBadge({ status }: { status: string }) {
  const meta = STATUS_STYLES[status] ?? {
    label: status,
    variant: "outline" as const,
  };
  return (
    <Badge variant={meta.variant} size="sm" dot>
      {meta.label}
    </Badge>
  );
}

/* ==========================================================================
   AdminSearch & AdminFilters
   ========================================================================== */
export interface AdminSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function AdminSearch({
  value,
  onChange,
  placeholder = "Search...",
  className,
}: AdminSearchProps) {
  return (
    <div className={cn("relative", className)}>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 text-sm text-brand-black placeholder:text-subtle transition-editorial focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
      />
    </div>
  );
}

export function AdminFilters({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-5 flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-4 sm:flex-row sm:flex-wrap sm:items-center",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ==========================================================================
   AdminDataTable (Controlled Horizontal Scroll Container)
   ========================================================================== */
export function AdminDataTable({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface shadow-editorial-xs",
        className,
      )}
    >
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

/* ==========================================================================
   AdminPagination
   ========================================================================== */
export interface AdminPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function AdminPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: AdminPaginationProps) {
  if (totalItems === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-xs text-muted">
        Showing <strong className="text-heading">{start}&ndash;{end}</strong> of{" "}
        <strong className="text-heading">{totalItems}</strong>
      </p>
      {totalPages > 1 ? (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Prev
          </Button>
          <span className="px-2 text-xs font-medium text-heading">
            Page {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/* ==========================================================================
   AdminConfirmDialog
   ========================================================================== */
export interface AdminConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
}

export function AdminConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  danger = true,
}: AdminConfirmDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            size="sm"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-xs leading-relaxed text-muted">
        This action updates local demo admin data only and does not affect any
        backend database.
      </p>
    </Modal>
  );
}

/* ==========================================================================
   AdminEmptyState & AdminFormField
   ========================================================================== */
export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface px-6 py-14 text-center">
      <p className="font-display text-xl font-medium text-heading">{title}</p>
      <p className="mt-2 max-w-md text-sm text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AdminFormField({
  label,
  required,
  error,
  helperText,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium tracking-[0.06em] uppercase text-brand-charcoal">
        {label}
        {required ? <span className="ml-0.5 text-brand-gold">*</span> : null}
      </span>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
