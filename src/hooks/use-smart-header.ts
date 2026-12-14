"use client";

import { useEffect, useRef, useState } from "react";

export interface UseSmartHeaderOptions {
  /** Scroll position (px) below which the header is considered "at top". */
  topOffset?: number;
  /** Minimum scroll position (px) before the header can hide on scroll down. */
  hideThreshold?: number;
  /** Minimum scroll delta (px) required to toggle visibility, preventing flicker. */
  deltaThreshold?: number;
  /** Force the header to remain visible (e.g., when a drawer or search overlay is open). */
  forceVisible?: boolean;
}

export interface SmartHeaderState {
  isVisible: boolean;
  isAtTop: boolean;
}

/**
 * Smart sticky header scroll hook:
 * - Always visible at the top of the page.
 * - Smoothly hides when scrolling down past `hideThreshold`.
 * - Reappears immediately when scrolling up beyond `deltaThreshold`.
 * - Throttled with `requestAnimationFrame` to prevent flicker and layout jank.
 */
export function useSmartHeader({
  topOffset = 16,
  hideThreshold = 104,
  deltaThreshold = 8,
  forceVisible = false,
}: UseSmartHeaderOptions = {}): SmartHeaderState {
  const [isVisible, setIsVisible] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);
  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const updateHeaderState = () => {
      const currentY = Math.max(window.scrollY, 0);
      const lastY = lastScrollYRef.current;
      const delta = currentY - lastY;

      const atTop = currentY <= topOffset;
      setIsAtTop(atTop);

      if (forceVisible || atTop) {
        setIsVisible(true);
        lastScrollYRef.current = currentY;
        tickingRef.current = false;
        return;
      }

      if (Math.abs(delta) >= deltaThreshold) {
        if (delta > 0 && currentY > hideThreshold) {
          setIsVisible(false);
        } else if (delta < 0) {
          setIsVisible(true);
        }
        lastScrollYRef.current = currentY;
      }

      tickingRef.current = false;
    };

    const handleScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        window.requestAnimationFrame(updateHeaderState);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [topOffset, hideThreshold, deltaThreshold, forceVisible]);

  return {
    isVisible: forceVisible ? true : isVisible,
    isAtTop,
  };
}
