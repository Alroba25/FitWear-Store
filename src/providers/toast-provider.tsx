"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ToastViewport } from "@/components/ui/toast-viewport";
import {
  DEFAULT_TOAST_DURATION_MS,
  formatApiErrorForToast,
  isToastAllowedByPreferences,
  MAX_VISIBLE_TOASTS,
  sanitizeToastMessage,
  shouldDeduplicateToast,
  type ToastInput,
  type ToastItem,
} from "@/lib/toast-utils";
import type { NotificationCategory } from "@/lib/settings-storage";
import { useSettings } from "@/providers/settings-provider";

export interface ToastOptions {
  title?: string;
  durationMs?: number;
  dedupeKey?: string;
  category?: NotificationCategory;
}

export interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (input: ToastInput) => string | null;
  success: (message: string, options?: ToastOptions) => string | null;
  error: (message: string, options?: ToastOptions) => string | null;
  warning: (message: string, options?: ToastOptions) => string | null;
  info: (message: string, options?: ToastOptions) => string | null;
  apiError: (
    error: unknown,
    fallbackMessage?: string,
    options?: Omit<ToastOptions, "title">,
  ) => string | null;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let toastSequence = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const { settings, language } = useSettings();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastsRef = useRef<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const remainingRef = useRef<Map<string, { remaining: number; startedAt: number }>>(
    new Map(),
  );

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
    remainingRef.current.delete(id);
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => {
        const next = prev.filter((item) => item.id !== id);
        toastsRef.current = next;
        return next;
      });
    },
    [clearTimer],
  );

  const scheduleDismiss = useCallback(
    (id: string, durationMs: number) => {
      if (durationMs <= 0) return;
      clearTimer(id);
      remainingRef.current.set(id, {
        remaining: durationMs,
        startedAt: Date.now(),
      });
      const timerId = window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timerId);
    },
    [clearTimer, dismissToast],
  );

  const pauseTimer = useCallback((id: string) => {
    const timerId = timersRef.current.get(id);
    const meta = remainingRef.current.get(id);
    if (timerId !== undefined && meta) {
      window.clearTimeout(timerId);
      timersRef.current.delete(id);
      const elapsed = Date.now() - meta.startedAt;
      remainingRef.current.set(id, {
        remaining: Math.max(800, meta.remaining - elapsed),
        startedAt: Date.now(),
      });
    }
  }, []);

  const resumeTimer = useCallback(
    (id: string) => {
      const meta = remainingRef.current.get(id);
      if (!meta || timersRef.current.has(id)) return;
      scheduleDismiss(id, meta.remaining);
    },
    [scheduleDismiss],
  );

  const clearToasts = useCallback(() => {
    for (const timerId of timersRef.current.values()) {
      window.clearTimeout(timerId);
    }
    timersRef.current.clear();
    remainingRef.current.clear();
    toastsRef.current = [];
    setToasts([]);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, []);

  const showToast = useCallback(
    (input: ToastInput): string | null => {
      if (!isToastAllowedByPreferences(input, settings.notifications)) {
        return null;
      }

      const cleanMessage = sanitizeToastMessage(
        input.message,
        "Action completed.",
      );
      const now = Date.now();

      if (
        shouldDeduplicateToast(
          toastsRef.current,
          {
            variant: input.variant,
            message: cleanMessage,
            dedupeKey: input.dedupeKey,
          },
          now,
        )
      ) {
        return null;
      }

      toastSequence += 1;
      const id = `fitwear-toast-${now}-${toastSequence}`;
      const durationMs =
        input.durationMs ?? DEFAULT_TOAST_DURATION_MS[input.variant];

      const nextToast: ToastItem = {
        id,
        variant: input.variant,
        title: input.title,
        message: cleanMessage,
        durationMs,
        dedupeKey: input.dedupeKey,
        createdAt: now,
      };

      setToasts((prev) => {
        const combined = [...prev, nextToast];
        if (combined.length > MAX_VISIBLE_TOASTS) {
          const evicted = combined.slice(0, combined.length - MAX_VISIBLE_TOASTS);
          for (const item of evicted) {
            clearTimer(item.id);
          }
          const trimmed = combined.slice(-MAX_VISIBLE_TOASTS);
          toastsRef.current = trimmed;
          return trimmed;
        }
        toastsRef.current = combined;
        return combined;
      });

      scheduleDismiss(id, durationMs);
      return id;
    },
    [clearTimer, scheduleDismiss, settings.notifications],
  );

  const success = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast({ variant: "success", message, ...options }),
    [showToast],
  );

  const error = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast({ variant: "error", message, ...options }),
    [showToast],
  );

  const warning = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast({ variant: "warning", message, ...options }),
    [showToast],
  );

  const info = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast({ variant: "info", message, ...options }),
    [showToast],
  );

  const apiError = useCallback(
    (
      err: unknown,
      fallbackMessage?: string,
      options?: Omit<ToastOptions, "title">,
    ) => {
      const formatted = formatApiErrorForToast(
        err,
        fallbackMessage,
        language,
      );
      return showToast({
        variant: formatted.variant,
        title: formatted.title,
        message: formatted.message,
        ...options,
      });
    },
    [showToast, language],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      showToast,
      success,
      error,
      warning,
      info,
      apiError,
      dismissToast,
      clearToasts,
    }),
    [
      toasts,
      showToast,
      success,
      error,
      warning,
      info,
      apiError,
      dismissToast,
      clearToasts,
    ],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport
        toasts={toasts}
        onDismiss={dismissToast}
        onPauseTimer={pauseTimer}
        onResumeTimer={resumeTimer}
      />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
