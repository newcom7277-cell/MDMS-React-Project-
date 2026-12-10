// Access token is kept in memory and sessionStorage so a page reload in the same tab
// does not wipe the session. It is cleared when the tab closes.
// Refresh token stays in an HttpOnly cookie. localStorage is only a fallback when the API also returns one.

const ACCESS_TOKEN_KEY = "mdms_access_token";
const REFRESH_TOKEN_KEY = "mdms_refresh_token";

let inMemoryAccessToken: string | null = null;
let onAuthFailureCallback: (() => void) | null = null;

export const getAccessToken = (): string | null => {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  const stored = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  if (stored) inMemoryAccessToken = stored;
  return stored;
};

export const getRefreshToken = (): string | null =>
  localStorage.getItem(REFRESH_TOKEN_KEY);

export const setTokens = (
  accessToken: string | null,
  refreshToken?: string | null
): void => {
  inMemoryAccessToken = accessToken;
  if (accessToken) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const clearTokens = (): void => {
  inMemoryAccessToken = null;
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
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
