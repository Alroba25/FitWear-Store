"use client";

import { cn } from "@/lib/cn";

export interface CatalogPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function CatalogPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: CatalogPaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:mt-12 sm:flex-row">
      <p className="text-xs text-muted">
        Showing{" "}
        <span className="font-medium text-heading">
          {startItem}&ndash;{endItem}
        </span>{" "}
        of <span className="font-medium text-heading">{totalItems}</span>{" "}
        {totalItems === 1 ? "product" : "products"}
      </p>

      {totalPages > 1 ? (
        <nav aria-label="Product pagination" className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 text-xs font-medium text-brand-black transition-editorial hover:border-brand-black disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
          >
            Previous
          </button>

          {pages.map((page) => {
            const isCurrent = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => onPageChange(page)}
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border text-xs font-medium transition-editorial cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                  isCurrent
                    ? "border-brand-black bg-brand-black text-brand-white"
                    : "border-border-strong bg-surface text-brand-charcoal hover:border-brand-black",
                )}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 text-xs font-medium text-brand-black transition-editorial hover:border-brand-black disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
          >
            Next
          </button>
        </nav>
      ) : null}
    </div>
  );
}
