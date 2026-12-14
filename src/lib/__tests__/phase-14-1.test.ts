import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PRIMARY_NAV_ITEMS } from "../../constants/navigation";
import { formatEgp, getInitials } from "../format";
import {
  formatApiErrorForToast,
  sanitizeToastMessage,
  shouldDeduplicateToast,
  TOAST_DEDUPE_WINDOW_MS,
  type ToastItem,
} from "../toast-utils";
import { ApiError } from "../../types/api";

describe("Phase 14.1 – Toast Utilities & Backend Error Formatting", () => {
  it("sanitizes technical stack traces and internal database errors", () => {
    const fallback = "Unable to process your request.";
    assert.equal(
      sanitizeToastMessage(
        "MongoServerError: E11000 duplicate key error collection",
        fallback,
      ),
      fallback,
    );
    assert.equal(
      sanitizeToastMessage("Error\n  at Object.<anonymous> (index.js:10:5)", fallback),
      fallback,
    );
    assert.equal(
      sanitizeToastMessage("Invalid email or password.", fallback),
      "Invalid email or password.",
    );
  });

  it("formats ApiError validation, auth, network, and 5xx responses cleanly", () => {
    const networkErr = new ApiError("Failed to fetch", {
      status: 0,
      isNetworkError: true,
    });
    const networkToast = formatApiErrorForToast(networkErr);
    assert.equal(networkToast.variant, "warning");
    assert.equal(networkToast.title, "Connection Issue");

    const validationErr = new ApiError("Validation failed", {
      status: 400,
      payload: {
        message: "Validation failed",
        errors: [
          { field: "email", message: "Valid email is required." },
          { field: "password", message: "Password must be at least 8 characters." },
          { field: "phone", message: "Valid Egyptian phone number is required." },
        ],
      },
    });
    const validationToast = formatApiErrorForToast(validationErr);
    assert.equal(validationToast.variant, "error");
    assert.match(validationToast.message, /Valid email is required\./);
    assert.match(validationToast.message, /\(\+1 more\)/);

    const serverErr = new ApiError("Internal CastError at ObjectId", {
      status: 500,
    });
    const serverToast = formatApiErrorForToast(serverErr);
    assert.equal(serverToast.title, "Service Unavailable");
    assert.doesNotMatch(serverToast.message, /CastError/);

    const forbiddenErr = new ApiError("Admin privileges required.", {
      status: 403,
    });
    const forbiddenToast = formatApiErrorForToast(forbiddenErr);
    assert.equal(forbiddenToast.title, "Access Restricted");
    assert.equal(forbiddenToast.message, "Admin privileges required.");
  });

  it("deduplicates identical or keyed toasts within the deduplication window", () => {
    const now = 10_000;
    const existing: ToastItem[] = [
      {
        id: "t1",
        variant: "success",
        message: "Added to bag.",
        durationMs: 4000,
        dedupeKey: "cart-add-123",
        createdAt: now - 500,
      },
    ];

    assert.equal(
      shouldDeduplicateToast(
        existing,
        { variant: "success", message: "Different text", dedupeKey: "cart-add-123" },
        now,
      ),
      true,
    );
    assert.equal(
      shouldDeduplicateToast(
        existing,
        { variant: "success", message: "  added to bag.  " },
        now,
      ),
      true,
    );
    assert.equal(
      shouldDeduplicateToast(
        existing,
        { variant: "success", message: "Added to bag." },
        now + TOAST_DEDUPE_WINDOW_MS + 100,
      ),
      false,
    );
  });
});

describe("Phase 14.1 – Navbar & Shared Formatters", () => {
  it("removes Home from primary navbar items while preserving all category links", () => {
    const labels = PRIMARY_NAV_ITEMS.map((item) => item.label);
    assert.equal(labels.includes("Home"), false);
    assert.deepEqual(labels, [
      "Men",
      "Women",
      "Kids",
      "Shoes",
      "Bags",
      "Accessories",
    ]);
  });

  it("formats EGP currency and derives user initials consistently", () => {
    assert.equal(formatEgp(2450), "2,450 EGP");
    assert.equal(getInitials("Laila Mansour"), "LM");
    assert.equal(getInitials("Omar"), "OM");
    assert.equal(getInitials("", "AD"), "AD");
  });
});
