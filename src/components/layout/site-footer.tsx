"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  FOOTER_ACCOUNT_LINKS,
  FOOTER_CUSTOMER_SERVICE_LINKS,
  FOOTER_SHOP_LINKS,
  SOCIAL_LINKS,
  type SocialLink,
} from "@/constants/navigation";
import { Button, Container } from "@/components/ui";
import { BrandLogo } from "@/components/layout/brand-logo";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const FOOTER_LINK_KEYS: Record<string, TranslationKey> = {
  "All Products": "nav.shopAll",
  Men: "nav.men",
  Women: "nav.women",
  Kids: "nav.kids",
  Shoes: "nav.shoes",
  Bags: "nav.bags",
  Accessories: "nav.accessories",
  "Contact Us": "footer.contactUs",
  "Shipping & Delivery": "footer.shipping",
  "Returns & Exchanges": "footer.returns",
  "Size & Fit Guide": "footer.sizeGuide",
  FAQs: "footer.faq",
  "Account Dashboard": "footer.accountDashboard",
  "My Orders": "nav.myOrders",
  "My Wishlist": "nav.myWishlist",
  "Sign In": "nav.signIn",
  "Shopping Bag": "footer.shoppingBag",
};

function SocialIcon({ icon }: { icon: SocialLink["icon"] }) {
  switch (icon) {
    case "instagram":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <rect
            x="3"
            y="3"
            width="14"
            height="14"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="14.2" cy="5.8" r="0.85" fill="currentColor" />
        </svg>
      );
    case "facebook":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M11.5 17V10.8H13.6L13.95 8.3H11.5V6.75C11.5 6.02 11.72 5.5 12.75 5.5H14V3.25C13.75 3.22 12.95 3.15 12.05 3.15C10.12 3.15 8.85 4.32 8.85 6.48V8.3H6.75V10.8H8.85V17H11.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "tiktok":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M11.25 3.5V12.4C11.25 14.1 9.9 15.45 8.2 15.45C6.5 15.45 5.15 14.1 5.15 12.4C5.15 10.7 6.5 9.35 8.2 9.35C8.55 9.35 8.88 9.41 9.2 9.52"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M11.25 3.5C11.7 5.55 13.2 6.85 15.1 7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "pinterest":
      return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M8.5 16.5L9.75 11.5M9.75 11.5C9.4 10.8 9.25 9.9 9.5 9C9.85 7.75 11.15 7.2 12.2 7.75C13.15 8.25 13.4 9.7 12.8 10.85C12.25 11.9 10.95 12.3 10.05 11.75"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function SiteFooter() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubscribedEmail(trimmed);
    setEmail("");
  };

  return (
    <footer className="mt-auto border-t border-brand-gold/20 bg-brand-black text-brand-off-white">
      <Container className="py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-4">
            <BrandLogo surface="dark" size="lg" href="/" />
            <p className="max-w-sm text-sm leading-relaxed text-brand-warm-beige/80">
              {t("footer.brandDescription")}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-brand-warm-beige/80 transition-editorial hover:border-brand-gold hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  <SocialIcon icon={social.icon} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              {t("footer.shop")}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-brand-warm-beige/80 transition-editorial hover:text-brand-white focus-visible:outline-none focus-visible:text-brand-gold"
                  >
                    {FOOTER_LINK_KEYS[link.label]
                      ? t(FOOTER_LINK_KEYS[link.label])
                      : link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              {t("footer.customerService")}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_CUSTOMER_SERVICE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-brand-warm-beige/80 transition-editorial hover:text-brand-white focus-visible:outline-none focus-visible:text-brand-gold"
                  >
                    {FOOTER_LINK_KEYS[link.label]
                      ? t(FOOTER_LINK_KEYS[link.label])
                      : link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* My Account */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              {t("footer.myAccount")}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_ACCOUNT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-brand-warm-beige/80 transition-editorial hover:text-brand-white focus-visible:outline-none focus-visible:text-brand-gold"
                  >
                    {FOOTER_LINK_KEYS[link.label]
                      ? t(FOOTER_LINK_KEYS[link.label])
                      : link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter UI */}
          <div className="md:col-span-2 lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-gold">
              {t("footer.newsletter")}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-brand-warm-beige/80">
              {t("footer.newsletterDescription")}
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              className="mt-4 flex flex-col gap-2.5"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                {t("auth.email")}
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribedEmail) setSubscribedEmail(null);
                }}
                placeholder={t("footer.newsletterPlaceholder")}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-white/20 bg-white/5 px-3.5 text-sm text-brand-white placeholder:text-brand-warm-beige/50 transition-editorial focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/30"
              />
              <Button
                type="submit"
                variant="accent"
                size="sm"
                fullWidth
                className="h-10"
              >
                {t("footer.subscribe")}
              </Button>
            </form>

            {subscribedEmail ? (
              <p
                role="status"
                className="mt-3 text-xs leading-relaxed text-brand-gold"
              >
                {t("footer.subscribed", { email: subscribedEmail })}
              </p>
            ) : null}
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-brand-warm-beige/65 sm:flex-row">
          <p>{t("footer.rights", { year: 2026 })}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/privacy"
              className="transition-editorial hover:text-brand-white"
            >
              {t("footer.privacy")}
            </Link>
            <Link
              href="/terms"
              className="transition-editorial hover:text-brand-white"
            >
              {t("footer.terms")}
            </Link>
            <span className="text-brand-gold/90 font-medium tracking-wider uppercase">
              {t("footer.regionCurrency")}
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
