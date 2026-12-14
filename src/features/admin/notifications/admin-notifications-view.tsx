"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Modal, Skeleton } from "@/components/ui";
import { NotificationTypeIcon } from "@/features/notifications";
import { cn } from "@/lib/cn";
import type { TranslationKey } from "@/lib/i18n";
import {
  formatRelativeNotificationTime,
  getNotificationReference,
  matchesAdminTypeFilter,
  resolveAdminNotificationLink,
  resolveNotificationCopy,
  type AdminNotificationTypeFilter,
} from "@/lib/notifications";
import { useNotifications } from "@/providers/notification-provider";
import { useSettings } from "@/providers/settings-provider";
import { useToast } from "@/providers/toast-provider";
import type { AppNotification, NotificationFilter } from "@/types/notification";

const ADMIN_TYPE_BADGE_KEYS: Record<string, TranslationKey> = {
  admin_new_order: "admin.notifications.badge.newOrder",
  admin_order_cancelled: "admin.notifications.badge.orderCancelled",
  admin_new_customer: "admin.notifications.badge.newCustomer",
  admin_low_stock: "admin.notifications.badge.lowStock",
  admin_out_of_stock: "admin.notifications.badge.outOfStock",
};

export function AdminNotificationsView() {
  const router = useRouter();
  const { language, t } = useSettings();
  const toast = useToast();
  const {
    notifications,
    unreadCount,
    filter,
    isLoading,
    isLoadingMore,
    isConnected,
    error,
    hasMore,
    setFilter,
    fetchNotifications,
    fetchMore,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
  } = useNotifications();

  const [typeFilter, setTypeFilter] =
    useState<AdminNotificationTypeFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const visibleNotifications = useMemo(
    () =>
      notifications.filter((item) => matchesAdminTypeFilter(item, typeFilter)),
    [notifications, typeFilter],
  );

  const statusTabs: { id: NotificationFilter; label: string }[] = [
    { id: "all", label: t("notifications.page.filterAll") },
    { id: "unread", label: t("notifications.page.filterUnread") },
    { id: "read", label: t("notifications.page.filterRead") },
  ];

  const typeTabs: { id: AdminNotificationTypeFilter; label: string }[] = [
    { id: "all", label: t("admin.notifications.typeAll") },
    { id: "orders", label: t("admin.notifications.typeOrders") },
    { id: "inventory", label: t("admin.notifications.typeInventory") },
    { id: "customers", label: t("admin.notifications.typeCustomers") },
  ];

  const handleOpenNotification = async (item: AppNotification) => {
    const safeLink = resolveAdminNotificationLink(item);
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

  const handleMarkOneRead = async (notificationId: string) => {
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

  const handleDeleteOne = async (notificationId: string) => {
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

  const handleMarkAllRead = async () => {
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

  const handleConfirmClearAll = async () => {
    if (isClearing) return;
    setIsClearing(true);
    try {
      await clearNotifications();
      setIsClearModalOpen(false);
      toast.success(t("notifications.toast.clearedAll"));
    } catch (err) {
      toast.apiError(err, t("notifications.toast.actionFailed"));
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-brand-gold">
            {t("nav.adminDashboard")}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-2xl font-medium tracking-tight text-heading sm:text-3xl">
              {t("admin.notifications.title")}
            </h1>
            <Badge variant={unreadCount > 0 ? "gold" : "default"} size="sm">
              {unreadCount > 0
                ? t("notifications.page.unreadSummary", { count: unreadCount })
                : t("notifications.page.allReadSummary")}
            </Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            {t("admin.notifications.subtitle")}
          </p>
        </div>

        {/* Live Socket.IO connection indicator */}
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted sm:self-auto">
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-full",
              isConnected ? "bg-success" : "bg-brand-gold animate-pulse",
            )}
          />
          <span>
            {isConnected
              ? t("notifications.page.liveStatus")
              : t("notifications.page.offlineStatus")}
          </span>
        </div>
      </div>

      {/* Filter Bar & Bulk Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Read / Unread Filter */}
          <div
            role="tablist"
            aria-label={t("admin.notifications.title")}
            className="inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-border bg-surface p-1"
          >
            {statusTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium transition-editorial cursor-pointer",
                    active
                      ? "bg-brand-black text-brand-white"
                      : "text-brand-charcoal hover:bg-surface-subtle hover:text-brand-black",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Type Filter */}
          <div
            role="group"
            aria-label={t("admin.notifications.typeAll")}
            className="inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-border bg-surface p-1"
          >
            {typeTabs.map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTypeFilter(tab.id)}
                  className={cn(
                    "rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium transition-editorial cursor-pointer",
                    active
                      ? "bg-brand-gold text-brand-black"
                      : "text-brand-charcoal hover:bg-surface-subtle hover:text-brand-black",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bulk Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={isMarkingAll}
              onClick={() => void handleMarkAllRead()}
            >
              {t("notifications.dropdown.markAllRead")}
            </Button>
          ) : null}

          {notifications.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsClearModalOpen(true)}
              className="text-error hover:bg-error/10 hover:text-error"
            >
              {t("notifications.page.clearAll")}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Notifications List */}
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface shadow-editorial-xs overflow-hidden">
        {isLoading && notifications.length === 0 ? (
          <div className="divide-y divide-border p-5 space-y-4">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="flex items-start gap-4 pt-4 first:pt-0">
                <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3.5 w-full max-w-md" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : error && notifications.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-medium text-heading">
              {t("notifications.dropdown.errorTitle")}
            </p>
            <p className="mt-1.5 text-sm text-muted">{error}</p>
            <div className="mt-5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void fetchNotifications({ filter, page: 1 })}
              >
                {t("notifications.dropdown.retry")}
              </Button>
            </div>
          </div>
        ) : visibleNotifications.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-lg font-medium text-heading">
              {filter === "unread"
                ? t("notifications.page.emptyUnreadTitle")
                : filter === "read"
                  ? t("notifications.page.emptyReadTitle")
                  : t("admin.notifications.emptyTitle")}
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
              {filter === "unread"
                ? t("notifications.page.emptyUnreadDescription")
                : filter === "read"
                  ? t("notifications.page.emptyReadDescription")
                  : t("admin.notifications.emptyDescription")}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {visibleNotifications.map((item) => {
              const copy = resolveNotificationCopy(item, language);
              const reference = getNotificationReference(item);
              const relativeTime = formatRelativeNotificationTime(
                item.createdAt,
                language,
              );
              const safeLink = resolveAdminNotificationLink(item);
              const typeBadgeKey = ADMIN_TYPE_BADGE_KEYS[item.type];
              const isBusy = busyId === item.id;

              return (
                <li
                  key={item.id}
                  className={cn(
                    "flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5 transition-editorial",
                    !item.isRead ? "bg-brand-warm-beige/20" : "bg-surface",
                  )}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <NotificationTypeIcon type={item.type} />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-heading">
                          {copy.title}
                        </h2>
                        {!item.isRead ? (
                          <Badge variant="gold" size="sm">
                            {t("notifications.item.unreadBadge")}
                          </Badge>
                        ) : null}
                        {typeBadgeKey ? (
                          <Badge variant="default" size="sm">
                            {t(typeBadgeKey)}
                          </Badge>
                        ) : null}
                        {reference ? (
                          <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-brand-charcoal">
                            {reference}
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-1 text-sm text-muted leading-relaxed">
                        {copy.message}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-subtle">
                        <span>{relativeTime}</span>
                        {safeLink ? (
                          <button
                            type="button"
                            onClick={() => void handleOpenNotification(item)}
                            className="font-medium text-brand-black underline-offset-4 hover:text-brand-gold hover:underline cursor-pointer"
                          >
                            {t("notifications.item.viewDetails")}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
                    {!item.isRead ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => void handleMarkOneRead(item.id)}
                      >
                        {t("notifications.item.markRead")}
                      </Button>
                    ) : null}
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isBusy}
                      aria-label={t("notifications.item.delete")}
                      onClick={() => void handleDeleteOne(item.id)}
                      className="text-muted hover:bg-error/10 hover:text-error"
                    >
                      {t("notifications.item.delete")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Load More Pagination */}
      {hasMore ? (
        <div className="flex justify-center pt-1">
          <Button
            variant="secondary"
            size="md"
            disabled={isLoadingMore}
            onClick={() => void fetchMore()}
          >
            {isLoadingMore
              ? t("notifications.page.loadingMore")
              : t("notifications.page.loadMore")}
          </Button>
        </div>
      ) : null}

      {/* Clear All Confirmation Modal */}
      <Modal
        isOpen={isClearModalOpen}
        onClose={() => {
          if (!isClearing) setIsClearModalOpen(false);
        }}
        title={t("notifications.page.clearConfirmTitle")}
        size="sm"
      >
        <p className="text-sm text-muted leading-relaxed">
          {t("notifications.page.clearConfirmMessage")}
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            disabled={isClearing}
            onClick={() => setIsClearModalOpen(false)}
          >
            {t("notifications.page.clearCancelAction")}
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={isClearing}
            onClick={() => void handleConfirmClearAll()}
            className="bg-error text-brand-white hover:bg-error/90"
          >
            {t("notifications.page.clearConfirmAction")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
