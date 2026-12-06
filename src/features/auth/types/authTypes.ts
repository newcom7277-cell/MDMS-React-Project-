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
