"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getCatalogProductById } from "@/constants/catalog";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useToast } from "@/providers/toast-provider";
import type { AdaptedCart, AdaptedCartItem } from "@/lib/adapters/cart.adapter";
import {
  isValidObjectId,
  migrateGuestCartToBackend,
} from "@/lib/cart-migration";
import {
  addBackendCartItem,
  clearBackendCart,
  fetchBackendCart,
  removeBackendCartItem,
  updateBackendCartItem,
} from "@/services/cart.service";
import { isApiError } from "@/types/api";
import type {
  AddToCartInput,
  AddToCartResult,
  CartItem,
  GuestCartProductSnapshot,
  PromoApplyResult,
  PromoCodeDefinition,
  StoredCartItem,
} from "@/types/cart";
import type { CatalogProduct } from "@/types/catalog";

export const CART_STORAGE_KEY = "fitwear_cart_v1";

interface PersistedGuestCart {
  items: StoredCartItem[];
}

const EMPTY_GUEST_CART: PersistedGuestCart = {
  items: [],
};

export function buildCartItemKey(
  productId: string,
  color: string,
  size: string,
  variantId?: string,
): string {
  if (variantId) return `${productId}::${variantId}`;
  return `${productId}::${color}::${size}`;
}

function findLegacyCatalogProduct(productId: string) {
  return getCatalogProductById(productId);
}

function buildSnapshotCatalogProduct(
  productId: string,
  color: string,
  size: string,
  snapshot: GuestCartProductSnapshot,
): CatalogProduct {
  return {
    id: productId,
    slug: snapshot.slug,
    sku: snapshot.sku,
    name: snapshot.name,
    description: "",
    category: snapshot.category,
    categorySlugs: [],
    priceEgp: snapshot.priceEgp,
    compareAtPriceEgp: snapshot.compareAtPriceEgp,
    href: `/products/${snapshot.slug}`,
    image: snapshot.image,
    imageAlt: snapshot.imageAlt,
    gallery: snapshot.image
      ? [{ src: snapshot.image, alt: snapshot.imageAlt }]
      : [],
    colors: [{ name: color, hex: "#222222" }],
    sizes: [size],
    inStock: snapshot.maxStock > 0,
    stockCount: snapshot.maxStock,
    createdAt: "",
  };
}

function adaptServerItemToCartItem(item: AdaptedCartItem): CartItem {
  const product: CatalogProduct = {
    id: item.productId || item.itemId,
    slug: item.slug,
    sku: item.sku,
    name: item.name,
    description: "",
    category: "FitWear",
    categorySlugs: [],
    priceEgp: item.finalUnitPriceEgp,
    compareAtPriceEgp:
      item.discountApplied && item.originalUnitPriceEgp > item.finalUnitPriceEgp
        ? item.originalUnitPriceEgp
        : undefined,
    href: item.slug ? `/products/${item.slug}` : "/shop",
    image: item.image,
    imageAlt: item.imageAlt,
    gallery: item.image ? [{ src: item.image, alt: item.imageAlt }] : [],
    colors: item.color ? [{ name: item.color, hex: item.colorHex }] : [],
    sizes: item.size ? [item.size] : [],
    inStock: item.inStock,
    stockCount: item.availableStock,
    createdAt: "",
  };

  return {
    key: item.itemId,
    backendItemId: item.itemId,
    productId: item.productId,
    variantId: item.variantId,
    color: item.color || "—",
    size: item.size || "—",
    sku: item.sku,
    quantity: item.quantity,
    product,
    originalUnitPriceEgp: item.originalUnitPriceEgp,
    unitPriceEgp: item.finalUnitPriceEgp,
    lineSubtotalEgp: item.lineSubtotalEgp,
    maxStock: item.availableStock,
    available: item.available,
    inStock: item.inStock,
    stockWarning: item.stockWarning,
    unavailableReason: item.unavailableReason,
  };
}

function sanitizeGuestItems(rawItems: unknown): StoredCartItem[] {
  if (!Array.isArray(rawItems)) return [];

  const merged = new Map<string, StoredCartItem>();

  for (const entry of rawItems) {
    if (!entry || typeof entry !== "object") continue;
    const candidate = entry as Partial<StoredCartItem>;
    if (
      typeof candidate.productId !== "string" ||
      typeof candidate.color !== "string" ||
      typeof candidate.size !== "string"
    ) {
      continue;
    }

    const legacy = findLegacyCatalogProduct(candidate.productId);
    const snapshot = candidate.snapshot;
    const maxStock = snapshot?.maxStock ?? legacy?.stockCount ?? 0;

    if (!snapshot && (!legacy || !legacy.inStock || legacy.stockCount <= 0)) {
      continue;
    }

    const rawQty =
      typeof candidate.quantity === "number" &&
      Number.isFinite(candidate.quantity)
        ? Math.floor(candidate.quantity)
        : 1;
    const clampedQty =
      maxStock > 0 ? Math.max(1, Math.min(rawQty, maxStock)) : Math.max(1, rawQty);

    const key = buildCartItemKey(
      candidate.productId,
      candidate.color,
      candidate.size,
      candidate.variantId,
    );
    const existing = merged.get(key);
    if (existing) {
      const nextQty = existing.quantity + clampedQty;
      existing.quantity = maxStock > 0 ? Math.min(nextQty, maxStock) : nextQty;
    } else {
      merged.set(key, {
        productId: candidate.productId,
        variantId:
          typeof candidate.variantId === "string"
            ? candidate.variantId
            : undefined,
        color: candidate.color,
        size: candidate.size,
        quantity: clampedQty,
        snapshot,
      });
    }
  }

  return Array.from(merged.values());
}

// External localStorage-backed guest cart store (hydration-safe)
const listeners = new Set<() => void>();
let cachedRawJson: string | null | undefined = undefined;
let cachedGuestCart: PersistedGuestCart = EMPTY_GUEST_CART;

function emitGuestCartChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function readGuestCartSnapshot(): PersistedGuestCart {
  if (typeof window === "undefined") return EMPTY_GUEST_CART;

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRawJson) {
      return cachedGuestCart;
    }

    cachedRawJson = raw;
    if (!raw) {
      cachedGuestCart = EMPTY_GUEST_CART;
      return cachedGuestCart;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedGuestCart>;
    cachedGuestCart = {
      items: sanitizeGuestItems(parsed.items),
    };
    return cachedGuestCart;
  } catch {
    cachedRawJson = null;
    cachedGuestCart = EMPTY_GUEST_CART;
    return cachedGuestCart;
  }
}

function getServerGuestCartSnapshot(): PersistedGuestCart {
  return EMPTY_GUEST_CART;
}

function writeGuestCart(next: PersistedGuestCart) {
  const sanitized: PersistedGuestCart = {
    items: sanitizeGuestItems(next.items),
  };
  const serialized = JSON.stringify(sanitized);
  cachedRawJson = serialized;
  cachedGuestCart = sanitized;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }

  emitGuestCartChange();
}

function clearGuestCartStorage() {
  writeGuestCart(EMPTY_GUEST_CART);
}

function subscribeToGuestCart(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      cachedRawJson = undefined;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

export interface CartContextValue {
  items: CartItem[];
  mode: "guest" | "authenticated";
  isHydrated: boolean;
  isLoading: boolean;
  isMutating: boolean;
  cartError: string | null;
  migrationError: string | null;
  migrationWarnings: string[];
  unavailableItemCount: number;
  itemCount: number;
  originalSubtotalEgp: number;
  subtotalEgp: number;
  discountEgp: number;
  estimatedShippingEgp: number;
  totalEgp: number;
  appliedPromo: PromoCodeDefinition | null;
  isDrawerOpen: boolean;
  lastAddedItemKey: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  clearCartError: () => void;
  refreshCart: () => Promise<void>;
  retryMigration: () => Promise<void>;
  addItem: (input: AddToCartInput) => Promise<AddToCartResult>;
  updateQuantity: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyPromoCode: (rawCode: string) => PromoApplyResult;
  removePromoCode: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isInitialized } = useAuth();
  const toast = useToast();
  const activeUserId = isAuthenticated && user ? user.id : null;

  const guestCart = useSyncExternalStore(
    subscribeToGuestCart,
    readGuestCartSnapshot,
    getServerGuestCartSnapshot,
  );
  const isClientHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );

  // Authenticated Backend cart state (scoped strictly to activeUserId)
  const [serverState, setServerState] = useState<{
    userId: string | null;
    cart: AdaptedCart | null;
    error: string | null;
  }>({ userId: null, cart: null, error: null });

  const [isMutating, setIsMutating] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [migrationWarnings, setMigrationWarnings] = useState<string[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastAddedItemKey, setLastAddedItemKey] = useState<string | null>(null);
  const [syncNonce, setSyncNonce] = useState(0);

  const syncedUserRef = useRef<string | null>(null);

  // Sync Backend cart & migrate guest items whenever authenticated user changes
  useEffect(() => {
    if (!isInitialized) return;

    if (!activeUserId) {
      syncedUserRef.current = null;
      return;
    }

    const controller = new AbortController();
    const pendingGuestItems = readGuestCartSnapshot().items;

    const runSync = async () => {
      try {
        if (pendingGuestItems.length > 0) {
          const migration = await migrateGuestCartToBackend(pendingGuestItems);
          if (controller.signal.aborted) return;

          if (migration.success && migration.cart) {
            clearGuestCartStorage();
            syncedUserRef.current = activeUserId;
            setServerState({
              userId: activeUserId,
              cart: migration.cart,
              error: null,
            });
            setMigrationError(null);
            setMigrationWarnings(migration.warnings);
            if (migration.warnings.length > 0) {
              toast.warning(migration.warnings[0], {
                title: "Shopping Bag Updated",
                dedupeKey: "cart-migration-warning",
              });
            } else {
              toast.success("Your guest bag items were merged into your account.", {
                title: "Bag Synced",
                dedupeKey: "cart-migration-success",
              });
            }
          } else {
            // Preserve guest cart in localStorage on failure and surface clear error
            setServerState({
              userId: activeUserId,
              cart: migration.cart,
              error: null,
            });
            const migrationMessage =
              migration.error ??
              "Unable to merge your guest bag items. Your guest bag was preserved.";
            setMigrationError(migrationMessage);
            setMigrationWarnings(migration.warnings);
            toast.warning(migrationMessage, {
              title: "Bag Sync Incomplete",
              dedupeKey: "cart-migration-error",
            });
          }
          return;
        }

        const cart = await fetchBackendCart(controller.signal);
        if (controller.signal.aborted) return;
        syncedUserRef.current = activeUserId;
        setServerState({ userId: activeUserId, cart, error: null });
        setMigrationError(null);
      } catch (error) {
        if (controller.signal.aborted) return;
        setServerState({
          userId: activeUserId,
          cart: null,
          error: isApiError(error)
            ? error.message
            : "Unable to load your shopping bag from the server.",
        });
      }
    };

    void runSync();

    return () => controller.abort();
  }, [isInitialized, activeUserId, syncNonce, toast]);

  const isAuthMode = Boolean(activeUserId);
  const activeBackendCart =
    isAuthMode && serverState.userId === activeUserId ? serverState.cart : null;
  const activeLoadError =
    isAuthMode && serverState.userId === activeUserId ? serverState.error : null;
  const isBackendLoading =
    isAuthMode && serverState.userId !== activeUserId;

  // Derive CartItems: Backend is authoritative for authenticated users; localStorage for guests
  const items: CartItem[] = useMemo(() => {
    if (isAuthMode) {
      if (!activeBackendCart) return [];
      return activeBackendCart.items.map(adaptServerItemToCartItem);
    }

    const resolved: CartItem[] = [];
    for (const stored of guestCart.items) {
      const legacy = findLegacyCatalogProduct(stored.productId);
      const product = stored.snapshot
        ? buildSnapshotCatalogProduct(
            stored.productId,
            stored.color,
            stored.size,
            stored.snapshot,
          )
        : legacy;

      if (!product) continue;

      const maxStock = stored.snapshot?.maxStock ?? product.stockCount;
      if (maxStock <= 0) continue;

      const safeQty = Math.max(1, Math.min(stored.quantity, maxStock));
      const unitPrice = product.priceEgp;
      const originalPrice = product.compareAtPriceEgp ?? unitPrice;

      resolved.push({
        key: buildCartItemKey(
          stored.productId,
          stored.color,
          stored.size,
          stored.variantId,
        ),
        productId: stored.productId,
        variantId: stored.variantId,
        color: stored.color,
        size: stored.size,
        sku: product.sku,
        quantity: safeQty,
        product,
        originalUnitPriceEgp: originalPrice,
        unitPriceEgp: unitPrice,
        lineSubtotalEgp: unitPrice * safeQty,
        maxStock,
        available: true,
        inStock: safeQty <= maxStock,
        stockWarning: null,
        unavailableReason: null,
      });
    }
    return resolved;
  }, [isAuthMode, activeBackendCart, guestCart.items]);

  const itemCount = useMemo(() => {
    if (isAuthMode && activeBackendCart) {
      return activeBackendCart.summary.totalItemCount;
    }
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [isAuthMode, activeBackendCart, items]);

  const originalSubtotalEgp = useMemo(() => {
    if (isAuthMode && activeBackendCart) {
      return activeBackendCart.summary.originalSubtotalEgp;
    }
    return items.reduce(
      (sum, item) => sum + item.originalUnitPriceEgp * item.quantity,
      0,
    );
  }, [isAuthMode, activeBackendCart, items]);

  const subtotalEgp = useMemo(() => {
    if (isAuthMode && activeBackendCart) {
      return activeBackendCart.summary.subtotalEgp;
    }
    return items.reduce((sum, item) => sum + item.lineSubtotalEgp, 0);
  }, [isAuthMode, activeBackendCart, items]);

  const discountEgp = useMemo(() => {
    if (isAuthMode && activeBackendCart) {
      return activeBackendCart.summary.totalDiscountEgp;
    }
    return Math.max(0, originalSubtotalEgp - subtotalEgp);
  }, [isAuthMode, activeBackendCart, originalSubtotalEgp, subtotalEgp]);

  const unavailableItemCount =
    isAuthMode && activeBackendCart
      ? activeBackendCart.summary.unavailableItemCount
      : 0;

  // Shipping is calculated at checkout via Backend shipping zones (no fake 2,000 EGP threshold)
  const estimatedShippingEgp = 0;
  const totalEgp = subtotalEgp;

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const clearCartError = useCallback(() => {
    setMutationError(null);
    setMigrationError(null);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!activeUserId) return;
    setMutationError(null);
    try {
      const cart = await fetchBackendCart();
      setServerState({ userId: activeUserId, cart, error: null });
    } catch (error) {
      setServerState({
        userId: activeUserId,
        cart: null,
        error: isApiError(error)
          ? error.message
          : "Unable to refresh your shopping bag.",
      });
    }
  }, [activeUserId]);

  const retryMigration = useCallback(async () => {
    if (!activeUserId) return;
    setMigrationError(null);
    setSyncNonce((n) => n + 1);
  }, [activeUserId]);

  const addItem = useCallback(
    async (input: AddToCartInput): Promise<AddToCartResult> => {
      const qtyToAdd = Math.max(1, Math.floor(input.quantity ?? 1));
      setMutationError(null);

      // Authenticated users: Backend `/cart/items` is the sole source of truth
      if (activeUserId) {
        if (!isValidObjectId(input.productId) || !isValidObjectId(input.variantId)) {
          const msg =
            "This item cannot be added because a valid product variant ID is missing.";
          setMutationError(msg);
          return { success: false, error: msg };
        }

        setIsMutating(true);
        try {
          const updatedCart = await addBackendCartItem({
            productId: input.productId,
            variantId: input.variantId,
            quantity: qtyToAdd,
          });
          setServerState({
            userId: activeUserId,
            cart: updatedCart,
            error: null,
          });

          const addedItem = updatedCart.items.find(
            (i) =>
              i.productId === input.productId &&
              i.variantId === input.variantId,
          );
          const key = addedItem?.itemId ?? input.variantId;
          setLastAddedItemKey(key);
          if (input.openDrawer !== false) {
            setIsDrawerOpen(true);
          }
          toast.success(
            addedItem?.name
              ? `${addedItem.name} added to your bag.`
              : "Item added to your shopping bag.",
            {
              title: "Added to Bag",
              dedupeKey: `cart-add-${key}`,
            },
          );
          return { success: true, key };
        } catch (error) {
          const msg = isApiError(error)
            ? error.message
            : "Unable to add this item to your shopping bag.";
          setMutationError(msg);
          toast.apiError(error, "Unable to add this item to your shopping bag.", {
            dedupeKey: "cart-add-error",
          });
          return { success: false, error: msg };
        } finally {
          setIsMutating(false);
        }
      }

      // Guest users: persist in localStorage
      const legacy = findLegacyCatalogProduct(input.productId);
      const maxStock = input.snapshot?.maxStock ?? legacy?.stockCount ?? 0;

      if (!input.snapshot && !legacy) {
        toast.error("Product details are unavailable.", {
          dedupeKey: "cart-add-unavailable",
        });
        return { success: false, error: "Product details are unavailable." };
      }
      if (maxStock <= 0) {
        toast.warning("This item is currently out of stock.", {
          dedupeKey: "cart-add-oos",
        });
        return {
          success: false,
          error: "This item is currently out of stock.",
        };
      }

      const currentGuest = readGuestCartSnapshot();
      const key = buildCartItemKey(
        input.productId,
        input.color,
        input.size,
        input.variantId,
      );
      let cappedAtStock = false;

      const index = currentGuest.items.findIndex(
        (item) =>
          buildCartItemKey(
            item.productId,
            item.color,
            item.size,
            item.variantId,
          ) === key,
      );

      let nextItems: StoredCartItem[];
      if (index >= 0) {
        const existing = currentGuest.items[index];
        const combined = existing.quantity + qtyToAdd;
        const nextQty = Math.min(combined, maxStock);
        if (combined > maxStock) cappedAtStock = true;
        nextItems = [...currentGuest.items];
        nextItems[index] = {
          ...existing,
          quantity: nextQty,
          snapshot: input.snapshot ?? existing.snapshot,
        };
      } else {
        const initialQty = Math.min(qtyToAdd, maxStock);
        if (qtyToAdd > maxStock) cappedAtStock = true;
        nextItems = [
          {
            productId: input.productId,
            variantId: input.variantId,
            color: input.color,
            size: input.size,
            quantity: initialQty,
            snapshot: input.snapshot,
          },
          ...currentGuest.items,
        ];
      }

      writeGuestCart({ items: nextItems });
      setLastAddedItemKey(key);
      if (input.openDrawer !== false) {
        setIsDrawerOpen(true);
      }
      if (cappedAtStock) {
        toast.warning(
          `Quantity adjusted to maximum available stock (${maxStock}).`,
          { title: "Stock Limit Reached", dedupeKey: `cart-cap-${key}` },
        );
      } else {
        toast.success(
          input.snapshot?.name
            ? `${input.snapshot.name} added to your bag.`
            : "Item added to your shopping bag.",
          { title: "Added to Bag", dedupeKey: `cart-add-${key}` },
        );
      }
      return { success: true, key, cappedAtStock };
    },
    [activeUserId, toast],
  );

  const updateQuantity = useCallback(
    async (key: string, quantity: number) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      setMutationError(null);

      if (activeUserId) {
        setIsMutating(true);
        try {
          const updatedCart = await updateBackendCartItem(key, safeQty);
          setServerState({
            userId: activeUserId,
            cart: updatedCart,
            error: null,
          });
        } catch (error) {
          setMutationError(
            isApiError(error)
              ? error.message
              : "Unable to update item quantity.",
          );
          toast.apiError(error, "Unable to update item quantity.", {
            dedupeKey: `cart-qty-error-${key}`,
          });
        } finally {
          setIsMutating(false);
        }
        return;
      }

      const currentGuest = readGuestCartSnapshot();
      const nextItems = currentGuest.items.flatMap((item) => {
        if (
          buildCartItemKey(
            item.productId,
            item.color,
            item.size,
            item.variantId,
          ) !== key
        ) {
          return [item];
        }
        const maxStock =
          item.snapshot?.maxStock ??
          findLegacyCatalogProduct(item.productId)?.stockCount ??
          0;
        if (maxStock <= 0) return [];
        return [{ ...item, quantity: Math.max(1, Math.min(safeQty, maxStock)) }];
      });
      writeGuestCart({ items: nextItems });
    },
    [activeUserId, toast],
  );

  const removeItem = useCallback(
    async (key: string) => {
      setMutationError(null);

      if (activeUserId) {
        setIsMutating(true);
        try {
          const updatedCart = await removeBackendCartItem(key);
          setServerState({
            userId: activeUserId,
            cart: updatedCart,
            error: null,
          });
          toast.info("Item removed from your shopping bag.", {
            dedupeKey: `cart-remove-${key}`,
          });
        } catch (error) {
          setMutationError(
            isApiError(error)
              ? error.message
              : "Unable to remove item from your bag.",
          );
          toast.apiError(error, "Unable to remove item from your bag.", {
            dedupeKey: `cart-remove-error-${key}`,
          });
        } finally {
          setIsMutating(false);
        }
        return;
      }

      const currentGuest = readGuestCartSnapshot();
      const nextItems = currentGuest.items.filter(
        (item) =>
          buildCartItemKey(
            item.productId,
            item.color,
            item.size,
            item.variantId,
          ) !== key,
      );
      writeGuestCart({ items: nextItems });
      toast.info("Item removed from your shopping bag.", {
        dedupeKey: `cart-remove-${key}`,
      });
    },
    [activeUserId, toast],
  );

  const clearCart = useCallback(async () => {
    setMutationError(null);

    if (activeUserId) {
      setIsMutating(true);
      try {
        const updatedCart = await clearBackendCart();
        setServerState({
          userId: activeUserId,
          cart: updatedCart,
          error: null,
        });
        setLastAddedItemKey(null);
        toast.info("Shopping bag cleared.", { dedupeKey: "cart-clear" });
      } catch (error) {
        setMutationError(
          isApiError(error) ? error.message : "Unable to clear your bag.",
        );
        toast.apiError(error, "Unable to clear your bag.", {
          dedupeKey: "cart-clear-error",
        });
      } finally {
        setIsMutating(false);
      }
      return;
    }

    clearGuestCartStorage();
    setLastAddedItemKey(null);
    toast.info("Shopping bag cleared.", { dedupeKey: "cart-clear" });
  }, [activeUserId, toast]);

  // Promo codes are not supported by Backend; keep safe no-op stubs for legacy callers
  const applyPromoCode = useCallback((): PromoApplyResult => {
    return {
      status: "invalid",
      message: "Promotional codes are not currently supported.",
    };
  }, []);

  const removePromoCode = useCallback(() => {}, []);

  const cartError = mutationError ?? activeLoadError;
  const isHydrated = isClientHydrated && isInitialized && !isBackendLoading;
  const isLoading = !isInitialized || isBackendLoading;
  const mode: "guest" | "authenticated" = isAuthMode ? "authenticated" : "guest";

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      mode,
      isHydrated,
      isLoading,
      isMutating,
      cartError,
      migrationError,
      migrationWarnings,
      unavailableItemCount,
      itemCount,
      originalSubtotalEgp,
      subtotalEgp,
      discountEgp,
      estimatedShippingEgp,
      totalEgp,
      appliedPromo: null,
      isDrawerOpen,
      lastAddedItemKey,
      openDrawer,
      closeDrawer,
      clearCartError,
      refreshCart,
      retryMigration,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyPromoCode,
      removePromoCode,
    }),
    [
      items,
      mode,
      isHydrated,
      isLoading,
      isMutating,
      cartError,
      migrationError,
      migrationWarnings,
      unavailableItemCount,
      itemCount,
      originalSubtotalEgp,
      subtotalEgp,
      discountEgp,
      estimatedShippingEgp,
      totalEgp,
      isDrawerOpen,
      lastAddedItemKey,
      openDrawer,
      closeDrawer,
      clearCartError,
      refreshCart,
      retryMigration,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyPromoCode,
      removePromoCode,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
