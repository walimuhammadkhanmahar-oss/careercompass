import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [checking, setChecking] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await api.getSession();
      setAccount(res?.data?.authenticated ? res.data.account : null);
    } catch {
      setAccount(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Unified login for both regular users and administrators
  const signIn = useCallback(async (credentials) => {
    const res = await api.signIn(credentials);
    setAccount(res.data.account);
    return res.data.account;
  }, []);

  // Admin-specific login (used by /admin/login)
  const login = useCallback(async (credentials) => {
    const res = await api.login(credentials);
    const acc = res.data.account || res.data.admin;
    setAccount(acc);
    return acc;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    setAccount(res.data.account);
    return res.data.account;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setAccount(null);
    }
  }, []);

  const clearAuth = useCallback(() => {
    setAccount(null);
  }, []);

  const toggleSave = useCallback(async (opportunityId) => {
    const res = await api.toggleSavedOpportunity(opportunityId);
    const nextIds = res?.data?.savedOpportunities || [];
    setAccount((prev) => (prev ? { ...prev, savedOpportunities: nextIds } : prev));
    return res;
  }, []);

  const markApplied = useCallback((opportunityId) => {
    const idStr = String(opportunityId);
    setAccount((prev) => {
      if (!prev) return prev;
      const existing = prev.appliedOpportunities || [];
      if (existing.includes(idStr)) return prev;
      return { ...prev, appliedOpportunities: [...existing, idStr] };
    });
  }, []);

  const role = account?.role || null;
  const isAdmin = role === 'administrator';
  const isUser = role === 'user';
  const isAuthenticated = Boolean(account);
  const savedIds = account?.savedOpportunities || [];
  const appliedIds = account?.appliedOpportunities || [];

  return (
    <AuthContext.Provider
      value={{
        account,
        admin: isAdmin ? account : null,
        user: isUser ? account : null,
        role,
        isAdmin,
        isUser,
        checking,
        isAuthenticated,
        savedIds,
        appliedIds,
        signIn,
        login,
        register,
        logout,
        checkSession,
        clearAuth,
        toggleSave,
        markApplied,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
