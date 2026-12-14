import Link from "next/link";

export default function AdminProductNotFound() {
  return (
    <section className="rounded-[var(--radius-md)] border border-border bg-surface p-8 text-center shadow-editorial-xs">
      <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
        Product Not Found
      </p>
      <h2 className="mt-2 font-display text-2xl font-medium text-heading">
        That product record does not exist
      </h2>
      <Link
        href="/admin/products"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium uppercase tracking-wider text-brand-white"
      >
        Back to Products
      </Link>
    </section>
  );
}
