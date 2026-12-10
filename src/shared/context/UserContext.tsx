import { useEffect, createContext, useContext, useState, type ReactNode } from "react";
import axios from "axios";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  registerAuthFailureHandler,
  setTokens,
} from "../../features/auth/utils/tokenUtils";
import { logoutUser } from "../../features/auth/services/authService";

// User details returned by the login API
export interface User {
  id: string;
  role: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  status: string;
  zoneId?: string;
  zoneName?: string;
  meterCount: number;
  notificationPrefs?: string;
  joinedOn: string;
  avatarUrl?: string;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loginSession: (user: User, accessToken: string) => void;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

type RefreshSessionResponse = {
  accessToken?: string;
  AccessToken?: string;
  refreshToken?: string;
  RefreshToken?: string;
  user?: User;
  User?: User;
};

// Deduplicates startup refresh in React StrictMode (prevents double-calling /api/Auth/refresh)
let startupRefreshPromise: Promise<RefreshSessionResponse> | null = null;

// Provider makes user details and auth actions available throughout the application
export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? (JSON.parse(savedUser) as User) : null;
  });

  const [isInitializing, setIsInitializing] = useState<boolean>(() => {
    // If user is in localStorage but accessToken is null (after F5), wait for refresh before rendering pages
    const savedUser = localStorage.getItem("user");
    return Boolean(savedUser && !getAccessToken());
  });

  const setUser = (newUser: User | null) => {
    setUserState(newUser);
    if (newUser) {
      localStorage.setItem("user", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("user");
    }
  };

  // Called after successful login: stores user info and keeps accessToken in memory (refreshToken is in HttpOnly cookie)
  const loginSession = (loggedInUser: User, accessToken: string) => {
    setTokens(accessToken);
    setUser(loggedInUser);
  };

  // Called when user clicks Logout: revokes refresh token on backend and clears local state
  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Even if network fails, clear local session
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  // On app startup (or F5 page refresh): if user exists in localStorage but accessToken in memory is null,
  // silently call /api/Auth/refresh using the HttpOnly cookie to restore the accessToken.
  useEffect(() => {
    registerAuthFailureHandler(() => {
      setUser(null);
    });

    if (user && !getAccessToken()) {
      const rt = getRefreshToken();

      if (!startupRefreshPromise) {
        // Cookie is the primary refresh credential. Body token is optional.
        startupRefreshPromise = axios
          .post<RefreshSessionResponse>(
            "/api/Auth/refresh",
            rt ? { refreshToken: rt } : {},
            { withCredentials: true }
          )
          .then((res) => res.data)
          .finally(() => {
            startupRefreshPromise = null;
          });
      }

      startupRefreshPromise
        .then((data) => {
          const accessToken = data.accessToken ?? data.AccessToken;
          const refreshToken = data.refreshToken ?? data.RefreshToken;
          const refreshedUser = data.user ?? data.User;

          if (!accessToken) {
            throw new Error("Refresh response did not include an access token");
          }

          setTokens(accessToken, refreshToken);
          if (refreshedUser) setUser(refreshedUser);
        })
        .catch(() => {
          clearTokens();
          setUser(null);
        })
        .finally(() => {
          setIsInitializing(false);
        });
    } else {
      setIsInitializing(false);
    }
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loginSession, logout }}>
      {isInitializing ? (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
          Restoring session...
        </div>
      ) : (
        children
      )}
    </UserContext.Provider>
  );
};

// Custom hook to access user details and auth helpers
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used inside UserProvider");
  }
  return context;
};
