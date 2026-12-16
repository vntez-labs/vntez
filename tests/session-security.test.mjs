import { afterAll, beforeEach, expect, mock, test } from 'bun:test';
import { createVntezAuthHandler } from '@vntez/sdk/next';

const originalFetch = globalThis.fetch;
let refreshCount = 0;

const auth = createVntezAuthHandler({
  clientId: 'vntez-console',
  clientSecret: 'fixture-secret',
  iamUrl: 'https://iam.example.test',
  sessionSecret: 'fixture-session-secret-at-least-16-chars',
});

beforeEach(() => {
  refreshCount = 0;
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (url.pathname === '/oauth/token') {
      const body = new URLSearchParams(String(init.body || ''));
      if (body.get('grant_type') === 'refresh_token') refreshCount++;
      return Response.json({
        access_token: `access-${refreshCount || 'initial'}`,
        refresh_token: `refresh-${refreshCount || 'initial'}`,
        token_type: 'Bearer',
        expires_in: refreshCount ? 3600 : 30,
      });
    }
    if (url.pathname === '/oauth/userinfo') {
      expect(url.searchParams.get('app_id')).toBe('vntez-console');
      return Response.json({
        sub: 'fixture-user',
        email: 'member@example.test',
        name: 'Fixture User',
        app_id: 'vntez-console',
        roles: ['admin'],
        permissions: ['apps:read', 'apps:write'],
      });
    }
    if (url.pathname === '/oauth/revoke') return Response.json({ success: true });
    throw new Error(`Unexpected request ${url.pathname}`);
  };
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  mock.restore();
});

test('SDK catch-all handles login, callback, session guards, refresh, and SSO logout', async () => {
  const login = await auth.GET(new Request(
    'https://console.example.test/api/auth/login?prompt=select_account&redirect=%2Fapps',
  ));
  expect(login.status).toBe(302);
  const authorizeUrl = new URL(login.headers.get('location'));
  expect(authorizeUrl.pathname).toBe('/oauth/authorize');
  expect(authorizeUrl.searchParams.get('prompt')).toBe('select_account');
  expect(authorizeUrl.searchParams.get('code_challenge_method')).toBe('S256');
  const transactionCookie = login.headers.get('set-cookie').split(';')[0];
  const state = authorizeUrl.searchParams.get('state');

  const callback = await auth.GET(new Request(
    `https://console.example.test/api/auth/callback?code=fixture-code&state=${encodeURIComponent(state)}`,
    { headers: { cookie: transactionCookie } },
  ));
  expect(callback.status).toBe(302);
  expect(callback.headers.get('location')).toBe('https://console.example.test/apps');
  const sessionCookie = callback.headers.getSetCookie()
    .find((value) => value.startsWith('vntez_session='))
    .split(';')[0];

  const me = await auth.GET(new Request('https://console.example.test/api/auth/me', {
    headers: { cookie: sessionCookie },
  }));
  const meBody = await me.json();
  expect(meBody.authenticated).toBe(true);
  expect(meBody.user.id).toBe('fixture-user');
  expect(meBody.user.sub).toBe('fixture-user');
  expect(refreshCount).toBe(1);
  const refreshedCookie = me.headers.getSetCookie()
    .find((value) => value.startsWith('vntez_session='))
    .split(';')[0];

  const permission = await auth.requirePermission(
    new Request('https://console.example.test/api/apps', { headers: { cookie: refreshedCookie } }),
    'apps:write',
  );
  expect(permission.authorized).toBe(true);
  const denied = await auth.requirePermission(
    new Request('https://console.example.test/api/apps', { headers: { cookie: refreshedCookie } }),
    'billing:write',
  );
  expect(denied.authorized).toBe(false);
  if (!denied.authorized) expect(denied.status).toBe(403);

  const logout = await auth.POST(new Request('https://console.example.test/api/auth/logout', {
    method: 'POST',
    headers: { cookie: refreshedCookie, origin: 'https://console.example.test' },
  }));
  const logoutBody = await logout.json();
  expect(logoutBody.success).toBe(true);
  expect(logoutBody.logoutUrl).toContain('/oauth/logout');
  expect(logout.headers.get('set-cookie')).toContain('Max-Age=0');
});

test('SDK session guards reject missing session cookies', async () => {
  const result = await auth.requireRole(new Request('https://console.example.test/api/admin'), 'admin');
  expect(result.authorized).toBe(false);
  if (!result.authorized) expect(result.status).toBe(401);
});

test('same-origin mutation guard rejects cross-site writes', async () => {
  const { isSameOriginMutation } = await import('../packages/auth/src/csrf.ts');
  expect(isSameOriginMutation(new Request('https://app.example/api/write', {
    method: 'POST', headers: { origin: 'https://evil.example' },
  }))).toBe(false);
  expect(isSameOriginMutation(new Request('https://app.example/api/write', {
    method: 'POST', headers: { origin: 'https://app.example' },
  }))).toBe(true);
});
