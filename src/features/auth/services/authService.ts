import http from "./http";
import type {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
} from "../types/authTypes";

// POST /api/Auth/login - Authenticates user and returns Access Token + Refresh Token + User
export const loginUser = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await http.post<LoginResponse>("/Auth/login", data);
  return response.data;
};

// POST /api/Auth/logout - Revokes the current refresh token in the database & clears HttpOnly cookie
export const logoutUser = async (): Promise<void> => {
  await http.post("/Auth/logout", {});
};

// POST /api/Auth/change-password - Changes the logged-in user's password
export const changePassword = async (data: ChangePasswordRequest): Promise<{ message: string }> => {
  const response = await http.post<{ message: string }>("/Auth/change-password", data);
  return response.data;
};
