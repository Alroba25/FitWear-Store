"use client";

import { useEffect, useRef } from "react";
import {
  classifyCursorTarget,
  shouldEnableCustomCursor,
  type CursorMode,
} from "@/lib/cursor-utils";

const INTERACTIVE_SELECTOR =
  'a[href], button, [role="button"], [role="link"], [role="tab"], [role="menuitem"], summary, label[for]';
const TEXT_CONTROL_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"]), textarea, select, [contenteditable="true"]';

/**
 * Minimal, GPU-accelerated FitWear custom cursor ring.
 * - Activates ONLY on fine-pointer devices when `prefers-reduced-motion` is not set.
 * - Preserves the native cursor, text selection, inputs, sliders, and drag-and-drop.
 * - Uses `requestAnimationFrame` + direct DOM transforms (zero React re-renders per mousemove).
 */
export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const finePointerMedia = window.matchMedia("(pointer: fine)");
    const reducedMotionMedia = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let active = false;
    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let visible = false;
    let mode: CursorMode = "default";

    const applyStyles = () => {
      const ring = ringRef.current;
      const dot = dotRef.current;
      if (!ring || !dot) return;

      const isHidden = !visible || mode === "hidden";
      const isPointer = mode === "pointer";

      ring.style.opacity = isHidden ? "0" : isPointer ? "0.95" : "0.65";
      ring.style.width = isPointer ? "34px" : "24px";
      ring.style.height = isPointer ? "34px" : "24px";
      ring.style.borderColor = isPointer
        ? "var(--brand-gold)"
        : "rgb(17 17 17 / 0.35)";
      ring.style.backgroundColor = isPointer
        ? "rgb(184 155 94 / 0.08)"
        : "transparent";

      dot.style.opacity = isHidden ? "0" : "0.9";
      dot.style.backgroundColor = isPointer
        ? "var(--brand-gold)"
        : "var(--brand-black)";
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;

      const ring = ringRef.current;
      const dot = dotRef.current;
      if (ring) {
        ring.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      if (dot) {
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }

      if (
        Math.abs(targetX - currentX) > 0.1 ||
        Math.abs(targetY - currentY) > 0.1
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }

      const el = event.target instanceof Element ? event.target : null;
      const nextMode: CursorMode = el
        ? classifyCursorTarget({
            tagName: el.tagName,
            inputType:
              el instanceof HTMLInputElement ? el.type : null,
            role: el.getAttribute("role"),
            isContentEditable:
              el instanceof HTMLElement ? el.isContentEditable : false,
            hasTextInputAncestor: Boolean(el.closest(TEXT_CONTROL_SELECTOR)),
            hasInteractiveAncestor: Boolean(el.closest(INTERACTIVE_SELECTOR)),
          })
        : "default";

      mode = nextMode;
      applyStyles();
      scheduleTick();
    };

    const handlePointerLeave = () => {
      visible = false;
      applyStyles();
    };

    const handlePointerDown = () => {
      const ring = ringRef.current;
      if (ring && visible && mode !== "hidden") {
        ring.style.width = "20px";
        ring.style.height = "20px";
      }
    };

    const handlePointerUp = () => {
      applyStyles();
    };

    const attach = () => {
      if (active) return;
      active = true;
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      document.addEventListener("pointerleave", handlePointerLeave, {
        passive: true,
      });
      window.addEventListener("pointerdown", handlePointerDown, {
        passive: true,
      });
      window.addEventListener("pointerup", handlePointerUp, { passive: true });
    };

    const detach = () => {
      if (!active) return;
      active = false;
      visible = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      applyStyles();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const syncEligibility = () => {
      const enabled = shouldEnableCustomCursor({
        hasFinePointer: finePointerMedia.matches,
        prefersReducedMotion: reducedMotionMedia.matches,
      });
      if (enabled) {
        attach();
      } else {
        detach();
      }
    };

    syncEligibility();
    finePointerMedia.addEventListener("change", syncEligibility);
    reducedMotionMedia.addEventListener("change", syncEligibility);

    return () => {
      detach();
      finePointerMedia.removeEventListener("change", syncEligibility);
      reducedMotionMedia.removeEventListener("change", syncEligibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] hidden md:block"
    >
      <div
        ref={ringRef}
        style={{ opacity: 0, width: "24px", height: "24px" }}
        className="fixed left-0 top-0 rounded-full border transition-[width,height,opacity,border-color,background-color] duration-150 ease-out will-change-transform"
      />
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full transition-[opacity,background-color] duration-150 ease-out will-change-transform"
      />
    </div>
  );
}
