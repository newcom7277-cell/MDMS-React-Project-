import http from "./http";
import { getRefreshToken } from "../utils/tokenUtils";
import type {
  ChangePasswordRequest,
  DevMailMessage,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
} from "../types/authTypes";

// POST /api/Auth/login - Authenticates user and returns Access Token + Refresh Token + User
export const loginUser = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await http.post<LoginResponse>("/Auth/login", data);
  return response.data;
};

// POST /api/Auth/logout - Revokes the current refresh token in the database
export const logoutUser = async (): Promise<void> => {
  await http.post("/Auth/logout", { refreshToken: getRefreshToken() ?? "" });
};

// POST /api/Auth/change-password - Changes the logged-in user's password
export const changePassword = async (data: ChangePasswordRequest): Promise<{ message: string }> => {
  const response = await http.post<{ message: string }>("/Auth/change-password", data);
  return response.data;
};

// POST /api/Auth/forgot-password - Sends a 30-min single-use password reset link
export const forgotPassword = async (data: ForgotPasswordRequest): Promise<{ message: string }> => {
  const response = await http.post<{ message: string }>("/Auth/forgot-password", data);
  return response.data;
};

// POST /api/Auth/reset-password - Resets password using a valid reset/setup token
export const resetPassword = async (data: ResetPasswordRequest): Promise<{ message: string }> => {
  const response = await http.post<{ message: string }>("/Auth/reset-password", data);
  return response.data;
};

// GET /api/DevMailbox - Development-only mail previewer for local reset/onboarding links
export const getDevMailbox = async (toEmail?: string): Promise<DevMailMessage[]> => {
  const response = await http.get<DevMailMessage[]>("/DevMailbox", {
    params: toEmail ? { toEmail } : undefined,
  });
  return response.data;
};
