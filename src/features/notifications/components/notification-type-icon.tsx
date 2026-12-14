"use client";

import { cn } from "@/lib/cn";

interface NotificationTypeIconProps {
  type: string;
  className?: string;
}

export function NotificationTypeIcon({
  type,
  className,
}: NotificationTypeIconProps) {
  let toneClass = "bg-brand-warm-beige/60 text-brand-black";

  if (type === "order_approved" || type === "order_delivered") {
    toneClass = "bg-success/12 text-success";
  } else if (
    type === "order_rejected" ||
    type === "order_cancelled" ||
    type === "admin_order_cancelled" ||
    type === "admin_out_of_stock"
  ) {
    toneClass = "bg-error/12 text-error";
  } else if (
    type === "order_placed" ||
    type === "order_shipped" ||
    type === "order_processing" ||
    type === "admin_new_order" ||
    type === "admin_low_stock"
  ) {
    toneClass = "bg-brand-gold/18 text-brand-black";
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
        toneClass,
        className,
      )}
    >
      {type === "order_approved" || type === "order_delivered" ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M4.5 10.5L8.25 14.25L15.5 6.75"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : type === "order_shipped" ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M3 6.5H12.5V13.5H3V6.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 8.75H15.5L17 10.75V13.5H12.5V8.75Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="6.25" cy="14.75" r="1.25" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="14.5" cy="14.75" r="1.25" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ) : type === "order_rejected" ||
        type === "order_cancelled" ||
        type === "admin_order_cancelled" ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M7.5 7.5L12.5 12.5M12.5 7.5L7.5 12.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ) : type === "order_placed" ||
        type === "order_processing" ||
        type === "admin_new_order" ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M4.25 6.75H15.75L14.95 15.5C14.88 16.22 14.28 16.75 13.56 16.75H6.44C5.72 16.75 5.12 16.22 5.05 15.5L4.25 6.75Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M7.25 6.75V5.75C7.25 4.23 8.48 3 10 3C11.52 3 12.75 4.23 12.75 5.75V6.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ) : type === "admin_new_customer" ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <circle cx="8.5" cy="6.75" r="2.75" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M3.5 16C3.85 13.4 5.9 11.75 8.5 11.75C11.1 11.75 13.15 13.4 13.5 16"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M15.25 7.25V11.25M13.25 9.25H17.25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ) : type === "admin_low_stock" || type === "admin_out_of_stock" ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M10 3.25L17 15.5H3L10 3.25Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M10 8V11.25M10 13.5H10.01"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M10 3.25C7.38 3.25 5.5 5.25 5.5 7.75V10.5L4.25 13.25H15.75L14.5 10.5V7.75C14.5 5.25 12.62 3.25 10 3.25Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 15.5C8.85 16.25 9.38 16.75 10 16.75C10.62 16.75 11.15 16.25 11.5 15.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}
