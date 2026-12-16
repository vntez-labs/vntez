/**
 * VNTEZ IAM OAuth 2.0 PKCE Data Types & Interfaces
 * RFC 7636 & RFC 6749
 */

import type { VntezUser as SdkVntezUser } from '@vntez/sdk';

export interface VntezUser extends SdkVntezUser {
  sub: string;
  app_id?: string | null;
  role?: string;
  phone?: string;
  [key: string]: unknown;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  user: VntezUser | null;
  status: AuthStatus;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  setUser: (user: VntezUser | null) => void;
  setAuthenticated: (user: VntezUser) => void;
  setUnauthenticated: () => void;
  setError: (error: string | null) => void;
  logout: () => Promise<void>;
}
