import type { AdaptedUser } from "@/lib/adapters/user.adapter";

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
}

export interface AuthContextValue {
  user: AdaptedUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  sessionError: string | null;
  login: (input: LoginInput) => Promise<AdaptedUser>;
  register: (input: RegisterInput) => Promise<AdaptedUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AdaptedUser | null>;
}
