import { EMPTY_SHIPPING_ADDRESS } from "@/constants/egypt";
import type { AdaptedOrder } from "@/lib/adapters/order.adapter";
import type { CheckoutDraft, CheckoutStep } from "@/types/checkout";

const CHECKOUT_DRAFT_KEY = "fitwear_checkout_draft_v1";
const LAST_CONFIRMED_ORDER_KEY = "fitwear_last_confirmed_order_v1";

const DEFAULT_DRAFT: CheckoutDraft = {
  step: 1,
  address: EMPTY_SHIPPING_ADDRESS,
};

let cachedDraftRaw: string | null | undefined = undefined;
let cachedDraft: CheckoutDraft = DEFAULT_DRAFT;
const draftListeners = new Set<() => void>();

function emitDraftChange() {
  for (const listener of draftListeners) {
    listener();
  }
}

export function readCheckoutDraft(): CheckoutDraft {
  if (typeof window === "undefined") return DEFAULT_DRAFT;

  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (raw === cachedDraftRaw) return cachedDraft;

    cachedDraftRaw = raw;
    if (!raw) {
      cachedDraft = DEFAULT_DRAFT;
      return cachedDraft;
    }

    const parsed = JSON.parse(raw) as Partial<CheckoutDraft>;
    const validStep: CheckoutStep =
      parsed.step === 1 || parsed.step === 2 || parsed.step === 3
        ? parsed.step
        : 1;

    cachedDraft = {
      step: validStep,
      address: {
        ...EMPTY_SHIPPING_ADDRESS,
        ...(parsed.address ?? {}),
      },
    };
    return cachedDraft;
  } catch {
    cachedDraftRaw = null;
    cachedDraft = DEFAULT_DRAFT;
    return cachedDraft;
  }
}

export function getServerCheckoutDraft(): CheckoutDraft {
  return DEFAULT_DRAFT;
}

export function writeCheckoutDraft(next: CheckoutDraft) {
  const serialized = JSON.stringify(next);
  cachedDraftRaw = serialized;
  cachedDraft = next;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(CHECKOUT_DRAFT_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }
  emitDraftChange();
}

export function clearCheckoutDraft() {
  cachedDraftRaw = null;
  cachedDraft = DEFAULT_DRAFT;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  emitDraftChange();
}

export function subscribeCheckoutDraft(listener: () => void): () => void {
  draftListeners.add(listener);
  return () => {
    draftListeners.delete(listener);
  };
}

// Last Backend-confirmed order snapshot in sessionStorage (for immediate success display)
let cachedOrderRaw: string | null | undefined = undefined;
let cachedOrder: AdaptedOrder | null = null;
const orderListeners = new Set<() => void>();

function emitOrderChange() {
  for (const listener of orderListeners) {
    listener();
  }
}

export function readLastConfirmedOrder(): AdaptedOrder | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(LAST_CONFIRMED_ORDER_KEY);
    if (raw === cachedOrderRaw) return cachedOrder;

    cachedOrderRaw = raw;
    if (!raw) {
      cachedOrder = null;
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<AdaptedOrder>;
    if (!parsed || typeof parsed.id !== "string" || typeof parsed.orderNumber !== "string") {
      cachedOrder = null;
      return null;
    }

    cachedOrder = parsed as AdaptedOrder;
    return cachedOrder;
  } catch {
    cachedOrderRaw = null;
    cachedOrder = null;
    return null;
  }
}

export function getServerLastConfirmedOrder(): AdaptedOrder | null {
  return null;
}

export function writeLastConfirmedOrder(order: AdaptedOrder) {
  const serialized = JSON.stringify(order);
  cachedOrderRaw = serialized;
  cachedOrder = order;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(LAST_CONFIRMED_ORDER_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }
  emitOrderChange();
}

export function clearLastConfirmedOrder() {
  cachedOrderRaw = null;
  cachedOrder = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(LAST_CONFIRMED_ORDER_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  emitOrderChange();
}

export function subscribeLastConfirmedOrder(listener: () => void): () => void {
  orderListeners.add(listener);
  return () => {
    orderListeners.delete(listener);
  };
}
