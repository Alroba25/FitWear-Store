import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { buildLoginUrl, getSafeRedirectPath } from "../auth-redirect";
import {
  fetchCurrentUser,
  loginWithCredentials,
  logoutSession,
  registerAccount,
} from "../../services/auth.service";
import {
  ApiError,
  isNetworkError,
  isUnauthorizedError,
  isValidationError,
} from "../../types/api";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function mockFetchOnce(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
) {
  globalThis.fetch = handler as typeof fetch;
}

const SAMPLE_BACKEND_USER = {
  id: "65f1a2b3c4d5e6f7a8b9c0d1",
  name: "Nour Hassan",
  email: "nour@example.com",
  phone: "01012345678",
  role: "customer" as const,
  isActive: true,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
};

describe("Open-Redirect Protection (auth-redirect)", () => {
  it("accepts safe relative internal paths and preserves query strings", () => {
    assert.equal(getSafeRedirectPath("/account"), "/account");
    assert.equal(getSafeRedirectPath("/account/orders"), "/account/orders");
    assert.equal(
      getSafeRedirectPath("/admin/products?page=2"),
      "/admin/products?page=2",
    );
    assert.equal(
      buildLoginUrl("/account/orders"),
      "/login?next=%2Faccount%2Forders",
    );
  });

  it("rejects external URLs, protocol-relative URLs, backslashes, and auth loops", () => {
    assert.equal(getSafeRedirectPath("https://evil.example.com"), "/account");
    assert.equal(getSafeRedirectPath("http://evil.example.com/a"), "/account");
    assert.equal(getSafeRedirectPath("//evil.example.com"), "/account");
    assert.equal(getSafeRedirectPath("/\\evil.example.com"), "/account");
    assert.equal(getSafeRedirectPath("/javascript:alert(1)"), "/account");
    assert.equal(getSafeRedirectPath("/login"), "/account");
    assert.equal(getSafeRedirectPath("/register"), "/account");
    assert.equal(buildLoginUrl("https://evil.example.com"), "/login");
  });
});

describe("Auth Service & Cookie Session Hydration", () => {
  it("hydrates current user via GET /me with credentials: include", async () => {
    let capturedUrl = "";
    let capturedCreds: RequestCredentials | undefined;

    mockFetchOnce(async (input, init) => {
      capturedUrl = String(input);
      capturedCreds = init?.credentials;
      return new Response(
        JSON.stringify({ success: true, data: { user: SAMPLE_BACKEND_USER } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    const user = await fetchCurrentUser();
    assert.equal(capturedUrl, "http://localhost:5000/me");
    assert.equal(capturedCreds, "include");
    assert.equal(user.fullName, "Nour Hassan");
    assert.equal(user.role, "customer");
  });

  it("distinguishes 401 unauthorized from network failures on GET /me", async () => {
    mockFetchOnce(
      async () =>
        new Response(
          JSON.stringify({ success: false, message: "Authentication required" }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
    );

    await assert.rejects(
      () => fetchCurrentUser(),
      (err: unknown) => isUnauthorizedError(err),
    );

    mockFetchOnce(async () => {
      throw new TypeError("Failed to fetch");
    });

    await assert.rejects(
      () => fetchCurrentUser(),
      (err: unknown) => isNetworkError(err) && !isUnauthorizedError(err),
    );
  });

  it("submits POST /login with credentials: include and surfaces invalid credentials", async () => {
    let capturedBody = "";

    mockFetchOnce(async (_input, init) => {
      capturedBody = String(init?.body ?? "");
      return new Response(
        JSON.stringify({
          success: true,
          message: "Logged in successfully",
          data: { user: { ...SAMPLE_BACKEND_USER, role: "admin" } },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    const admin = await loginWithCredentials({
      email: "  Admin@FitWear.eg ",
      password: "Password123!",
    });
    assert.equal(admin.role, "admin");
    assert.deepEqual(JSON.parse(capturedBody), {
      email: "admin@fitwear.eg",
      password: "Password123!",
    });

    mockFetchOnce(
      async () =>
        new Response(
          JSON.stringify({
            success: false,
            message: "Invalid email or password",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
    );

    await assert.rejects(
      () =>
        loginWithCredentials({
          email: "wrong@fitwear.eg",
          password: "bad",
        }),
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 401 &&
        err.message === "Invalid email or password",
    );
  });

  it("submits POST /register using Backend name/email/password/phone contract", async () => {
    let capturedBody = "";

    mockFetchOnce(async (_input, init) => {
      capturedBody = String(init?.body ?? "");
      return new Response(
        JSON.stringify({
          success: true,
          message: "Account registered successfully",
          data: { user: SAMPLE_BACKEND_USER },
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    });

    const created = await registerAccount({
      fullName: "Nour Hassan",
      email: "Nour@Example.com",
      phone: "01012345678",
      password: "Password123!",
    });

    assert.equal(created.fullName, "Nour Hassan");
    assert.deepEqual(JSON.parse(capturedBody), {
      name: "Nour Hassan",
      email: "nour@example.com",
      password: "Password123!",
      phone: "01012345678",
    });

    mockFetchOnce(
      async () =>
        new Response(
          JSON.stringify({
            success: false,
            message: "Validation failed",
            errors: [{ field: "name", message: "Name is too short" }],
          }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        ),
    );

    await assert.rejects(
      () =>
        registerAccount({
          fullName: "N",
          email: "n@e.com",
          phone: "01012345678",
          password: "Password123!",
        }),
      (err: unknown) =>
        isValidationError(err) &&
        err.toFieldErrors({ name: "fullName" }).fullName ===
          "Name is too short",
    );
  });

  it("calls POST /logout and propagates network failure without swallowing errors", async () => {
    let calledMethod = "";
    mockFetchOnce(async (_input, init) => {
      calledMethod = init?.method ?? "";
      return new Response(
        JSON.stringify({ success: true, message: "Logged out successfully" }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    await logoutSession();
    assert.equal(calledMethod, "POST");

    mockFetchOnce(async () => {
      throw new TypeError("Network offline");
    });

    await assert.rejects(
      () => logoutSession(),
      (err: unknown) => isNetworkError(err),
    );
  });
});
