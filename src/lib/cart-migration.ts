import type { AdaptedCart } from "./adapters/cart.adapter";
import {
  addBackendCartItem,
  fetchBackendCart,
} from "../services/cart.service";
import { isApiError } from "../types/api";
import type { StoredCartItem } from "../types/cart";

const MONGO_OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const INSUFFICIENT_STOCK_REGEX = /Available stock:\s*(\d+)/i;

export function isValidObjectId(value: string | undefined): value is string {
  return Boolean(value && MONGO_OBJECT_ID_REGEX.test(value.trim()));
}

export interface CartMigrationResult {
  success: boolean;
  cart: AdaptedCart | null;
  migratedCount: number;
  skippedCount: number;
  warnings: string[];
  error?: string;
}

export interface CartMigrationDeps {
  fetchCart: () => Promise<AdaptedCart>;
  addItem: (payload: {
    productId: string;
    variantId: string;
    quantity: number;
  }) => Promise<AdaptedCart>;
}

const defaultDeps: CartMigrationDeps = {
  fetchCart: () => fetchBackendCart(),
  addItem: (payload) => addBackendCartItem(payload),
};

/**
 * Merges guest localStorage cart items into the authenticated Backend cart.
 * - Uses `productId + variantId` to detect existing items and avoid duplicates.
 * - Respects available stock (caps to remaining stock when Backend reports limits).
 * - Preserves guest cart on fatal/network error (`success: false`) so no items are lost.
 * - Only returns `success: true` (signaling caller may clear guest storage) when
 *   all valid items have been safely synced or reconciled.
 */
export async function migrateGuestCartToBackend(
  guestItems: readonly StoredCartItem[],
  deps: CartMigrationDeps = defaultDeps,
): Promise<CartMigrationResult> {
  const warnings: string[] = [];

  if (guestItems.length === 0) {
    const cart = await deps.fetchCart();
    return {
      success: true,
      cart,
      migratedCount: 0,
      skippedCount: 0,
      warnings,
    };
  }

  let currentCart: AdaptedCart;
  try {
    currentCart = await deps.fetchCart();
  } catch (error) {
    return {
      success: false,
      cart: null,
      migratedCount: 0,
      skippedCount: 0,
      warnings,
      error: isApiError(error)
        ? error.message
        : "Unable to load your account cart to merge guest items.",
    };
  }

  let migratedCount = 0;
  let skippedCount = 0;

  for (const guestItem of guestItems) {
    if (
      !isValidObjectId(guestItem.productId) ||
      !isValidObjectId(guestItem.variantId)
    ) {
      skippedCount += 1;
      warnings.push(
        `Skipped "${guestItem.snapshot?.name ?? guestItem.productId}" because it does not reference a live catalog variant.`,
      );
      continue;
    }

    const existing = currentCart.items.find(
      (item) =>
        item.productId === guestItem.productId &&
        item.variantId === guestItem.variantId,
    );

    let qtyToAdd = Math.max(1, Math.floor(guestItem.quantity));

    if (existing) {
      if (!existing.available || existing.availableStock <= 0) {
        skippedCount += 1;
        warnings.push(
          `"${existing.name}" is currently out of stock and could not be increased.`,
        );
        continue;
      }
      const remaining = Math.max(0, existing.availableStock - existing.quantity);
      if (remaining === 0) {
        // Already at max stock in Backend cart; treat as reconciled
        migratedCount += 1;
        warnings.push(
          `"${existing.name}" is already at maximum available stock (${existing.availableStock}).`,
        );
        continue;
      }
      if (qtyToAdd > remaining) {
        qtyToAdd = remaining;
        warnings.push(
          `Adjusted "${existing.name}" quantity to available stock (${existing.availableStock}).`,
        );
      }
    }

    try {
      currentCart = await deps.addItem({
        productId: guestItem.productId,
        variantId: guestItem.variantId,
        quantity: qtyToAdd,
      });
      migratedCount += 1;
    } catch (error) {
      // Handle stock cap error gracefully by retrying with remaining stock if > 0
      if (isApiError(error) && error.status === 400) {
        const match = INSUFFICIENT_STOCK_REGEX.exec(error.message);
        if (match) {
          const availableStock = Number(match[1]);
          const existingQty = existing?.quantity ?? 0;
          const maxAddable = Math.max(0, availableStock - existingQty);
          if (maxAddable > 0 && maxAddable < qtyToAdd) {
            try {
              currentCart = await deps.addItem({
                productId: guestItem.productId,
                variantId: guestItem.variantId,
                quantity: maxAddable,
              });
              migratedCount += 1;
              warnings.push(
                `Quantity for "${guestItem.snapshot?.name ?? "an item"}" was capped to available stock (${availableStock}).`,
              );
              continue;
            } catch (retryError) {
              return {
                success: false,
                cart: currentCart,
                migratedCount,
                skippedCount,
                warnings,
                error: isApiError(retryError)
                  ? retryError.message
                  : "Failed to merge guest cart items into your account.",
              };
            }
          }
          skippedCount += 1;
          warnings.push(error.message);
          continue;
        }

        // Inactive product or invalid variant — skip item with warning rather than blocking valid items
        skippedCount += 1;
        warnings.push(error.message);
        continue;
      }

      if (isApiError(error) && error.status === 404) {
        skippedCount += 1;
        warnings.push(error.message);
        continue;
      }

      // Network / 401 / 5xx: preserve guest cart and surface error for retry
      return {
        success: false,
        cart: currentCart,
        migratedCount,
        skippedCount,
        warnings,
        error: isApiError(error)
          ? error.message
          : "Network error while syncing your guest bag. Your items were preserved.",
      };
    }
  }

  return {
    success: true,
    cart: currentCart,
    migratedCount,
    skippedCount,
    warnings,
  };
}
