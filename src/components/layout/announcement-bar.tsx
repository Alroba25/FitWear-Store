"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ANNOUNCEMENT_MESSAGES,
  type AnnouncementMessage,
} from "@/constants/navigation";
import { Container } from "@/components/ui";
import { EDITORIAL_EASE } from "@/lib/animations";
import type { TranslationKey } from "@/lib/i18n";
import { useTranslation } from "@/providers/settings-provider";

const ANNOUNCEMENT_KEYS: Record<
  string,
  { text: TranslationKey; highlight?: TranslationKey }
> = {
  "free-shipping": {
    text: "announcement.freeShipping.text",
    highlight: "announcement.freeShipping.highlight",
  },
  "new-season": {
    text: "announcement.newSeason.text",
    highlight: "announcement.newSeason.highlight",
  },
  "easy-returns": {
    text: "announcement.easyReturns.text",
    highlight: "announcement.easyReturns.highlight",
  },
  "accessories-edit": {
    text: "announcement.accessories.text",
    highlight: "announcement.accessories.highlight",
  },
};

export interface AnnouncementBarProps {
  messages?: AnnouncementMessage[];
  intervalMs?: number;
}

export function AnnouncementBar({
  messages = ANNOUNCEMENT_MESSAGES,
  intervalMs = 4500,
}: AnnouncementBarProps) {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = messages.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [count, intervalMs, isPaused]);

  if (count === 0) return null;

  const current = messages[activeIndex % count];
  const currentKeys = ANNOUNCEMENT_KEYS[current.id];
  const currentText = currentKeys ? t(currentKeys.text) : current.text;
  const currentHighlight = currentKeys?.highlight
    ? t(currentKeys.highlight)
    : current.highlight;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      role="region"
      aria-label="Store announcements"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="bg-brand-black text-brand-off-white border-b border-white/10"
    >
      <Container className="flex h-9 items-center justify-between gap-3">
        {count > 1 ? (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous announcement"
            className="hidden sm:inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-brand-warm-beige/70 transition-editorial hover:text-brand-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-gold cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <path
                d="M10 3.5L5.5 8L10 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          <span className="hidden sm:block w-6" aria-hidden="true" />
        )}

        <div
          aria-live="polite"
          aria-atomic="true"
          className="relative flex flex-1 items-center justify-center overflow-hidden h-full text-center"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="truncate text-[11px] sm:text-xs tracking-[0.06em] text-brand-off-white/90"
            >
              <span>{currentText}</span>
              {currentHighlight ? (
                <>
                  {" "}
                  <span className="font-semibold text-brand-gold">
                    {currentHighlight}
                  </span>
                </>
              ) : null}
            </motion.p>
          </AnimatePresence>
        </div>

        {count > 1 ? (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next announcement"
            className="hidden sm:inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-brand-warm-beige/70 transition-editorial hover:text-brand-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-gold cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <path
                d="M6 3.5L10.5 8L6 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          <span className="hidden sm:block w-6" aria-hidden="true" />
        )}
      </Container>
    </div>
  );
}
