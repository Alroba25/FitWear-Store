import Link from "next/link";

export default function OrderNotFound() {
  return (
    <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-8 text-center shadow-editorial-xs sm:p-12">
      <p className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
        Order Not Found
      </p>
      <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-heading sm:text-3xl">
        We couldn&apos;t locate that order
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
        The order reference may be invalid or no longer available in this demo
        order history.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/account/orders"
          className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal"
        >
          Back to My Orders
        </Link>
        <Link
          href="/account"
          className="inline-flex h-11 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-5 text-xs font-medium tracking-[0.1em] uppercase text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black"
        >
          Account Overview
        </Link>
      </div>
    </section>
  );
}
