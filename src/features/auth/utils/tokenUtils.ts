// In-memory store for Access Token ONLY.
// Refresh Token is stored in an HttpOnly cookie by the backend and is never accessible to JavaScript.

let inMemoryAccessToken: string | null = null;
let onAuthFailureCallback: (() => void) | null = null;

export const getAccessToken = (): string | null => inMemoryAccessToken;

export const setTokens = (accessToken: string | null): void => {
  inMemoryAccessToken = accessToken;
};

export const clearTokens = (): void => {
  inMemoryAccessToken = null;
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
