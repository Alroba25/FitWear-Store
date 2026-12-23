import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { FOOTER_CUSTOMER_SERVICE_LINKS } from "../../constants/navigation";
import {
  FAQ_ITEMS,
  filterFaqItems,
  HAS_CONTACT_BACKEND_ENDPOINT,
  SIZE_GUIDE_CATEGORIES,
  SIZE_GUIDE_PENDING_LABEL,
  validateContactForm,
} from "../../features/support/lib/support-validation";
import {
  classifyCursorTarget,
  shouldEnableCustomCursor,
} from "../cursor-utils";
import { EN_DICTIONARY } from "../i18n";

const FRONTEND_ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(FRONTEND_ROOT, relativePath), "utf8");
}

describe("Phase 14.3 – Custom FitWear Cursor Eligibility & Targeting", () => {
  it("enables only on fine-pointer devices when reduced motion is disabled", () => {
    assert.equal(
      shouldEnableCustomCursor({
        hasFinePointer: true,
        prefersReducedMotion: false,
      }),
      true,
    );
    assert.equal(
      shouldEnableCustomCursor({
        hasFinePointer: false,
        prefersReducedMotion: false,
      }),
      false,
    );
    assert.equal(
      shouldEnableCustomCursor({
        hasFinePointer: true,
        prefersReducedMotion: true,
      }),
      false,
    );
  });

  it("hides over text inputs/controls and expands over interactive elements", () => {
    assert.equal(
      classifyCursorTarget({ tagName: "INPUT", inputType: "email" }),
      "hidden",
    );
    assert.equal(classifyCursorTarget({ tagName: "TEXTAREA" }), "hidden");
    assert.equal(classifyCursorTarget({ tagName: "SELECT" }), "hidden");
    assert.equal(
      classifyCursorTarget({ tagName: "DIV", isContentEditable: true }),
      "hidden",
    );
    assert.equal(classifyCursorTarget({ tagName: "BUTTON" }), "pointer");
    assert.equal(classifyCursorTarget({ tagName: "A" }), "pointer");
    assert.equal(
      classifyCursorTarget({ tagName: "SPAN", hasInteractiveAncestor: true }),
      "pointer",
    );
    assert.equal(classifyCursorTarget({ tagName: "P" }), "default");
  });
});

describe("Phase 14.3 – Contact Us Validation & Backend Honesty", () => {
  it("validates required fields and email format", () => {
    const invalid = validateContactForm({
      fullName: "A",
      email: "bad-email",
      subject: "Hi",
      message: "Too short",
    });
    assert.equal(invalid.isValid, false);
    assert.ok(invalid.errors.fullName);
    assert.ok(invalid.errors.email);
    assert.ok(invalid.errors.subject);
    assert.ok(invalid.errors.message);

    const valid = validateContactForm({
      fullName: "Nour Hassan",
      email: "nour@example.com",
      subject: "Order Delivery Inquiry",
      message: "I would like to ask about delivery timing for Alexandria.",
    });
    assert.equal(valid.isValid, true);
    assert.deepEqual(valid.errors, {});
  });

  it("accurately reflects that no contact submission endpoint exists", () => {
    assert.equal(HAS_CONTACT_BACKEND_ENDPOINT, false);
    const contactSource = readProjectFile(
      "src/features/support/components/contact-view.tsx",
    );
    assert.match(contactSource, /HAS_CONTACT_BACKEND_ENDPOINT/);
    assert.match(contactSource, /toast\.contactUnavailableMsg/);
    assert.match(
      EN_DICTIONARY["toast.contactUnavailableMsg"],
      /temporarily unavailable/,
    );
  });
});

describe("Phase 14.3 – Shipping, Returns, Size Guide & FAQ Integrity", () => {
  it("connects /shipping to live getPublicShippingZones with retry support", () => {
    const shippingSource = readProjectFile(
      "src/features/support/components/shipping-view.tsx",
    );
    assert.match(shippingSource, /getPublicShippingZones/);
    assert.match(shippingSource, /clearShippingZonesCache/);
    assert.match(shippingSource, /ServiceUnavailableState/);
  });

  it("distinguishes pending order cancellation from unapproved post-delivery returns", () => {
    const returnsSource = readProjectFile(
      "src/features/support/components/returns-view.tsx",
    );
    assert.match(returnsSource, /support\.returns\.pendingBadge/);
    assert.match(returnsSource, /support\.returns\.cancelPendingTitle/);
    assert.match(
      EN_DICTIONARY["support.returns.pendingBadge"],
      /Pending Business Approval/,
    );
    assert.match(
      EN_DICTIONARY["support.returns.cancelPendingTitle"],
      /Cancelling a Pending Order/,
    );
  });

  it("provides Men, Women, Kids, and Shoes size tabs with honest pending measurement labels", () => {
    const ids = SIZE_GUIDE_CATEGORIES.map((c) => c.id);
    assert.deepEqual(ids, ["men", "women", "kids", "shoes"]);
    assert.equal(SIZE_GUIDE_PENDING_LABEL, "Awaiting approved sizing data");
  });

  it("filters FAQs by category and search query and handles empty matches", () => {
    const shippingFaqs = filterFaqItems(FAQ_ITEMS, "shipping", "");
    assert.ok(shippingFaqs.length >= 2);
    assert.ok(shippingFaqs.every((item) => item.category === "shipping"));

    const keywordMatches = filterFaqItems(FAQ_ITEMS, "all", "HttpOnly");
    assert.equal(keywordMatches.length, 1);
    assert.equal(keywordMatches[0].id, "session-security");

    const emptyMatches = filterFaqItems(FAQ_ITEMS, "all", "xyznonexistent123");
    assert.equal(emptyMatches.length, 0);
  });

  it("maps every Footer customer service link to an existing App Router page", () => {
    for (const link of FOOTER_CUSTOMER_SERVICE_LINKS) {
      const routeSegment = link.href.replace(/^\//, "");
      const pageFile = path.join(
        FRONTEND_ROOT,
        "src",
        "app",
        routeSegment,
        "page.tsx",
      );
      assert.equal(
        fs.existsSync(pageFile),
        true,
        `Expected page file to exist for footer link ${link.href}`,
      );
    }
  });
});
