import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * LocalStorage keys used by the authentication system.
 * Keeping them centralized avoids typos and makes future changes easier.
 */
const STORAGE_KEYS = {
  USER: "user",
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
};

/**
 * AuthContext
 * ----------------------------
 * Provides authentication state and auth actions across the app.
 */
export const AuthContext = createContext({
  user: null,
  authReady: false,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
});

/**
 * AuthProvider
 * ----------------------------
 * Stores authenticated user data, restores auth state from LocalStorage,
 * and exposes login/logout actions to the rest of the application.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  /**
   * Restore the saved user when the app first loads.
   * The try/catch prevents corrupted LocalStorage data from crashing the app.
   */
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);

      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Failed to restore saved user:", error);

      // Remove invalid saved data so the app can recover cleanly.
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    } finally {
      setAuthReady(true);
    }
  }, []);

  /**
   * Save the authenticated user and tokens after successful login.
   * The API response shape is preserved to avoid breaking existing components.
   */
  const login = useCallback((userData) => {
    setUser(userData);

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

    if (userData?.access_token) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, userData.access_token);
    }

    if (userData?.refresh_token) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, userData.refresh_token);
    }
  }, []);

  /**
   * Clear only authentication-related data.
   * This is safer than localStorage.clear(), which removes unrelated app data too.
   */
  const logout = useCallback(() => {
    setUser(null);

    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      authReady,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, authReady, login, logout]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};