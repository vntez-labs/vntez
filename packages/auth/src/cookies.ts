/**
 * Security Cookie Names and Configuration for VNTEZ IAM OAuth 2.0 PKCE
 */

export const COOKIE_NAMES = {
  BROWSER_SESSION: 'vntez_browser_session',
  TRANSACTION: 'vntez_oauth_transaction',
  CODE_VERIFIER: 'vntez_code_verifier',
  STATE: 'vntez_oauth_state',
  ACCESS_TOKEN: 'vntez_access_token',
  REFRESH_TOKEN: 'vntez_refresh_token',
  USER_SESSION: 'vntez_user_session',
  REDIRECT_TARGET: 'vntez_auth_redirect',
} as const;

export const DEFAULT_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

/**
 * 5-minute lifespan for transient OAuth state and code_verifier cookies
 */
export const PKCE_COOKIE_MAX_AGE = 5 * 60; // 300 seconds
