import { createContext, useContext, useState, useCallback } from 'react';
import {
  getToken,
  getUser,
  setToken,
  setUser,
  clearAuth,
} from '../utils/tokenUtils';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUserState] = useState(() => getUser());

  // Call this after a successful login or reset-password
  const login = useCallback((newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setTokenState(newToken);
    setUserState(newUser);
  }, []);

  // Call this on logout
  const logout = useCallback(() => {
    clearAuth();
    setTokenState(null);
    setUserState(null);
  }, []);

  // Update user in state + storage (used after profile edits)
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    setUserState(updatedUser);
  }, []);

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, updateUser, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — use this everywhere instead of useContext(AuthContext)
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}