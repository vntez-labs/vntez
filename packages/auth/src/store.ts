/**
 * Zustand Auth Store for Client-side Auth State Management
 */

'use client';

import { create } from 'zustand';
import type { AuthState, VntezUser } from './types';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  status: 'loading',
  isLoading: true,
  isAuthenticated: false,
  error: null,

  setUser: (user: VntezUser | null) =>
    set({
      user,
      isAuthenticated: !!user,
      status: user ? 'authenticated' : 'unauthenticated',
      isLoading: false,
    }),

  setToken: (accessToken: string | null) => set({ accessToken }),

  setAuthenticated: (user: VntezUser, accessToken?: string) =>
    set({
      user,
      accessToken: accessToken ?? null,
      status: 'authenticated',
      isAuthenticated: true,
      isLoading: false,
      error: null,
    }),

  setUnauthenticated: () =>
    set({
      user: null,
      accessToken: null,
      status: 'unauthenticated',
      isAuthenticated: false,
      isLoading: false,
      error: null,
    }),

  setError: (error: string | null) =>
    set({
      error,
      isLoading: false,
    }),

  logout: async () => {
    set({ status: 'loading', isLoading: true });
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Local session logout failed');
      const data = await response.json().catch(() => ({})) as { logoutUrl?: string | null };
      try {
        localStorage.removeItem('vntez_access_token');
        localStorage.removeItem('vntez_user_profile');
        sessionStorage.removeItem('vntez_oauth_state');
        sessionStorage.removeItem('vntez_code_verifier');
      } catch {}
      set({ user: null, accessToken: null, status: 'unauthenticated',
        isAuthenticated: false, isLoading: false, error: null });
      window.location.href = data?.logoutUrl || '/';
    } catch {
      set({ status: 'idle', isLoading: false, error: 'Logout failed. Please retry.' });
    }
  },
}));

export const useAuth = useAuthStore;
