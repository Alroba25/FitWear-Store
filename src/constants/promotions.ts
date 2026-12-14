import type { PromoCodeDefinition } from "@/types/cart";

export const FREE_SHIPPING_THRESHOLD_EGP = 2000;
export const STANDARD_SHIPPING_EGP = 120;

/**
 * Local sample promo codes for Phase 07 UI validation.
 * No backend API calls are made.
 */
export const PROMO_CODES: Record<string, PromoCodeDefinition> = {
  FITWEAR10: {
    code: "FITWEAR10",
    description: "10% off your order",
    type: "percentage",
    value: 10,
  },
  WELCOME250: {
    code: "WELCOME250",
    description: "250 EGP off orders of 1,500 EGP or more",
    type: "fixed",
    value: 250,
    minSubtotalEgp: 1500,
  },
  SUMMER20: {
    code: "SUMMER20",
    description: "20% off seasonal sale",
    type: "percentage",
    value: 20,
    expired: true,
  },
};

export function calculatePromoDiscount(
  promo: PromoCodeDefinition | null,
  subtotalEgp: number,
): number {
  if (!promo || promo.expired || subtotalEgp <= 0) return 0;
  if (promo.minSubtotalEgp && subtotalEgp < promo.minSubtotalEgp) return 0;

  if (promo.type === "percentage") {
    return Math.min(subtotalEgp, Math.round((subtotalEgp * promo.value) / 100));
  }

  return Math.min(subtotalEgp, promo.value);
}
