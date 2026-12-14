const EGP_NUMBER_FORMATTER = new Intl.NumberFormat("en-US");

/**
 * Formats a numeric amount as Egyptian Pounds using a reusable Intl.NumberFormat instance.
 */
export function formatEgp(amount: number): string {
  return `${EGP_NUMBER_FORMATTER.format(amount)} EGP`;
}

/**
 * Derives 1–2 uppercase initials from a person's display name.
 */
export function getInitials(name: string, fallback = "U"): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
