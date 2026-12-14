"use client";

import { forwardRef, useState } from "react";
import { Input, type InputProps } from "@/components/ui";

export type PasswordInputProps = Omit<InputProps, "type" | "rightAdornment">;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        rightAdornment={
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted transition-editorial hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
          >
            {visible ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4.5 w-4.5"
              >
                <path
                  d="M3 3L17 17M8.3 8.4A2.5 2.5 0 0 0 11.6 11.7M6.3 5.2C4.5 6.3 3.2 8 2.5 10C3.9 13.4 6.8 15.5 10 15.5C11.4 15.5 12.7 15.1 13.8 14.4M10 4.5C13.2 4.5 16.1 6.6 17.5 10C17 11.2 16.3 12.2 15.4 13.1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4.5 w-4.5"
              >
                <path
                  d="M2.5 10C3.9 6.6 6.8 4.5 10 4.5C13.2 4.5 16.1 6.6 17.5 10C16.1 13.4 13.2 15.5 10 15.5C6.8 15.5 3.9 13.4 2.5 10Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle
                  cx="10"
                  cy="10"
                  r="2.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            )}
          </button>
        }
        {...props}
      />
    );
  },
);
