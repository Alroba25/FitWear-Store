import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { AR_DICTIONARY, EN_DICTIONARY, translate } from "../i18n";
import {
  DEFAULT_VISITOR_PREFERENCES,
  getLanguageDirection,
  LOGO_UPLOAD_LIMITS,
  resolveEffectiveLanguage,
  resolveEffectiveThemeMode,
  resolveTheme,
  sanitizeVisitorPreferences,
  validateLogoDimensions,
  validateLogoFile,
} from "../settings-storage";
import { isToastAllowedByPreferences, formatApiErrorForToast } from "../toast-utils";
import { localizeApiErrorMessage } from "../error-i18n";
import { ApiError } from "../../types/api";
import {
  clearPublicSettingsCache,
  fetchPublicStoreSettings,
  restoreAdminStoreLogo,
  updateAdminStoreSettings,
  uploadAdminStoreLogo,
} from "../../services/settings.service";

describe("Phase 14.5.1 – Store Defaults vs Visitor Overrides & Logo Validation", () => {
  it("sanitizes visitor preferences safely and strips unexpected auth fields", () => {
    assert.deepEqual(sanitizeVisitorPreferences(null), DEFAULT_VISITOR_PREFERENCES);

    const sanitized = sanitizeVisitorPreferences({
      languageOverride: "ar",
      themeOverride: "dark",
      notifications: { orderActivity: false },
      token: "should-never-be-kept",
    });

    assert.equal(sanitized.languageOverride, "ar");
    assert.equal(sanitized.themeOverride, "dark");
    assert.equal(sanitized.notifications.orderActivity, false);
    assert.equal(sanitized.notifications.cartAndStock, true);
    assert.equal("token" in sanitized, false);
  });

  it("uses store default language/theme for new visitors and applies individual overrides", () => {
    assert.equal(resolveEffectiveLanguage(null, "ar"), "ar");
    assert.equal(resolveEffectiveLanguage("en", "ar"), "en");
    assert.equal(resolveEffectiveThemeMode(null, "dark"), "dark");
    assert.equal(resolveEffectiveThemeMode("light", "dark"), "light");
    assert.equal(resolveTheme("system", true), "dark");
    assert.equal(resolveTheme("system", false), "light");
  });

  it("validates logo file formats, 2 MB cap, and 40-1600px dimensions", () => {
    assert.ok(
      validateLogoFile({ name: "logo.gif", type: "image/gif", size: 10_000 }),
    );
    assert.ok(
      validateLogoFile({
        name: "huge.png",
        type: "image/png",
        size: LOGO_UPLOAD_LIMITS.maxBytes + 1,
      }),
    );
    assert.equal(
      validateLogoFile({ name: "brand.png", type: "image/png", size: 512_000 }),
      null,
    );

    assert.ok(validateLogoDimensions(20, 20));
    assert.ok(validateLogoDimensions(2000, 800));
    assert.equal(validateLogoDimensions(360, 240), null);
  });
});

describe("Phase 14.5.1 – Backend Settings API Service Integration", () => {
  it("fetches public settings, updates defaults, uploads FormData logo, and restores default", async () => {
    clearPublicSettingsCache();
    const calls: { url: string; method: string; body?: unknown }[] = [];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      calls.push({ url, method, body: init?.body });

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            settings: {
              logo: {
                url:
                  method === "DELETE"
                    ? null
                    : "https://res.cloudinary.com/demo/image/upload/fitwear-logo.png",
                publicId: method === "DELETE" ? null : "fitwear/branding/logo-1",
                width: 300,
                height: 200,
              },
              defaultLanguage: "ar",
              defaultTheme: "dark",
              notifications: {
                orderActivity: true,
                cartAndStock: false,
                accountFeedback: true,
                adminActions: true,
              },
              updatedAt: "2026-12-14T00:00:00Z",
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    try {
      const pub = await fetchPublicStoreSettings({ forceRefresh: true });
      assert.equal(pub.defaultLanguage, "ar");
      assert.equal(
        pub.logoUrl,
        "https://res.cloudinary.com/demo/image/upload/fitwear-logo.png",
      );

      const updated = await updateAdminStoreSettings({
        defaultLanguage: "ar",
        defaultTheme: "dark",
      });
      assert.equal(updated.defaultTheme, "dark");

      const mockFile = new File([new Uint8Array([1, 2, 3])], "logo.png", {
        type: "image/png",
      });
      const uploaded = await uploadAdminStoreLogo(mockFile);
      assert.equal(uploaded.logoPublicId, "fitwear/branding/logo-1");

      const restored = await restoreAdminStoreLogo();
      assert.equal(restored.logoUrl, null);

      assert.equal(calls[0].method, "GET");
      assert.match(calls[0].url, /\/settings\/public$/);
      assert.equal(calls[1].method, "PATCH");
      assert.equal(calls[2].method, "POST");
      assert.ok(calls[2].body instanceof FormData);
      assert.equal(calls[3].method, "DELETE");
    } finally {
      globalThis.fetch = originalFetch;
      clearPublicSettingsCache();
    }
  });
});

describe("Phase 14.5.1 – i18n Parity, RTL & Notification Preferences", () => {
  it("provides full English/Arabic dictionary parity and dynamic interpolation", () => {
    const enKeys = Object.keys(EN_DICTIONARY);
    const arKeys = Object.keys(AR_DICTIONARY);
    assert.deepEqual(arKeys.sort(), enKeys.sort());

    assert.equal(translate("en", "cart.title"), "Shopping Bag");
    assert.equal(translate("ar", "cart.title"), "حقيبة التسوق");
    assert.equal(translate("ar", "cart.size", { size: "M" }), "المقاس M");
    assert.equal(getLanguageDirection("en"), "ltr");
    assert.equal(getLanguageDirection("ar"), "rtl");
  });

  it("respects muted notification categories while never suppressing critical error toasts", () => {
    const prefs = {
      orderActivity: false,
      cartAndStock: false,
      accountFeedback: true,
      adminActions: false,
    };

    assert.equal(
      isToastAllowedByPreferences(
        { variant: "success", category: "cartAndStock" },
        prefs,
      ),
      false,
    );
    assert.equal(
      isToastAllowedByPreferences(
        { variant: "error", category: "cartAndStock" },
        prefs,
      ),
      true,
    );

    const settingsSource = fs.readFileSync(
      path.join(
        process.cwd(),
        "src/features/admin/settings/admin-settings-view.tsx",
      ),
      "utf8",
    );
    assert.doesNotMatch(settingsSource, /BRAND_SWATCHES/);
    assert.match(settingsSource, /uploadAdminStoreLogo/);
    assert.match(settingsSource, /restoreAdminStoreLogo/);
  });
});

describe("Phase 14.5.3 – Backend API Error Localization & Full Dictionary Audit", () => {
  it("translates known Backend error messages into Arabic/English while preserving unknown messages safely", () => {
    assert.equal(
      localizeApiErrorMessage("Invalid email or password", "ar"),
      "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    );
    assert.equal(
      localizeApiErrorMessage("Insufficient stock for variant", "ar"),
      "الكمية المطلوبة تتجاوز المخزون المتاح حالياً.",
    );
    assert.equal(
      localizeApiErrorMessage("Custom unmapped backend detail", "ar"),
      "Custom unmapped backend detail",
    );

    const apiErr = new ApiError("Invalid email or password", {
      status: 401,
    });
    const arToast = formatApiErrorForToast(apiErr, undefined, "ar");
    assert.equal(arToast.title, "تسجيل الدخول مطلوب");
    assert.equal(arToast.message, "البريد الإلكتروني أو كلمة المرور غير صحيحة.");
  });

  it("ensures every EN and AR dictionary value is non-empty", () => {
    for (const [key, val] of Object.entries(EN_DICTIONARY)) {
      assert.ok(val.trim().length > 0, `Empty EN key: ${key}`);
    }
    for (const [key, val] of Object.entries(AR_DICTIONARY)) {
      assert.ok(val.trim().length > 0, `Empty AR key: ${key}`);
    }
  });
});
