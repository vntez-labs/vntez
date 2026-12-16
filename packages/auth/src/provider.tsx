/**
 * AuthProvider component
 * Hydrates Zustand store with initial server session and maintains client sync
 */

'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from './store';

export interface AuthProviderProps {
  children: React.ReactNode;
  profilePath?: string;
}

export function AuthProvider({ children, profilePath }: AuthProviderProps) {
  const initialized = useRef(false);
  const { setAuthenticated, setUnauthenticated } = useAuthStore();

  const syncSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.user) {
          let user = data.user;
          if (profilePath) {
            const profileResponse = await fetch(profilePath, {
              credentials: 'same-origin',
              cache: 'no-store',
            });
            if (profileResponse.ok) {
              const profileData = await profileResponse.json();
              if (profileData?.user) user = profileData.user;
            }
          }
          setAuthenticated(user);
          return true;
        }
      }
      setUnauthenticated();
      return false;
    } catch {
      setUnauthenticated();
      return false;
    }
  }, [profilePath, setAuthenticated, setUnauthenticated]);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      // Migrate these server-managed applications away from legacy SDK token storage.
      try {
        localStorage.removeItem('vntez_access_token');
        localStorage.removeItem('vntez_user_profile');
      } catch {}
      syncSession().then((ok) => {
        if (!ok) setUnauthenticated();
      });
    }

    // 1. Sliding session & auto-refresh on tab visibility / window focus
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncSession();
      }
    };
    const handleFocus = () => {
      syncSession();
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    // 2. Periodic background keep-alive heartbeat (every 10 minutes)
    const intervalId = setInterval(() => {
      syncSession();
    }, 10 * 60 * 1000);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      clearInterval(intervalId);
    };
  }, [setAuthenticated, setUnauthenticated, syncSession]);

  return <>{children}</>;
}
