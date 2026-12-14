"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import {
  EDITORIAL_EASE,
  MOTION_DURATION,
  VIEWPORT_ONCE,
  fadeInVariants,
  getMotionTransition,
  hoverLiftTransition,
  imageRevealVariants,
  pageTransitionVariants,
  slideUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/lib/animations";
import { cn } from "@/lib/cn";

export interface FadeInProps extends HTMLMotionProps<"div"> {
  delay?: number;
  duration?: number;
  children: ReactNode;
}

export function FadeIn({
  delay = 0,
  duration = MOTION_DURATION.base,
  children,
  className,
  ...props
}: FadeInProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInVariants}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface SlideUpProps extends HTMLMotionProps<"div"> {
  delay?: number;
  duration?: number;
  offset?: number;
  children: ReactNode;
}

export function SlideUp({
  delay = 0,
  duration = MOTION_DURATION.slow,
  offset = 18,
  children,
  className,
  ...props
}: SlideUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerContainerProps extends HTMLMotionProps<"div"> {
  staggerDelay?: number;
  delayChildren?: number;
  inView?: boolean;
  children: ReactNode;
}

export function StaggerContainer({
  staggerDelay = 0.08,
  delayChildren = 0.04,
  inView = true,
  children,
  className,
  ...props
}: StaggerContainerProps) {
  const customVariants = {
    ...staggerContainerVariants,
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      initial="hidden"
      {...(inView
        ? { whileInView: "visible", viewport: VIEWPORT_ONCE }
        : { animate: "visible" })}
      variants={customVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
}

export function StaggerItem({
  children,
  className,
  ...props
}: StaggerItemProps) {
  return (
    <motion.div variants={staggerItemVariants} className={className} {...props}>
      {children}
    </motion.div>
  );
}

export interface HoverLiftProps extends HTMLMotionProps<"div"> {
  liftY?: number;
  children: ReactNode;
}

export function HoverLift({
  liftY = -4,
  children,
  className,
  ...props
}: HoverLiftProps) {
  return (
    <motion.div
      whileHover={{ y: liftY }}
      transition={hoverLiftTransition}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface ImageTransitionProps extends HTMLMotionProps<"div"> {
  zoomOnHover?: boolean;
  children: ReactNode;
}

export function ImageTransition({
  zoomOnHover = true,
  children,
  className,
  ...props
}: ImageTransitionProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={imageRevealVariants}
      className={cn(
        "overflow-hidden",
        zoomOnHover && "group",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "h-full w-full transition-image",
          zoomOnHover && "group-hover:scale-[1.04]",
        )}
      >
        {children}
      </div>
    </motion.div>
  );
}

export interface ScrollRevealProps extends HTMLMotionProps<"div"> {
  variant?: "slideUp" | "fade";
  delay?: number;
  children: ReactNode;
}

export function ScrollReveal({
  variant = "slideUp",
  delay = 0,
  children,
  className,
  ...props
}: ScrollRevealProps) {
  const selectedVariants =
    variant === "fade" ? fadeInVariants : slideUpVariants;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={selectedVariants}
      transition={{ delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface PageTransitionProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
}

/**
 * Lightweight page entrance wrapper for Storefront and Admin routes.
 * Respects `prefers-reduced-motion` and avoids layout shifts.
 */
export function PageTransition({
  children,
  className,
  ...props
}: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : "hidden"}
      animate="visible"
      variants={pageTransitionVariants}
      transition={getMotionTransition(prefersReducedMotion, 0.26)}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
