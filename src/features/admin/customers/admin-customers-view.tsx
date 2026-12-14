"use client";

import { useMemo, useState } from "react";
import { Modal, Select } from "@/components/ui";
import { formatEgp } from "@/constants/homepage";
import {
  AdminDataTable,
  AdminEmptyState,
  AdminFilters,
  AdminPageHeader,
  AdminPagination,
  AdminSearch,
  AdminStatusBadge,
} from "@/features/admin/components/admin-primitives";
import { MOCK_ADMIN_CUSTOMERS } from "@/features/admin/data/mock-admin-data";
import { useTranslation } from "@/providers/settings-provider";
import type { AdminCustomer } from "@/features/admin/types/admin";

const PAGE_SIZE = 5;

const STATUS_OPTIONS = [
  { label: "All Accounts", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const SORT_OPTIONS = [
  { label: "Highest Spent", value: "spent-desc" },
  { label: "Most Orders", value: "orders-desc" },
  { label: "Newest Registered", value: "newest" },
];

export function AdminCustomersView() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("spent-desc");
  const [page, setPage] = useState(1);
  const [activeCustomer, setActiveCustomer] = useState<AdminCustomer | null>(
    null,
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = MOCK_ADMIN_CUSTOMERS.filter((c) => {
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.email.toLowerCase().includes(q) &&
        !c.phone.includes(q)
      ) {
        return false;
      }
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      return true;
    });

    const sorted = [...matched];
    if (sortBy === "spent-desc") {
      sorted.sort((a, b) => b.totalSpentEgp - a.totalSpentEgp);
    } else if (sortBy === "orders-desc") {
      sorted.sort((a, b) => b.totalOrders - a.totalOrders);
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.registeredAt).getTime() -
          new Date(a.registeredAt).getTime(),
      );
    }
    return sorted;
  }, [query, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div>
      <AdminPageHeader
        title={t("admin.customersTitle")}
        description="Browse mock customer accounts, order totals, and activity status. No real personal customer data is displayed."
      />

      <AdminFilters>
        <AdminSearch
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(1);
          }}
          placeholder="Search name, email, or phone..."
          className="w-full sm:w-64"
        />
        <div className="w-full sm:w-44">
          <Select
            aria-label="Filter customers by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={STATUS_OPTIONS}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            aria-label="Sort customers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={SORT_OPTIONS}
          />
        </div>
      </AdminFilters>

      {paginated.length === 0 ? (
        <AdminEmptyState
          title="No matching customers"
          description="Try clearing your search or status filter."
        />
      ) : (
        <>
          <AdminDataTable>
            <table className="w-full min-w-[48rem] text-left text-xs">
              <thead className="border-b border-border bg-background text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-4 py-3 font-medium text-heading">
                      {customer.name}
                    </td>
                    <td className="px-4 py-3 text-muted">{customer.email}</td>
                    <td className="px-4 py-3 text-muted">{customer.phone}</td>
                    <td className="px-4 py-3 text-foreground">
                      {customer.totalOrders}
                    </td>
                    <td className="px-4 py-3 font-semibold text-heading">
                      {formatEgp(customer.totalSpentEgp)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {customer.registeredAt}
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={customer.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveCustomer(customer)}
                        className="font-medium text-heading underline-offset-4 hover:text-brand-gold hover:underline cursor-pointer"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminDataTable>

          <AdminPagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        isOpen={Boolean(activeCustomer)}
        onClose={() => setActiveCustomer(null)}
        title={activeCustomer?.name ?? "Customer Details"}
        description="Mock customer profile record for admin preview."
        size="sm"
      >
        {activeCustomer ? (
          <dl className="space-y-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted">Email</dt>
              <dd className="font-medium text-heading">
                {activeCustomer.email}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Phone</dt>
              <dd className="font-medium text-heading">
                {activeCustomer.phone}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Governorate</dt>
              <dd className="font-medium text-heading">
                {activeCustomer.governorate}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Total Orders</dt>
              <dd className="font-medium text-heading">
                {activeCustomer.totalOrders}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Total Spent</dt>
              <dd className="font-semibold text-heading">
                {formatEgp(activeCustomer.totalSpentEgp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Status</dt>
              <dd>
                <AdminStatusBadge status={activeCustomer.status} />
              </dd>
            </div>
          </dl>
        ) : null}
      </Modal>
    </div>
  );
}
