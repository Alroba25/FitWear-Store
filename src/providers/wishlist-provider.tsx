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
import type {
  AdaptedWishlist,
  AdaptedWishlistItem,
} from "@/lib/adapters/wishlist.adapter";
import {
  clearGuestWishlistIds,
  getServerGuestWishlistIds,
  isMongoObjectId,
  readGuestWishlistIds,
  subscribeGuestWishlist,
  writeGuestWishlistIds,
} from "@/lib/wishlist-storage";
import { useTranslation } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import {
  addBackendWishlistItem,
  clearBackendWishlist,
  fetchBackendWishlist,
  migrateGuestWishlistToBackend,
  removeBackendWishlistItem,
} from "@/services/wishlist.service";
import { isApiError } from "@/types/api";
import type { CatalogProduct } from "@/types/catalog";

function subscribeHydration(): () => void {
  return () => {};
}

const EMPTY_ADAPTED_WISHLIST: AdaptedWishlist = {
  items: [],
  productIds: [],
  availableProducts: [],
  unavailableItems: [],
  totalItemCount: 0,
  availableItemCount: 0,
  unavailableItemCount: 0,
};

export interface WishlistContextValue {
  mode: "guest" | "authenticated";
  productIds: string[];
  items: CatalogProduct[];
  unavailableItems: AdaptedWishlistItem[];
  count: number;
  isHydrated: boolean;
  isLoading: boolean;
  isMutating: boolean;
  wishlistError: string | null;
  migrationError: string | null;
  isProductPending: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  retryMigration: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isInitialized } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();

  const activeUserId = isAuthenticated && user ? user.id : null;
  const mode: "guest" | "authenticated" = activeUserId ? "authenticated" : "guest";

  const guestIds = useSyncExternalStore(
    subscribeGuestWishlist,
    readGuestWishlistIds,
    getServerGuestWishlistIds,
  );
  const isClientHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );

  const [refreshToken, setRefreshToken] = useState(0);
  const [backendState, setBackendState] = useState<{
    userId: string | null;
    token: number;
    wishlist: AdaptedWishlist;
    error: string | null;
    migrationError: string | null;
  }>({
    userId: null,
    token: -1,
    wishlist: EMPTY_ADAPTED_WISHLIST,
    error: null,
    migrationError: null,
  });

  const [isMutating, setIsMutating] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());
  const pendingIdsRef = useRef<Set<string>>(new Set());
  const migratingForUserRef = useRef<string | null>(null);

  // Synchronize authenticated user's wishlist from Backend + migrate guest items safely
  useEffect(() => {
    if (!isInitialized) return;

    if (!activeUserId) {
      migratingForUserRef.current = null;
      return;
    }

    const controller = new AbortController();
    const targetUserId = activeUserId;
    const currentToken = refreshToken;

    async function hydrateAndMigrate() {
      try {
        let serverWishlist = await fetchBackendWishlist(controller.signal);
        if (controller.signal.aborted) return;

        let nextMigrationError: string | null = null;

        // Migrate any guest localStorage wishlist items on login
        const pendingGuestIds = readGuestWishlistIds();
        if (
          pendingGuestIds.length > 0 &&
          migratingForUserRef.current !== `${targetUserId}:${currentToken}`
        ) {
          migratingForUserRef.current = `${targetUserId}:${currentToken}`;
          const migration = await migrateGuestWishlistToBackend(
            pendingGuestIds,
            serverWishlist,
          );
          if (controller.signal.aborted) return;

          if (migration.wishlist) {
            serverWishlist = migration.wishlist;
          }

          if (migration.hadPartialFailure) {
            // Preserve only failed IDs so retry will not duplicate migrated items
            writeGuestWishlistIds(migration.failedIds);
            nextMigrationError = t("wishlist.migrationErrorMsg");
          } else {
            clearGuestWishlistIds();
            nextMigrationError = null;
          }
        }

        setBackendState({
          userId: targetUserId,
          token: currentToken,
          wishlist: serverWishlist,
          error: null,
          migrationError: nextMigrationError,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        setBackendState({
          userId: targetUserId,
          token: currentToken,
          wishlist: EMPTY_ADAPTED_WISHLIST,
          error: isApiError(error)
            ? error.message
            : t("wishlist.loadErrorTitle"),
          migrationError: null,
        });
      }
    }

    void hydrateAndMigrate();
    return () => controller.abort();
  }, [isInitialized, activeUserId, refreshToken, t]);

  const isAuthLoadedForCurrentUser =
    activeUserId !== null &&
    backendState.userId === activeUserId &&
    backendState.token === refreshToken;

  const isLoading =
    !isClientHydrated ||
    !isInitialized ||
    (activeUserId !== null && !isAuthLoadedForCurrentUser);

  const activeWishlist =
    activeUserId !== null && backendState.userId === activeUserId
      ? backendState.wishlist
      : EMPTY_ADAPTED_WISHLIST;

  const wishlistError =
    activeUserId !== null && backendState.userId === activeUserId
      ? backendState.error
      : null;

  const migrationError =
    activeUserId !== null && backendState.userId === activeUserId
      ? backendState.migrationError
      : null;

  const productIds = useMemo(
    () => (activeUserId ? activeWishlist.productIds : guestIds),
    [activeUserId, activeWishlist.productIds, guestIds],
  );

  const idSet = useMemo(() => new Set(productIds), [productIds]);

  const items: CatalogProduct[] = useMemo(() => {
    if (activeUserId) {
      // Authenticated users: Backend is strictly the source of truth (never mock fallback)
      return activeWishlist.availableProducts;
    }

    const resolved: CatalogProduct[] = [];
    for (const id of guestIds) {
      const product = getCatalogProductById(id);
      if (product) resolved.push(product);
    }
    return resolved;
  }, [activeUserId, activeWishlist.availableProducts, guestIds]);

  const unavailableItems = useMemo(
    () => (activeUserId ? activeWishlist.unavailableItems : []),
    [activeUserId, activeWishlist.unavailableItems],
  );

  const count = activeUserId ? activeWishlist.totalItemCount : guestIds.length;

  const isWishlisted = useCallback(
    (productId: string) => idSet.has(productId),
    [idSet],
  );

  const isProductPending = useCallback(
    (productId: string) => pendingIds.has(productId),
    [pendingIds],
  );

  const markPending = useCallback((productId: string, pending: boolean) => {
    const next = new Set(pendingIdsRef.current);
    if (pending) {
      next.add(productId);
    } else {
      next.delete(productId);
    }
    pendingIdsRef.current = next;
    setPendingIds(next);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const cleanId = productId.trim();
      if (!cleanId) return;
      if (pendingIdsRef.current.has(cleanId)) return;

      if (!activeUserId) {
        const current = readGuestWishlistIds();
        const exists = current.includes(cleanId);
        const next = exists
          ? current.filter((id) => id !== cleanId)
          : [cleanId, ...current];
        writeGuestWishlistIds(next);
        toast.info(
          exists ? t("wishlist.removedToast") : t("wishlist.addedToast"),
          {
            dedupeKey: `wishlist-guest-${cleanId}-${exists ? "rm" : "add"}`,
            category: "cartAndStock",
          },
        );
        return;
      }

      if (!isMongoObjectId(cleanId)) {
        toast.error(t("wishlist.loadErrorTitle"), {
          dedupeKey: `wishlist-invalid-${cleanId}`,
        });
        return;
      }

      const currentlySaved = idSet.has(cleanId);
      markPending(cleanId, true);
      setIsMutating(true);

      try {
        const updatedWishlist = currentlySaved
          ? await removeBackendWishlistItem(cleanId)
          : (await addBackendWishlistItem(cleanId)).wishlist;

        setBackendState((prev) => ({
          ...prev,
          userId: activeUserId,
          wishlist: updatedWishlist,
          error: null,
        }));

        toast.success(
          currentlySaved ? t("wishlist.removedToast") : t("wishlist.addedToast"),
          {
            dedupeKey: `wishlist-${cleanId}-${currentlySaved ? "rm" : "add"}`,
            category: "cartAndStock",
          },
        );
      } catch (error) {
        toast.apiError(error, undefined, {
          dedupeKey: `wishlist-err-${cleanId}`,
        });
      } finally {
        markPending(cleanId, false);
        setIsMutating(false);
      }
    },
    [activeUserId, idSet, markPending, t, toast],
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      const cleanId = productId.trim();
      if (!cleanId || pendingIdsRef.current.has(cleanId)) return;

      if (!activeUserId) {
        const current = readGuestWishlistIds();
        writeGuestWishlistIds(current.filter((id) => id !== cleanId));
        return;
      }

      markPending(cleanId, true);
      setIsMutating(true);

      try {
        const updatedWishlist = await removeBackendWishlistItem(cleanId);
        setBackendState((prev) => ({
          ...prev,
          userId: activeUserId,
          wishlist: updatedWishlist,
          error: null,
        }));
        toast.info(t("wishlist.removedToast"), {
          dedupeKey: `wishlist-rm-${cleanId}`,
          category: "cartAndStock",
        });
      } catch (error) {
        toast.apiError(error, undefined, {
          dedupeKey: `wishlist-rm-err-${cleanId}`,
        });
      } finally {
        markPending(cleanId, false);
        setIsMutating(false);
      }
    },
    [activeUserId, markPending, t, toast],
  );

  const clearWishlist = useCallback(async () => {
    if (!activeUserId) {
      clearGuestWishlistIds();
      toast.info(t("wishlist.clearedToast"), {
        dedupeKey: "wishlist-clear-guest",
        category: "cartAndStock",
      });
      return;
    }

    setIsMutating(true);
    try {
      const cleared = await clearBackendWishlist();
      setBackendState((prev) => ({
        ...prev,
        userId: activeUserId,
        wishlist: cleared,
        error: null,
      }));
      toast.info(t("wishlist.clearedToast"), {
        dedupeKey: "wishlist-clear-auth",
        category: "cartAndStock",
      });
    } catch (error) {
      toast.apiError(error, undefined, {
        dedupeKey: "wishlist-clear-err",
      });
    } finally {
      setIsMutating(false);
    }
  }, [activeUserId, t, toast]);

  const refreshWishlist = useCallback(async () => {
    if (!activeUserId) return;
    setRefreshToken((prev) => prev + 1);
  }, [activeUserId]);

  const retryMigration = useCallback(async () => {
    if (!activeUserId) return;
    migratingForUserRef.current = null;
    setRefreshToken((prev) => prev + 1);
  }, [activeUserId]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      mode,
      productIds,
      items,
      unavailableItems,
      count,
      isHydrated: isClientHydrated && isInitialized,
      isLoading,
      isMutating,
      wishlistError,
      migrationError,
      isProductPending,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
      refreshWishlist,
      retryMigration,
    }),
    [
      mode,
      productIds,
      items,
      unavailableItems,
      count,
      isClientHydrated,
      isInitialized,
      isLoading,
      isMutating,
      wishlistError,
      migrationError,
      isProductPending,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
      refreshWishlist,
      retryMigration,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
