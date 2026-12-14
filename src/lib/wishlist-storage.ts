export const WISHLIST_STORAGE_KEY = "fitwear_wishlist_v1";

const EMPTY_IDS: string[] = [];
const SAFE_PRODUCT_ID_PATTERN = /^[a-zA-Z0-9_-]{3,64}$/;
export const MONGODB_OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedIds: string[] = EMPTY_IDS;

function emitGuestWishlistChange() {
  for (const listener of listeners) {
    listener();
  }
}

/**
 * Sanitizes guest wishlist product IDs safely.
 * Accepts both MongoDB ObjectIds and storefront slug/catalog IDs while rejecting
 * arbitrary/malformed strings or non-string values. Never stores auth tokens.
 */
export function sanitizeGuestWishlistIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return EMPTY_IDS;
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const entry of raw) {
    if (typeof entry !== "string") continue;
    const trimmed = entry.trim();
    if (!trimmed || !SAFE_PRODUCT_ID_PATTERN.test(trimmed)) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    unique.push(trimmed);
  }

  return unique.length > 0 ? unique : EMPTY_IDS;
}

export function isMongoObjectId(id: string): boolean {
  return MONGODB_OBJECT_ID_PATTERN.test(id.trim());
}

export function readGuestWishlistIds(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (raw === cachedRaw) return cachedIds;

    cachedRaw = raw;
    if (!raw) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }

    cachedIds = sanitizeGuestWishlistIds(JSON.parse(raw));
    return cachedIds;
  } catch {
    cachedRaw = null;
    cachedIds = EMPTY_IDS;
    return cachedIds;
  }
}

export function getServerGuestWishlistIds(): string[] {
  return EMPTY_IDS;
}

export function writeGuestWishlistIds(nextIds: string[]): string[] {
  const sanitized = sanitizeGuestWishlistIds(nextIds);
  const serialized = JSON.stringify(sanitized);
  cachedRaw = sanitized.length > 0 ? serialized : null;
  cachedIds = sanitized;

  if (typeof window !== "undefined") {
    try {
      if (sanitized.length === 0) {
        window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
      } else {
        window.localStorage.setItem(WISHLIST_STORAGE_KEY, serialized);
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  emitGuestWishlistChange();
  return sanitized;
}

export function clearGuestWishlistIds(): void {
  writeGuestWishlistIds([]);
}

export function subscribeGuestWishlist(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === WISHLIST_STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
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
