"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_ORDERS,
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_ADMIN_PROMOTIONS,
  INITIAL_ADMIN_SETTINGS,
  INITIAL_ADMIN_SHIPPING_ZONES,
} from "@/features/admin/data/mock-admin-data";
import type {
  AdminCategory,
  AdminOrder,
  AdminProduct,
  AdminPromotion,
  AdminSettings,
  AdminShippingZone,
} from "@/features/admin/types/admin";

function createLocalStorageStore<T>(storageKey: string, initialValue: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined = undefined;
  let cachedData: T = initialValue;

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const read = (): T => {
    if (typeof window === "undefined") return initialValue;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw === cachedRaw) return cachedData;
      cachedRaw = raw;
      if (!raw) {
        cachedData = initialValue;
        return cachedData;
      }
      cachedData = JSON.parse(raw) as T;
      return cachedData;
    } catch {
      cachedRaw = null;
      cachedData = initialValue;
      return cachedData;
    }
  };

  const getServer = (): T => initialValue;

  const write = (next: T) => {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedData = next;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, serialized);
      } catch {
        // Ignore quota errors
      }
    }
    emit();
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        cachedRaw = undefined;
        listener();
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  };

  return { read, getServer, write, subscribe };
}

const productsStore = createLocalStorageStore<AdminProduct[]>(
  "fitwear_admin_products_v1",
  INITIAL_ADMIN_PRODUCTS,
);
const categoriesStore = createLocalStorageStore<AdminCategory[]>(
  "fitwear_admin_categories_v1",
  INITIAL_ADMIN_CATEGORIES,
);
const ordersStore = createLocalStorageStore<AdminOrder[]>(
  "fitwear_admin_orders_v1",
  INITIAL_ADMIN_ORDERS,
);
const promotionsStore = createLocalStorageStore<AdminPromotion[]>(
  "fitwear_admin_promotions_v1",
  INITIAL_ADMIN_PROMOTIONS,
);
const shippingStore = createLocalStorageStore<AdminShippingZone[]>(
  "fitwear_admin_shipping_v1",
  INITIAL_ADMIN_SHIPPING_ZONES,
);
const settingsStore = createLocalStorageStore<AdminSettings>(
  "fitwear_admin_settings_v1",
  INITIAL_ADMIN_SETTINGS,
);

export function useAdminProducts() {
  const products = useSyncExternalStore(
    productsStore.subscribe,
    productsStore.read,
    productsStore.getServer,
  );

  const setProducts = useCallback(
    (updater: (prev: AdminProduct[]) => AdminProduct[]) => {
      productsStore.write(updater(productsStore.read()));
    },
    [],
  );

  return { products, setProducts };
}

export function useAdminCategories() {
  const categories = useSyncExternalStore(
    categoriesStore.subscribe,
    categoriesStore.read,
    categoriesStore.getServer,
  );

  const setCategories = useCallback(
    (updater: (prev: AdminCategory[]) => AdminCategory[]) => {
      categoriesStore.write(updater(categoriesStore.read()));
    },
    [],
  );

  return { categories, setCategories };
}

export function useAdminOrders() {
  const orders = useSyncExternalStore(
    ordersStore.subscribe,
    ordersStore.read,
    ordersStore.getServer,
  );

  const setOrders = useCallback(
    (updater: (prev: AdminOrder[]) => AdminOrder[]) => {
      ordersStore.write(updater(ordersStore.read()));
    },
    [],
  );

  return { orders, setOrders };
}

export function useAdminPromotions() {
  const promotions = useSyncExternalStore(
    promotionsStore.subscribe,
    promotionsStore.read,
    promotionsStore.getServer,
  );

  const setPromotions = useCallback(
    (updater: (prev: AdminPromotion[]) => AdminPromotion[]) => {
      promotionsStore.write(updater(promotionsStore.read()));
    },
    [],
  );

  return { promotions, setPromotions };
}

export function useAdminShippingZones() {
  const zones = useSyncExternalStore(
    shippingStore.subscribe,
    shippingStore.read,
    shippingStore.getServer,
  );

  const setZones = useCallback(
    (updater: (prev: AdminShippingZone[]) => AdminShippingZone[]) => {
      shippingStore.write(updater(shippingStore.read()));
    },
    [],
  );

  return { zones, setZones };
}

export function useAdminSettings() {
  const settings = useSyncExternalStore(
    settingsStore.subscribe,
    settingsStore.read,
    settingsStore.getServer,
  );

  const saveSettings = useCallback((next: AdminSettings) => {
    settingsStore.write(next);
  }, []);

  return { settings, saveSettings };
}
