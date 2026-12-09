import { createContext, useCallback, useMemo } from 'react';
import { authApi } from '@/services/auth.api';
import { authStore } from '@/store/authStore';
import { useStore } from '@/store/createStore';
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const user = useStore(authStore, (s) => s.user);
  const login = useCallback(async (payload) => {
    const session = await authApi.login(payload);
    authStore.set(session);
  }, []);
  const register = useCallback(async (payload) => {
    const session = await authApi.register(payload);
    authStore.set(session);
  }, []);
  const logout = useCallback(async () => {
    await authApi.logout();
    authStore.set({ user: null, token: null });
  }, []);
  const updateUser = useCallback((data) => {
    authStore.set((s) => ({ user: s.user ? { ...s.user, ...data } : s.user }));
  }, []);
  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, register, logout, updateUser }),
    [user, login, register, logout, updateUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
