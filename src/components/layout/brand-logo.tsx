"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useSettings } from "@/providers/settings-provider";

export interface BrandLogoProps {
  /**
   * Controls which transparent logo asset is rendered:
   * - `"light"`: dark/gold transparent variant for light backgrounds (switches to white/gold in Dark Mode).
   * - `"dark"`: original white/gold transparent variant for dark backgrounds (Footer).
   */
  surface?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  href?: string;
  priority?: boolean;
  /** Optional explicit override used for previewing an unapplied logo in Admin Settings */
  overrideSrc?: string | null;
  className?: string;
}

const imageSizeClasses = {
  sm: "w-20 sm:w-22",
  md: "w-24 sm:w-28",
  lg: "w-32 sm:w-36",
} as const;

const LOGO_SRC = {
  light: "/images/fitwear-logo-dark.png",
  dark: "/images/fitwear-logo.png",
} as const;

/**
 * Renders the FitWear logo directly on its parent surface with no background
 * container or decorative framing, preserving its original aspect ratio.
 * Automatically respects browser-local custom logo preference and Dark Mode contrast.
 */
export function BrandLogo({
  surface = "light",
  size = "md",
  href = "/",
  priority = false,
  overrideSrc,
  className,
}: BrandLogoProps) {
  const { customLogoDataUrl, resolvedTheme } = useSettings();
  const activeCustomLogo =
    overrideSrc !== undefined ? overrideSrc : customLogoDataUrl;

  const effectiveSurface: "light" | "dark" =
    surface === "dark" || resolvedTheme === "dark" ? "dark" : "light";

  const logoImage = activeCustomLogo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={activeCustomLogo}
      alt="FitWear – Fashion Store"
      className={cn(
        "h-auto max-h-14 object-contain select-none transition-opacity duration-200 hover:opacity-85",
        imageSizeClasses[size],
        className,
      )}
    />
  ) : (
    <Image
      src={LOGO_SRC[effectiveSurface]}
      alt="FitWear – Fashion Store"
      width={180}
      height={120}
      priority={priority}
      className={cn(
        "h-auto object-contain select-none transition-opacity duration-200 hover:opacity-85",
        imageSizeClasses[size],
        className,
      )}
    />
  );

  if (!href) return logoImage;

  return (
    <Link
      href={href}
      aria-label="FitWear – Fashion Store Home"
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface rounded-[var(--radius-sm)]"
    >
      {logoImage}
    </Link>
  );
}
