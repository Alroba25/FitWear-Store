const DISALLOWED_RETURN_PREFIXES = ["/login", "/register"];

/**
 * Validates a return-URL query parameter to prevent open redirects and auth loops.
 * Accepts only same-origin relative paths starting with a single `/`.
 */
export function getSafeRedirectPath(
  rawNext: string | null | undefined,
  fallback = "/account",
): string {
  if (!rawNext) return fallback;

  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\r\n\t\\]/.test(trimmed)) return fallback;

  // Guard against encoded protocol / scheme tricks
  if (/^\/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return fallback;

  const pathnameOnly = trimmed.split(/[?#]/)[0] ?? "";
  if (
    DISALLOWED_RETURN_PREFIXES.some(
      (prefix) =>
        pathnameOnly === prefix || pathnameOnly.startsWith(`${prefix}/`),
    )
  ) {
    return fallback;
  }

  return trimmed;
}

/**
 * Builds a `/login` URL preserving a safe internal `next` return path.
 */
export function buildLoginUrl(returnPath?: string | null): string {
  const safe = getSafeRedirectPath(returnPath, "");
  if (!safe) return "/login";
  return `/login?next=${encodeURIComponent(safe)}`;
}
