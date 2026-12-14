import Link from "next/link";
import { Container } from "@/components/ui";

export default function ProductNotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background py-20">
      <Container size="narrow" className="text-center">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold">
          Product Unavailable
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-heading sm:text-4xl">
          We couldn&apos;t find this piece
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          The product you&apos;re looking for may have moved or is no longer
          part of the current seasonal edit.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex h-12 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-8 text-xs font-medium tracking-[0.12em] uppercase text-brand-white transition-editorial hover:bg-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            Browse All Products
          </Link>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-[var(--radius-sm)] border border-brand-black/30 px-6 text-xs font-medium tracking-[0.12em] uppercase text-brand-black transition-editorial hover:border-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            Return Home
          </Link>
        </div>
      </Container>
    </main>
  );
}
