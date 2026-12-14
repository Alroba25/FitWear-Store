import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  cardEntranceVariants,
  drawerLeftVariants,
  drawerRightVariants,
  dropdownVariants,
  EDITORIAL_EASE,
  feedbackVariants,
  getMotionTransition,
  MOTION_DURATION,
  pageTransitionVariants,
} from "../animations";

const FRONTEND_ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(FRONTEND_ROOT, relativePath), "utf8");
}

describe("Phase 14.2 – Shared Animation Presets & Reduced Motion", () => {
  it("exports consistent page, dropdown, drawer, feedback, and card presets", () => {
    assert.ok(pageTransitionVariants.hidden);
    assert.ok(pageTransitionVariants.visible);
    assert.ok(dropdownVariants.hidden);
    assert.ok(dropdownVariants.visible);
    assert.ok(dropdownVariants.exit);
    assert.ok(drawerRightVariants.hidden);
    assert.ok(drawerRightVariants.visible);
    assert.ok(drawerRightVariants.exit);
    assert.ok(drawerLeftVariants.hidden);
    assert.ok(drawerLeftVariants.visible);
    assert.ok(drawerLeftVariants.exit);
    assert.ok(feedbackVariants.hidden);
    assert.ok(feedbackVariants.visible);
    assert.ok(cardEntranceVariants.hidden);
    assert.ok(cardEntranceVariants.visible);
  });

  it("returns instant transition when reduced motion is enabled", () => {
    const reduced = getMotionTransition(true, 0.5);
    assert.deepEqual(reduced, { duration: 0.01 });

    const normal = getMotionTransition(false, MOTION_DURATION.slow);
    assert.deepEqual(normal, {
      duration: MOTION_DURATION.slow,
      ease: EDITORIAL_EASE,
    });
  });
});

describe("Phase 14.2 – Branded Loader, Error Experience & Auth Visuals", () => {
  it("uses the actual FitWear transparent logo asset and respects reduced motion in FitWearLoader", () => {
    const loaderSource = readProjectFile("src/components/ui/fitwear-loader.tsx");
    assert.match(loaderSource, /\/images\/fitwear-logo-dark\.png/);
    assert.match(loaderSource, /useReducedMotion/);
    assert.match(loaderSource, /export function FitWearLoader/);
    assert.match(loaderSource, /export function FullPageLoader/);
    assert.match(loaderSource, /export function SectionLoader/);

    const rootLoadingSource = readProjectFile("src/app/loading.tsx");
    assert.match(rootLoadingSource, /FullPageLoader/);
  });

  it("provides branded 404, general error boundary, and service unavailable components without leaking stack traces", () => {
    const errorStateSource = readProjectFile("src/components/ui/error-state.tsx");
    assert.match(errorStateSource, /export function ErrorState/);
    assert.match(errorStateSource, /export function ServiceUnavailableState/);
    assert.match(errorStateSource, /onRetry/);
    assert.match(errorStateSource, /BrandLogo/);

    const notFoundSource = readProjectFile("src/app/not-found.tsx");
    assert.match(notFoundSource, /ErrorState/);
    assert.match(notFoundSource, /code="404"/);

    const globalErrorSource = readProjectFile("src/app/error.tsx");
    assert.match(globalErrorSource, /ErrorState/);
    assert.match(globalErrorSource, /onRetry=\{reset\}/);
    assert.doesNotMatch(globalErrorSource, /error\.stack/);
    assert.doesNotMatch(globalErrorSource, /error\.message/);
  });

  it("replaces fashion model photos on /login and /register with the custom FitWear brand visual", () => {
    const brandVisualSource = readProjectFile(
      "src/features/auth/components/auth-brand-visual.tsx",
    );
    assert.match(brandVisualSource, /\/images\/fitwear-logo-dark\.png/);
    assert.match(brandVisualSource, /useReducedMotion/);

    const loginPage = readProjectFile("src/app/login/page.tsx");
    assert.match(loginPage, /visualVariant="login"/);
    assert.doesNotMatch(loginPage, /hero-campaign\.jpg/);

    const registerPage = readProjectFile("src/app/register/page.tsx");
    assert.match(registerPage, /visualVariant="register"/);
    assert.doesNotMatch(registerPage, /featured-collection\.jpg/);
  });
});
