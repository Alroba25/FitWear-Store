import { API_ENDPOINTS } from "../constants/api";
import {
  adaptBackendUser,
  toBackendRegisterPayload,
  type AdaptedUser,
} from "../lib/adapters/user.adapter";
import { apiClient } from "../lib/api-client";
import type { BackendApiResponse, BackendUser } from "../types/api";
import type { LoginInput, RegisterInput } from "../features/auth/types/auth";

interface AuthUserData {
  user: BackendUser;
}

export async function fetchCurrentUser(): Promise<AdaptedUser> {
  const response = await apiClient.get<BackendApiResponse<AuthUserData>>(
    API_ENDPOINTS.auth.me,
  );
  if (!response.data?.user) {
    throw new Error("Backend did not return a user object from /me.");
  }
  return adaptBackendUser(response.data.user);
}

export async function loginWithCredentials(
  input: LoginInput,
): Promise<AdaptedUser> {
  const response = await apiClient.post<BackendApiResponse<AuthUserData>>(
    API_ENDPOINTS.auth.login,
    {
      email: input.email.trim().toLowerCase(),
      password: input.password,
    },
  );
  if (!response.data?.user) {
    throw new Error("Backend did not return a user object from /login.");
  }
  return adaptBackendUser(response.data.user);
}

export async function registerAccount(
  input: RegisterInput,
): Promise<AdaptedUser> {
  const payload = toBackendRegisterPayload(input);
  const response = await apiClient.post<BackendApiResponse<AuthUserData>>(
    API_ENDPOINTS.auth.register,
    payload,
  );
  if (!response.data?.user) {
    throw new Error("Backend did not return a user object from /register.");
  }
  return adaptBackendUser(response.data.user);
}

export async function logoutSession(): Promise<void> {
  await apiClient.post<BackendApiResponse>(API_ENDPOINTS.auth.logout);
}
