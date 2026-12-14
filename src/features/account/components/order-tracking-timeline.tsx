import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { OrderStatus } from "@/features/account/types/account";

const TIMELINE_STAGES: {
  key: "placed" | "approved" | "processing" | "shipped" | "delivered";
  label: string;
}[] = [
  { key: "placed", label: "Order Placed" },
  { key: "approved", label: "Approved" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_STAGE_INDEX: Record<
  Exclude<OrderStatus, "cancelled" | "rejected">,
  number
> = {
  pending: 0,
  approved: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
};

export interface OrderTrackingTimelineProps {
  status: OrderStatus;
  statusNote: string;
  timelineDates: Partial<
    Record<"placed" | "approved" | "processing" | "shipped" | "delivered", string>
  >;
}

export function OrderTrackingTimeline({
  status,
  statusNote,
  timelineDates,
}: OrderTrackingTimelineProps) {
  if (status === "cancelled" || status === "rejected") {
    return (
      <div className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="danger" dot>
            {status === "cancelled" ? "Order Cancelled" : "Order Rejected"}
          </Badge>
          {timelineDates.placed ? (
            <span className="text-xs text-muted">
              Placed: {timelineDates.placed}
            </span>
          ) : null}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-heading">
          {statusNote}
        </p>
        <p className="mt-2 text-[11px] text-muted">
          Mock tracking status for frontend demonstration — no live courier is
          connected.
        </p>
      </div>
    );
  }

  const currentIndex = STATUS_STAGE_INDEX[status];

  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-background p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
        <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-heading">
          Order Tracking Timeline
        </h2>
        <span className="text-[11px] text-subtle">
          Mock tracking preview
        </span>
      </div>

      <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-5 sm:gap-2">
        {TIMELINE_STAGES.map((stage, index) => {
          const isCompleted = index < currentIndex || status === "delivered";
          const isCurrent = index === currentIndex && status !== "delivered";
          const timestamp = timelineDates[stage.key];

          return (
            <li
              key={stage.key}
              className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-editorial",
                  isCompleted
                    ? "border-brand-gold bg-brand-gold text-brand-white"
                    : isCurrent
                      ? "border-brand-black bg-brand-black text-brand-white ring-4 ring-brand-gold/25"
                      : "border-border-strong bg-surface text-subtle",
                )}
              >
                {isCompleted ? "✓" : index + 1}
              </span>

              <div className="min-w-0">
                <p
                  className={cn(
                    "text-xs font-semibold",
                    isCompleted || isCurrent ? "text-heading" : "text-subtle",
                  )}
                >
                  {stage.label}
                </p>
                {timestamp ? (
                  <p className="mt-0.5 text-[11px] text-muted">{timestamp}</p>
                ) : (
                  <p className="mt-0.5 text-[11px] text-subtle">Upcoming</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 border-t border-border pt-3.5 text-xs leading-relaxed text-muted">
        {statusNote}
      </p>
    </div>
  );
}
