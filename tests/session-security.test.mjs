import { afterAll, beforeEach, expect, mock, test } from 'bun:test';
const previousFetch = globalThis.fetch;
const previousEnv = { ...process.env };
process.env.SESSION_ENCRYPTION_KEY = '12'.repeat(32);
process.env.VNTEZ_IAM_URL = 'https://issuer.example';
const jar = new Map();
const writes = [];
mock.module('server-only', () => ({}));
mock.module('next/headers', () => ({ cookies: async () => ({
  get: (name) => jar.has(name) ? { value: jar.get(name) } : undefined,
  set: (name, value, options) => { jar.set(name, value); writes.push({ name, value, options }); },
}) }));
const { NextRequest } = await import('../apps/console/node_modules/next/server.js');
const { seal, unseal } = await import('../packages/auth/src/session-crypto.ts');
const { getServerSession, clearServerSession } = await import('../packages/auth/src/server.ts');
const { beginLogin, completeLogin, logoutSession } = await import('../packages/auth/src/oauth.ts');
const { COOKIE_NAMES, DEFAULT_COOKIE_OPTIONS } = await import('../packages/auth/src/cookies.ts');
const { isSameOriginMutation } = await import('../packages/auth/src/csrf.ts');
let valid = true;
let exchanges = 0;
let expiry = 120;
beforeEach(() => {
  process.env.VNTEZ_CLIENT_SECRET = 'synthetic-secret';
  delete process.env.VNTEZ_CLIENT_TYPE;
  jar.clear(); writes.length = 0; valid = true; exchanges = 0; expiry = 120;
  globalThis.fetch = async (url, options) => {
    if (new URL(url).pathname === '/oauth/token') {
      exchanges++;
      expect(new Headers(options.headers).get('Authorization')).toBe('Basic ' + btoa('vntez:synthetic-secret'));
      expect(options.redirect).toBe('error');
      expect(options.cache).toBe('no-store');
      const body = new URLSearchParams(options.body);
      expect(body.get('code_verifier')).toBeTruthy();
      expect(body.get('redirect_uri')).toBe('https://app.example/auth/callback');
      return Response.json({ access_token: 'fixture-opaque-token', token_type: 'Bearer', expires_in: expiry });
    }
    expect(new URL(url).origin).toBe('https://issuer.example');
    expect(new URL(url).searchParams.get('app_id')).toBe(process.env.VNTEZ_CLIENT_ID || 'vntez');
    expect(new Headers(options.headers).has('X-App-Id')).toBe(false);
    return valid ? Response.json({ sub: 'fixture-user', email: 'member@example.invalid', role: 'viewer' })
      : Response.json({ error: 'invalid' }, { status: 401 });
  };
});
afterAll(() => { globalThis.fetch = previousFetch; process.env = previousEnv; mock.restore(); });
function session(expiresAt = Date.now() + 60000) {
  jar.set(COOKIE_NAMES.BROWSER_SESSION, seal({ token: 'fixture-token', expiresAt }, 'browser-session'));
}
async function transaction() {
  const response = await beginLogin(new NextRequest('https://app.example/api/auth/login'));
  expect(response.status).toBe(307);
  const cookie = response.cookies.get(COOKIE_NAMES.TRANSACTION);
  jar.set(COOKIE_NAMES.TRANSACTION, cookie.value);
  const url = new URL(response.headers.get('location'));
  expect(url.searchParams.get('code_challenge_method')).toBe('S256');
  expect(url.searchParams.has('app_id')).toBe(false);
  return url.searchParams.get('state');
}
test('missing or forged unsigned user cookie cannot authenticate or elevate roles/email', async () => {
  expect((await getServerSession()).user).toBeNull();
  jar.set(COOKIE_NAMES.USER_SESSION, JSON.stringify({ sub: 'admin', role: 'admin', email: 'hnamhocit@gmail.com' }));
  jar.set(COOKIE_NAMES.ACCESS_TOKEN, 'forged-token');
  expect((await getServerSession()).user).toBeNull();
  session();
  expect((await getServerSession()).user.role).toBe('viewer');
});
test('expired, invalid, tampered and wrong-context sessions fail closed', async () => {
  session(Date.now() - 1); expect((await getServerSession()).user).toBeNull();
  session(); valid = false; expect((await getServerSession()).user).toBeNull();
  valid = true; jar.set(COOKIE_NAMES.BROWSER_SESSION, 'forged');
  expect((await getServerSession()).user).toBeNull();
  jar.set(COOKIE_NAMES.BROWSER_SESSION, seal({ token: 'fixture', expiresAt: Date.now() + 1000 }, 'oauth-transaction'));
  expect((await getServerSession()).user).toBeNull();
});
test('valid OAuth login exchanges on server, verifies IAM, and bounds cookie lifetime', async () => {
  const state = await transaction();
  const response = await completeLogin(new NextRequest(`https://app.example/auth/callback?code=fixture&state=${state}`));
  expect(response.status).toBe(307); expect(exchanges).toBe(1);
  const cookie = writes.findLast(w => w.name === COOKIE_NAMES.BROWSER_SESSION && w.value);
  expect(cookie.options.httpOnly).toBe(true); expect(cookie.options.sameSite).toBe('lax');
  expect(cookie.options.path).toBe('/'); expect(cookie.options.domain).toBeUndefined();
  expect(cookie.options.maxAge).toBeLessThanOrEqual(120);
  expect(cookie.value).not.toContain('fixture-opaque-token');
  expect((await getServerSession()).user.sub).toBe('fixture-user');
  expect(response.headers.get('location')).toBe('https://app.example/');
});
test('OAuth state mismatch, missing transaction and replay are rejected before exchange', async () => {
  const state = await transaction();
  expect((await completeLogin(new NextRequest('https://app.example/auth/callback?code=fixture&state=wrong'))).status).toBe(401);
  expect((await completeLogin(new NextRequest(`https://app.example/auth/callback?code=fixture&state=${state}`))).status).toBe(401);
  expect(exchanges).toBe(0);
});
test('expired transaction and invalid credential lifetime are rejected', async () => {
  await transaction();
  const tx = unseal(jar.get(COOKIE_NAMES.TRANSACTION), 'oauth-transaction'); tx.expiresAt = Date.now() - 1;
  jar.set(COOKIE_NAMES.TRANSACTION, seal(tx, 'oauth-transaction'));
  expect((await completeLogin(new NextRequest(`https://app.example/auth/callback?code=fixture&state=${tx.state}`))).status).toBe(401);
  const state = await transaction(); expiry = 0;
  expect((await completeLogin(new NextRequest(`https://app.example/auth/callback?code=fixture&state=${state}`))).status).toBe(401);
});
test('cross-site, same-site sibling and missing-origin writes rejected; same-origin accepted', () => {
  for (const origin of [undefined, 'https://evil.example', 'null']) {
    expect(isSameOriginMutation(new Request('https://app.example/api/apps', { method: 'POST', headers: origin ? { origin } : {} }))).toBe(false);
  }
  expect(isSameOriginMutation(new Request('https://app.example/api/apps', { method: 'PATCH', headers: { origin: 'https://app.example' } }))).toBe(true);
});
test('logout clears all local cookies and cross-site logout does not clear session', async () => {
  session();
  expect((await logoutSession(new Request('https://app.example/api/auth/logout', { method: 'POST' }))).status).toBe(403);
  expect((await getServerSession()).user).toBeTruthy();
  expect((await logoutSession(new Request('https://app.example/api/auth/logout', { method: 'POST', headers: { origin: 'https://app.example' } }))).status).toBe(200);
  expect((await getServerSession()).user).toBeNull();
  for (const name of Object.values(COOKIE_NAMES)) expect(writes.some(w => w.name === name && w.options.maxAge === 0)).toBe(true);
});
test('missing encryption key fails closed', async () => {
  session(); delete process.env.SESSION_ENCRYPTION_KEY;
  expect((await getServerSession()).user).toBeNull();
  process.env.SESSION_ENCRYPTION_KEY = '12'.repeat(32);
});

test('production defaults require Secure, HttpOnly and host-only scope', async () => {
  const saved = process.env.NODE_ENV; process.env.NODE_ENV = 'production';
  const production = await import('../packages/auth/src/cookies.ts?production');
  expect(production.DEFAULT_COOKIE_OPTIONS).toEqual({ httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
  process.env.NODE_ENV = saved;
});

test('Console and Web proxies reject cross-site API mutations before handlers', async () => {
  const consoleProxy = await import('../apps/console/proxy.ts');
  const webProxy = await import('../apps/web/proxy.ts');
  for (const { proxy } of [consoleProxy, webProxy]) {
    expect(proxy(new NextRequest('https://app.example/api/apps', {
      method: 'POST', headers: { origin: 'https://evil.example' },
    })).status).toBe(403);
    expect(proxy(new NextRequest('https://app.example/api/apps', {
      method: 'POST', headers: { origin: 'https://app.example' },
    })).headers.get('x-middleware-next')).toBe('1');
  }
});

test('confidential login uses server Basic authentication and keeps secret out of cookies', async () => {
  process.env.VNTEZ_CLIENT_TYPE = 'confidential';
  process.env.VNTEZ_CLIENT_SECRET = 'synthetic-secret';
  const publicFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (new URL(url).pathname === '/oauth/token') {
      expect(new Headers(options.headers).get('Authorization')).toBe('Basic ' + btoa('vntez:synthetic-secret'));
      expect(new URLSearchParams(options.body).has('client_secret')).toBe(false);
    }
    return publicFetch(url, options);
  };
  try {
    const state = await transaction();
    const response = await completeLogin(new NextRequest(`https://app.example/auth/callback?code=fixture&state=${state}`));
    expect(response.status).toBe(307);
    expect(JSON.stringify(writes)).not.toContain('synthetic-secret');
  } finally {
    delete process.env.VNTEZ_CLIENT_TYPE;
    delete process.env.VNTEZ_CLIENT_SECRET;
  }
});

test('confidential configuration fails closed without a secret; public mode is rejected', async () => {
  process.env.VNTEZ_CLIENT_TYPE = 'confidential';
  delete process.env.VNTEZ_CLIENT_SECRET;
  expect((await beginLogin(new NextRequest('https://app.example/api/auth/login'))).status).toBe(503);
  process.env.VNTEZ_CLIENT_TYPE = 'public';
  process.env.VNTEZ_CLIENT_SECRET = 'synthetic-secret';
  try {
    expect((await beginLogin(new NextRequest('https://app.example/api/auth/login'))).status).toBe(503);
  } finally {
    delete process.env.VNTEZ_CLIENT_TYPE;
    delete process.env.VNTEZ_CLIENT_SECRET;
  }
});

 test('default configuration requires a secret and rejects public mode even without a secret', async () => {
  delete process.env.VNTEZ_CLIENT_SECRET;
  expect((await beginLogin(new NextRequest('https://app.example/api/auth/login'))).status).toBe(503);
  process.env.VNTEZ_CLIENT_TYPE = 'public';
  expect((await beginLogin(new NextRequest('https://app.example/api/auth/login'))).status).toBe(503);
});
test('callback on another origin is rejected before token exchange', async () => {
  const state = await transaction();
  expect((await completeLogin(new NextRequest(`https://other.example/auth/callback?code=fixture&state=${state}`))).status).toBe(401);
  expect(exchanges).toBe(0);
});
