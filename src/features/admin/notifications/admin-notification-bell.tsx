"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { NotificationTypeIcon } from "@/features/notifications";
import { dropdownVariants } from "@/lib/animations";
import { cn } from "@/lib/cn";
import {
  formatRelativeNotificationTime,
  formatUnreadBadge,
  getNotificationReference,
  resolveAdminNotificationLink,
  resolveNotificationCopy,
} from "@/lib/notifications";
import { useNotifications } from "@/providers/notification-provider";
import { useSettings } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import type { AppNotification } from "@/types/notification";

interface AdminNotificationBellProps {
  isOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}

const ADMIN_DROPDOWN_PREVIEW_LIMIT = 6;

export function AdminNotificationBell({
  isOpen: controlledOpen,
  onToggle,
  onClose,
}: AdminNotificationBellProps) {
  const router = useRouter();
  const { language, t } = useSettings();
  const toast = useToast();
  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isControlled = typeof controlledOpen === "boolean";
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const closeDropdown = () => {
    if (isControlled) {
      onClose?.();
    } else {
      setUncontrolledOpen(false);
    }
  };

  const toggleDropdown = () => {
    if (isControlled) {
      onToggle?.();
    } else {
      setUncontrolledOpen((prev) => !prev);
    }
  };

  useEffect(() => {
    if (!isOpen || isControlled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUncontrolledOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setUncontrolledOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isOpen, isControlled]);

  const badgeLabel = formatUnreadBadge(unreadCount);
  const ariaLabel =
    unreadCount > 0
      ? t("notifications.bell.unreadLabel", { count: unreadCount })
      : t("admin.notifications.title");

  const previewItems = notifications.slice(0, ADMIN_DROPDOWN_PREVIEW_LIMIT);

  const handleOpenItem = async (item: AppNotification) => {
    const safeLink = resolveAdminNotificationLink(item);
    closeDropdown();

    if (!item.isRead) {
      try {
        await markAsRead(item.id);
      } catch (err) {
        toast.apiError(err, t("notifications.toast.actionFailed"));
      }
    }

    if (safeLink) {
      router.push(safeLink);
    }
  };

  const handleMarkOneRead = async (
    event: React.MouseEvent,
    notificationId: string,
  ) => {
    event.stopPropagation();
    if (busyId) return;
    setBusyId(notificationId);
    try {
      await markAsRead(notificationId);
    } catch (err) {
      toast.apiError(err, t("notifications.toast.actionFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOne = async (
    event: React.MouseEvent,
    notificationId: string,
  ) => {
    event.stopPropagation();
    if (busyId) return;
    setBusyId(notificationId);
    try {
      await deleteNotification(notificationId);
      toast.success(t("notifications.toast.deleted"));
    } catch (err) {
      toast.apiError(err, t("notifications.toast.actionFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAll = async () => {
    if (isMarkingAll || unreadCount === 0) return;
    setIsMarkingAll(true);
    try {
      await markAllAsRead();
      toast.success(t("notifications.toast.markedAllRead"));
    } catch (err) {
      toast.apiError(err, t("notifications.toast.actionFailed"));
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleDropdown}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-brand-charcoal transition-editorial hover:border-brand-black hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="h-4.5 w-4.5"
        >
          <path
            d="M15 13.5H5L6.25 11.75V8.5C6.25 6.43 7.93 4.75 10 4.75C12.07 4.75 13.75 6.43 13.75 8.5V11.75L15 13.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 15.5C8.85 16.25 9.38 16.5 10 16.5C10.62 16.5 11.15 16.25 11.5 15.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        {badgeLabel ? (
          <span
            aria-hidden="true"
            className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-semibold leading-none text-brand-white"
          >
            {badgeLabel}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            role="menu"
            aria-label={t("admin.notifications.dropdownTitle")}
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute end-0 mt-2 w-[min(92vw,390px)] ltr:origin-top-right rtl:origin-top-left rounded-[var(--radius-lg)] border border-border bg-surface shadow-editorial-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-heading">
                  {t("admin.notifications.dropdownTitle")}
                </h2>
                {badgeLabel ? (
                  <span className="rounded-full bg-brand-gold/18 px-2 py-0.5 text-[11px] font-semibold text-brand-black">
                    {badgeLabel}
                  </span>
                ) : null}
              </div>

              {unreadCount > 0 ? (
                <button
                  type="button"
                  disabled={isMarkingAll}
                  onClick={() => void handleMarkAll()}
                  className="text-xs font-medium text-brand-gold transition-editorial hover:text-brand-black disabled:opacity-50 cursor-pointer"
                >
                  {t("notifications.dropdown.markAllRead")}
                </button>
              ) : null}
            </div>

            {/* Body */}
            <div className="max-h-[380px] overflow-y-auto divide-y divide-border/70">
              {isLoading && previewItems.length === 0 ? (
                <div className="space-y-3 p-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-start gap-3 animate-pulse">
                      <div className="h-9 w-9 rounded-full bg-brand-warm-beige/60 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-1/2 rounded bg-brand-warm-beige/60" />
                        <div className="h-3 w-5/6 rounded bg-brand-warm-beige/40" />
                      </div>
                    </div>
                  ))}
                  <p className="sr-only">{t("notifications.dropdown.loading")}</p>
                </div>
              ) : error && previewItems.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm font-medium text-heading">
                    {t("notifications.dropdown.errorTitle")}
                  </p>
                  <p className="mt-1 text-xs text-muted">{error}</p>
                  <button
                    type="button"
                    onClick={() => void fetchNotifications({ page: 1 })}
                    className="mt-3 inline-flex h-8 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-3 text-xs font-medium text-brand-black transition-editorial hover:border-brand-black cursor-pointer"
                  >
                    {t("notifications.dropdown.retry")}
                  </button>
                </div>
              ) : previewItems.length === 0 ? (
                <div className="px-4 py-9 text-center">
                  <p className="text-sm font-medium text-heading">
                    {t("admin.notifications.emptyTitle")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t("admin.notifications.emptyDescription")}
                  </p>
                </div>
              ) : (
                previewItems.map((item) => {
                  const copy = resolveNotificationCopy(item, language);
                  const reference = getNotificationReference(item);
                  const relativeTime = formatRelativeNotificationTime(
                    item.createdAt,
                    language,
                  );
                  const isBusy = busyId === item.id;

                  return (
                    <div
                      key={item.id}
                      role="menuitem"
                      tabIndex={0}
                      onClick={() => void handleOpenItem(item)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          void handleOpenItem(item);
                        }
                      }}
                      className={cn(
                        "group flex items-start gap-3 px-4 py-3.5 transition-editorial cursor-pointer focus-visible:outline-none focus-visible:bg-surface-subtle",
                        !item.isRead
                          ? "bg-brand-warm-beige/22 hover:bg-brand-warm-beige/35"
                          : "bg-surface hover:bg-surface-subtle/70",
                      )}
                    >
                      <NotificationTypeIcon type={item.type} />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-heading leading-snug">
                            {copy.title}
                          </p>
                          {!item.isRead ? (
                            <span
                              aria-label={t("notifications.item.unreadBadge")}
                              className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-gold"
                            />
                          ) : null}
                        </div>

                        <p className="mt-0.5 line-clamp-2 text-xs text-muted leading-relaxed">
                          {copy.message}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-subtle">
                              {relativeTime}
                            </span>
                            {reference ? (
                              <span className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-brand-charcoal">
                                {reference}
                              </span>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {!item.isRead ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={(e) => void handleMarkOneRead(e, item.id)}
                                aria-label={t("notifications.item.markRead")}
                                title={t("notifications.item.markRead")}
                                className="rounded px-1.5 py-0.5 text-[11px] font-medium text-brand-gold transition-editorial hover:bg-brand-gold/15 hover:text-brand-black disabled:opacity-50 cursor-pointer"
                              >
                                ✓
                              </button>
                            ) : null}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={(e) => void handleDeleteOne(e, item.id)}
                              aria-label={t("notifications.item.delete")}
                              title={t("notifications.item.delete")}
                              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-subtle transition-editorial hover:bg-error/10 hover:text-error disabled:opacity-50 cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-border bg-surface-subtle/50 px-4 py-2.5 text-center">
              <Link
                href="/admin/notifications"
                onClick={closeDropdown}
                className="inline-flex items-center justify-center text-xs font-semibold tracking-[0.04em] text-brand-black transition-editorial hover:text-brand-gold"
              >
                {t("admin.notifications.viewAll")}
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
