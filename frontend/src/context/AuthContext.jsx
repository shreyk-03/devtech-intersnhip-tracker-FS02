import { createContext, useContext, useState, useCallback } from 'react';
import {
  TOKEN_STORAGE_KEY,
  ADMIN_STORAGE_KEY,
  adminLogin as apiAdminLogin,
} from '../services/api';

const AuthContext = createContext(null);

function loadStoredAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [admin, setAdmin] = useState(() => loadStoredAdmin());

  const login = useCallback(async (email, password) => {
    const result = await apiAdminLogin({ email, password });
    const { token: newToken, admin: adminUser } = result.data;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminUser));
    setToken(newToken);
    setAdmin(adminUser);
    return adminUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setToken(null);
    setAdmin(null);
  }, []);

  const value = {
    token,
    admin,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
