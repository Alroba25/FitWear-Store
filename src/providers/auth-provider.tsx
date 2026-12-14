"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AdaptedUser } from "@/lib/adapters/user.adapter";
import {
  clearCheckoutDraft,
  clearLastConfirmedOrder,
} from "@/lib/checkout-storage";
import { clearAdminAnalyticsCache } from "@/services/admin-analytics.service";
import {
  fetchCurrentUser,
  loginWithCredentials,
  logoutSession,
  registerAccount,
} from "@/services/auth.service";
import {
  isApiError,
  isForbiddenError,
  isUnauthorizedError,
} from "@/types/api";
import type {
  AuthContextValue,
  AuthStatus,
  LoginInput,
  RegisterInput,
} from "@/features/auth/types/auth";

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Centralized authentication provider backed by HttpOnly JWT cookies.
 * - Never stores JWTs or user credentials in localStorage/sessionStorage.
 * - Hydrates once on mount via `GET /me` (`credentials: "include"`).
 * - Distinguishes 401/403 (unauthenticated) from network/5xx errors (`status: "error"`).
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AdaptedUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [sessionError, setSessionError] = useState<string | null>(null);
  const hasHydratedRef = useRef(false);

  const refreshUser = useCallback(async (): Promise<AdaptedUser | null> => {
    setSessionError(null);
    setStatus((prev) => (prev === "authenticated" ? prev : "loading"));

    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setStatus("authenticated");
      return currentUser;
    } catch (error) {
      if (isUnauthorizedError(error) || isForbiddenError(error)) {
        setUser(null);
        setStatus("unauthenticated");
        setSessionError(null);
        return null;
      }

      // Network or server failure: do NOT falsely mark the user logged out
      const message = isApiError(error)
        ? error.message
        : "Unable to verify your session right now. Please try again.";
      setStatus("error");
      setSessionError(message);
      return null;
    }
  }, []);

  useEffect(() => {
    if (hasHydratedRef.current) return;
    hasHydratedRef.current = true;
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (input: LoginInput): Promise<AdaptedUser> => {
    const authenticatedUser = await loginWithCredentials(input);
    setUser(authenticatedUser);
    setStatus("authenticated");
    setSessionError(null);
    return authenticatedUser;
  }, []);

  /**
   * Calls `POST /register`. Because the Backend does NOT issue an HttpOnly
   * cookie on registration, this intentionally does NOT mark the user authenticated.
   */
  const register = useCallback(
    async (input: RegisterInput): Promise<AdaptedUser> => {
      return registerAccount(input);
    },
    [],
  );

  /**
   * Calls `POST /logout` to clear the Backend HttpOnly cookie.
   * Only clears client state if the Backend request succeeds.
   */
  const logout = useCallback(async (): Promise<void> => {
    await logoutSession();
    clearCheckoutDraft();
    clearLastConfirmedOrder();
    clearAdminAnalyticsCache();
    setUser(null);
    setStatus("unauthenticated");
    setSessionError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated" && user !== null,
      isLoading: status === "loading",
      isInitialized: status !== "loading",
      sessionError,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, status, sessionError, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
