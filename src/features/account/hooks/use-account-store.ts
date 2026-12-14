"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_DEMO_ADDRESSES,
  DEFAULT_DEMO_PROFILE,
} from "@/features/account/data/mock-account";
import type {
  AccountProfile,
  SavedAddress,
} from "@/features/account/types/account";

const PROFILE_STORAGE_KEY = "fitwear_demo_profile_v1";
const ADDRESSES_STORAGE_KEY = "fitwear_demo_addresses_v1";

// --- Demo Profile External Store ---
const profileListeners = new Set<() => void>();
let cachedProfileRaw: string | null | undefined = undefined;
let cachedProfile: AccountProfile = DEFAULT_DEMO_PROFILE;

function emitProfileChange() {
  for (const listener of profileListeners) listener();
}

function readProfileSnapshot(): AccountProfile {
  if (typeof window === "undefined") return DEFAULT_DEMO_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedProfileRaw) return cachedProfile;
    cachedProfileRaw = raw;
    if (!raw) {
      cachedProfile = DEFAULT_DEMO_PROFILE;
      return cachedProfile;
    }
    const parsed = JSON.parse(raw) as Partial<AccountProfile>;
    cachedProfile = {
      ...DEFAULT_DEMO_PROFILE,
      fullName:
        typeof parsed.fullName === "string"
          ? parsed.fullName
          : DEFAULT_DEMO_PROFILE.fullName,
      email:
        typeof parsed.email === "string"
          ? parsed.email
          : DEFAULT_DEMO_PROFILE.email,
      phone:
        typeof parsed.phone === "string"
          ? parsed.phone
          : DEFAULT_DEMO_PROFILE.phone,
    };
    return cachedProfile;
  } catch {
    cachedProfileRaw = null;
    cachedProfile = DEFAULT_DEMO_PROFILE;
    return cachedProfile;
  }
}

function getServerProfileSnapshot(): AccountProfile {
  return DEFAULT_DEMO_PROFILE;
}

function subscribeProfile(listener: () => void): () => void {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
}

export function useDemoProfile() {
  const profile = useSyncExternalStore(
    subscribeProfile,
    readProfileSnapshot,
    getServerProfileSnapshot,
  );

  const saveProfile = useCallback(
    (updates: Pick<AccountProfile, "fullName" | "email" | "phone">) => {
      const next: AccountProfile = {
        ...readProfileSnapshot(),
        ...updates,
      };
      const serialized = JSON.stringify(next);
      cachedProfileRaw = serialized;
      cachedProfile = next;
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(PROFILE_STORAGE_KEY, serialized);
        } catch {
          // Ignore quota errors
        }
      }
      emitProfileChange();
    },
    [],
  );

  return { profile, saveProfile };
}

// --- Demo Saved Addresses External Store ---
const addressListeners = new Set<() => void>();
let cachedAddressesRaw: string | null | undefined = undefined;
let cachedAddresses: SavedAddress[] = DEFAULT_DEMO_ADDRESSES;

function emitAddressesChange() {
  for (const listener of addressListeners) listener();
}

function ensureSingleDefault(list: SavedAddress[]): SavedAddress[] {
  if (list.length === 0) return list;
  const hasDefault = list.some((a) => a.isDefault);
  if (hasDefault) return list;
  return list.map((a, idx) => ({ ...a, isDefault: idx === 0 }));
}

function readAddressesSnapshot(): SavedAddress[] {
  if (typeof window === "undefined") return DEFAULT_DEMO_ADDRESSES;
  try {
    const raw = window.localStorage.getItem(ADDRESSES_STORAGE_KEY);
    if (raw === cachedAddressesRaw) return cachedAddresses;
    cachedAddressesRaw = raw;
    if (!raw) {
      cachedAddresses = DEFAULT_DEMO_ADDRESSES;
      return cachedAddresses;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      cachedAddresses = DEFAULT_DEMO_ADDRESSES;
      return cachedAddresses;
    }
    cachedAddresses = ensureSingleDefault(parsed as SavedAddress[]);
    return cachedAddresses;
  } catch {
    cachedAddressesRaw = null;
    cachedAddresses = DEFAULT_DEMO_ADDRESSES;
    return cachedAddresses;
  }
}

function getServerAddressesSnapshot(): SavedAddress[] {
  return DEFAULT_DEMO_ADDRESSES;
}

function writeAddresses(next: SavedAddress[]) {
  const normalized = ensureSingleDefault(next);
  const serialized = JSON.stringify(normalized);
  cachedAddressesRaw = serialized;
  cachedAddresses = normalized;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ADDRESSES_STORAGE_KEY, serialized);
    } catch {
      // Ignore quota errors
    }
  }
  emitAddressesChange();
}

function subscribeAddresses(listener: () => void): () => void {
  addressListeners.add(listener);
  return () => {
    addressListeners.delete(listener);
  };
}

export function useSavedAddresses() {
  const addresses = useSyncExternalStore(
    subscribeAddresses,
    readAddressesSnapshot,
    getServerAddressesSnapshot,
  );

  const addAddress = useCallback((address: Omit<SavedAddress, "id">) => {
    const current = readAddressesSnapshot();
    const newItem: SavedAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    const next = newItem.isDefault
      ? [newItem, ...current.map((a) => ({ ...a, isDefault: false }))]
      : [...current, newItem];
    writeAddresses(next);
  }, []);

  const updateAddress = useCallback((updated: SavedAddress) => {
    const current = readAddressesSnapshot();
    const next = current.map((item) => {
      if (item.id === updated.id) return updated;
      if (updated.isDefault) return { ...item, isDefault: false };
      return item;
    });
    writeAddresses(next);
  }, []);

  const deleteAddress = useCallback((id: string) => {
    const current = readAddressesSnapshot();
    writeAddresses(current.filter((item) => item.id !== id));
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    const current = readAddressesSnapshot();
    writeAddresses(
      current.map((item) => ({ ...item, isDefault: item.id === id })),
    );
  }, []);

  return {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  };
}
