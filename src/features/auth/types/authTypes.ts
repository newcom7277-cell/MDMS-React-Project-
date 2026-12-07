import type { User } from "../../../shared/context/UserContext";

// Request body sent to POST /api/Auth/login
export interface LoginRequest {
  email: string;
  password: string;
}

// Response returned by POST /api/Auth/login and POST /api/Auth/refresh
// Note: RefreshToken is NOT returned in JSON; it is stored in an HttpOnly cookie.
export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  accessTokenExpiresAt: string;
  user: User;
}

// Request body sent to POST /api/Auth/refresh and POST /api/Auth/logout
export interface RefreshTokenRequest {
  refreshToken: string;
}

// Request body sent to POST /api/Auth/change-password
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// Request body sent to POST /api/Auth/forgot-password
export interface ForgotPasswordRequest {
  email: string;
}

// Request body sent to POST /api/Auth/reset-password
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  email?: string;
}

// Development-only DevMailbox message returned by GET /api/DevMailbox
export interface DevMailMessage {
  id: string;
  toEmail: string;
  subject: string;
  body: string;
  actionLink?: string;
  createdAt: string;
}
