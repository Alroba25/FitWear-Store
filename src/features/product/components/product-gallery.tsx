"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Badge } from "@/components/ui";
import { EDITORIAL_EASE, modalBackdropVariants } from "@/lib/animations";
import { cn } from "@/lib/cn";
import type { ProductGalleryImage } from "@/types/catalog";

export interface ProductGalleryProps {
  images: ProductGalleryImage[];
  productName: string;
  badge?: string;
}

export function ProductGallery({
  images,
  productName,
  badge,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const count = images.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const currentImage = images[safeIndex];

  const handlePrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const handleNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!isFullscreen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFullscreen(false);
      } else if (event.key === "ArrowLeft") {
        handlePrev();
      } else if (event.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen, handleNext, handlePrev]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || count <= 1) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = touchStartXRef.current - endX;
    touchStartXRef.current = null;

    if (Math.abs(delta) >= 40) {
      if (delta > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  if (!currentImage) return null;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Main Product Image Frame */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group relative aspect-[4/4.6] w-full overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-subtle sm:aspect-[4/5]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentImage.src}
            initial={{ opacity: 0.25, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="relative h-full w-full"
          >
            <Image
              src={currentImage.src}
              alt={currentImage.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Top Left Badge */}
        {badge ? (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
            <Badge variant={badge === "Limited" ? "gold" : "dark"} size="md">
              {badge}
            </Badge>
          </div>
        ) : null}

        {/* Fullscreen Zoom Button */}
        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          aria-label={`View ${productName} fullscreen`}
          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-brand-black shadow-editorial-xs backdrop-blur-xs transition-editorial hover:bg-surface hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:right-4 sm:top-4 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4.5 w-4.5"
          >
            <path
              d="M3.75 7.5V3.75H7.5M12.5 3.75H16.25V7.5M16.25 12.5V16.25H12.5M7.5 16.25H3.75V12.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Prev / Next Controls */}
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-brand-black shadow-editorial-xs backdrop-blur-xs transition-editorial hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:left-4 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4"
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

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-brand-black shadow-editorial-xs backdrop-blur-xs transition-editorial hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:right-4 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4"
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

            {/* Mobile Counter Pill */}
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-brand-black/75 px-2.5 py-1 text-[11px] font-medium text-brand-white backdrop-blur-xs sm:bottom-4 sm:right-4">
              {safeIndex + 1} / {count}
            </div>
          </>
        ) : null}
      </div>

      {/* Thumbnail Strip */}
      {count > 1 ? (
        <div
          role="tablist"
          aria-label={`${productName} thumbnails`}
          className="grid grid-cols-4 gap-2.5 sm:gap-3"
        >
          {images.map((image, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={`${image.src}-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View image ${index + 1} of ${count}`}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-[var(--radius-sm)] border bg-surface-subtle transition-editorial cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                  isActive
                    ? "border-brand-black ring-1 ring-brand-black"
                    : "border-border opacity-75 hover:opacity-100",
                )}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 22vw, 12vw"
                  className="object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {isFullscreen ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} fullscreen image viewer`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              aria-hidden="true"
              variants={modalBackdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsFullscreen(false)}
              className="fixed inset-0 bg-brand-black/90 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="relative z-10 flex h-full max-h-[88vh] w-full max-w-4xl flex-col items-center justify-center"
            >
              <div className="mb-3 flex w-full items-center justify-between text-brand-off-white">
                <p className="text-xs font-medium tracking-[0.08em] uppercase text-brand-warm-beige">
                  {productName} · {safeIndex + 1} / {count}
                </p>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Close fullscreen view"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-brand-white transition-editorial hover:border-brand-gold hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-5 w-5"
                  >
                    <path
                      d="M5 5L15 15M15 5L5 15"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative h-full w-full overflow-hidden rounded-[var(--radius-md)] bg-brand-black/40"
              >
                <Image
                  src={currentImage.src}
                  alt={currentImage.alt}
                  fill
                  sizes="95vw"
                  className="object-contain"
                />

                {count > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous fullscreen image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-black/70 text-brand-white border border-white/20 transition-editorial hover:border-brand-gold hover:text-brand-gold cursor-pointer"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-4.5 w-4.5"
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
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next fullscreen image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-black/70 text-brand-white border border-white/20 transition-editorial hover:border-brand-gold hover:text-brand-gold cursor-pointer"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-4.5 w-4.5"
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
                  </>
                ) : null}
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
