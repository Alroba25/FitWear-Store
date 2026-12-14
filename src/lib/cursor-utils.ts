export type CursorMode = "default" | "pointer" | "hidden";

export interface CursorEnvironment {
  hasFinePointer: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Determines whether the FitWear custom cursor should activate.
 * Enabled only on fine-pointer devices (mouse/trackpad) and disabled
 * on touch devices or when `prefers-reduced-motion` is enabled.
 */
export function shouldEnableCustomCursor(env: CursorEnvironment): boolean {
  return env.hasFinePointer && !env.prefersReducedMotion;
}

const TEXT_INPUT_TYPES = new Set([
  "text",
  "email",
  "password",
  "search",
  "tel",
  "url",
  "number",
  "date",
  "datetime-local",
  "time",
]);

export interface CursorTargetSnapshot {
  tagName?: string;
  inputType?: string | null;
  role?: string | null;
  isContentEditable?: boolean;
  hasTextInputAncestor?: boolean;
  hasInteractiveAncestor?: boolean;
}

/**
 * Classifies the hovered DOM target so native text inputs and form controls
 * remain completely unobstructed while interactive buttons/links get subtle feedback.
 */
export function classifyCursorTarget(target: CursorTargetSnapshot): CursorMode {
  const tag = (target.tagName ?? "").toUpperCase();

  if (
    target.isContentEditable ||
    target.hasTextInputAncestor ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  ) {
    return "hidden";
  }

  if (tag === "INPUT") {
    const type = (target.inputType ?? "text").toLowerCase();
    if (TEXT_INPUT_TYPES.has(type)) {
      return "hidden";
    }
    return "pointer";
  }

  if (
    tag === "A" ||
    tag === "BUTTON" ||
    tag === "SUMMARY" ||
    target.role === "button" ||
    target.role === "link" ||
    target.role === "tab" ||
    target.role === "menuitem" ||
    target.hasInteractiveAncestor
  ) {
    return "pointer";
  }

  return "default";
}
