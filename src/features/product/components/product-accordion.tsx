"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/cn";
import { useTranslation } from "@/providers/settings-provider";
import type { CatalogProduct } from "@/types/catalog";

export interface ProductAccordionProps {
  product: CatalogProduct;
}

interface AccordionSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function ProductAccordion({ product }: ProductAccordionProps) {
  const { t } = useTranslation();
  const [openId, setOpenId] = useState<string | null>("description");

  const sections: AccordionSection[] = [
    {
      id: "description",
      title: t("product.description"),
      content: (
        <p className="text-sm leading-relaxed text-muted">
          {product.description}
        </p>
      ),
    },
    {
      id: "details",
      title: t("product.details"),
      content: (
        <ul className="space-y-2 text-sm text-muted">
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
            />
            <span>
              <strong className="font-medium text-heading">
                {t("product.sku")}:
              </strong>{" "}
              {product.sku}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
            />
            <span>
              <strong className="font-medium text-heading">
                {t("shop.filterCategory")}:
              </strong>{" "}
              {product.category}
            </span>
          </li>
          {product.details?.map((detail) => (
            <li key={detail} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
              />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "materials",
      title: t("product.materialsCare"),
      content: product.materialsAndCare?.length ? (
        <ul className="space-y-2 text-sm text-muted">
          {product.materialsAndCare.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-relaxed text-muted">
          Specific material composition and care instructions are provided on
          the product label upon delivery.
        </p>
      ),
    },
    {
      id: "shipping",
      title: t("product.shippingReturns"),
      content: (
        <ul className="space-y-2 text-sm text-muted">
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
            />
            <span>
              Complimentary nationwide delivery across Egypt on orders over
              2,000 EGP (standard delivery 2&ndash;4 business days).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold"
            />
            <span>
              Easy 14-day returns and size exchanges on unworn items with
              original tags attached.
            </span>
          </li>
        </ul>
      ),
    },
  ];

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-border border-y border-border">
      {sections.map((section) => {
        const isOpen = openId === section.id;
        return (
          <div key={section.id}>
            <button
              type="button"
              onClick={() => toggle(section.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-4 text-start text-xs font-semibold tracking-[0.14em] uppercase text-heading transition-editorial hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
            >
              <span>{section.title}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className={cn(
                  "h-4 w-4 shrink-0 text-muted transition-transform duration-200",
                  isOpen && "rotate-180 text-brand-gold",
                )}
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className="pb-5">{section.content}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
