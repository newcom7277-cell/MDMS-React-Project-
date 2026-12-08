// In-memory store for Access Token ONLY.
// Refresh Token is stored in an HttpOnly cookie by the backend and is never accessible to JavaScript.

const REFRESH_TOKEN_KEY = "mdms_refresh_token";

let inMemoryAccessToken: string | null = null;
let onAuthFailureCallback: (() => void) | null = null;

export const getAccessToken = (): string | null => inMemoryAccessToken;

export const getRefreshToken = (): string | null =>
  localStorage.getItem(REFRESH_TOKEN_KEY);

export const setTokens = (
  accessToken: string | null,
  refreshToken?: string | null
): void => {
  inMemoryAccessToken = accessToken;
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const clearTokens = (): void => {
  inMemoryAccessToken = null;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

// Allows UserContext to register a callback that clears React state when refresh fails
export const registerAuthFailureHandler = (callback: () => void): void => {
  onAuthFailureCallback = callback;
};

export const triggerAuthFailure = (): void => {
  clearTokens();
  if (onAuthFailureCallback) {
    onAuthFailureCallback();
  }
};
