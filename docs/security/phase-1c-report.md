# Phase 1C implementation report

Repository-side F06/F07 fixes are implemented. Phase 1C is **not fully complete**:
issuer-side controls and a real end-to-end login remain unverified. No external
issuer code, production credentials, database schema, or RBAC design was changed.
Existing uncommitted Phase 1B work was preserved. No standalone Phase 1 audit
artifact was found; work used supplied finding IDs, Phase 1B notes, and targeted searches.

## 1. Modified files (Phase 1C only)

- `packages/auth/src/server.ts`: reject unsigned legacy identity; decrypt bounded
  browser session and verify identity with IAM on each read; clear local cookies.
- `packages/auth/src/session-crypto.ts`, `iam.ts`, `oauth.ts`, `csrf.ts`: authenticated
  encryption, trusted issuer verification, server OAuth flow, same-origin checks.
- `packages/auth/src/cookies.ts`, `packages/auth/package.json`: host-only cookie
  configuration and new module exports.
- `packages/auth/src/provider.tsx`, `store.ts`, `sdk.ts`: verified session hydration,
  legacy browser token cleanup, local logout, asynchronous public-client validation.
- Both apps' `app/api/auth/{login,logout,me}/route.ts`: server login/logout/profile.
- Both apps' `app/auth/callback/page.tsx` replaced by `route.ts`: server exchange.
- `apps/console/lib/iam-session.ts`: use bounded verified shared session.
- `apps/console/lib/client-requests.ts`: replace email-based superadmin fallback
  with existing Root `iam_user_roles` query.
- `apps/console/app/api/blog/{comments,like,view}/route.ts`: enforce existing Root admin check.
- `apps/web/lib/admin-guard.ts`, `apps/web/app/api/blog/comments/route.ts`: protect comment deletion with the same Root role check.
- `apps/console/proxy.ts`, `apps/web/proxy.ts`: deny unsafe-origin API mutations.
- `apps/console/app/login/login-button.tsx`, `components/user-dropdown.tsx`,
  `apps/web/components/landing/header-user-menu.tsx`: use server browser flow.
- `apps/web/app/layout.tsx`: do not serialize access token into client props.
- `tests/session-security.test.mjs`, `tests/admin-session.test.mjs`,
  `tests/protected-blog.test.mjs`: isolated fixtures.
- This report. Phase 1B files listed in its own report are not new Phase 1C edits.

## 2. Findings addressed

F06: unsigned user JSON and legacy access-token cookies cannot authenticate.
Identity comes only from a trusted server-configured IAM `/oauth/userinfo` response.
Web email/user-metadata role escalation is removed. Console's existing database
Root authorization guard remains unchanged and receives verified identity.

F07: server code exchange with S256 PKCE and random state; encrypted five-minute
transaction cookie; encrypted HttpOnly browser session; production Secure;
SameSite=Lax, Path=/, no Domain; no sliding lifetime or unverified refresh.
Cookie-authenticated mutations require an exact Origin match and reject cross-site
Fetch Metadata. Logout is POST-only and CSRF protected. Tokens are absent from
callback redirect URLs, app auth API responses and serialized layout props.

## 3. Flow before and after

Before: browser SDK generated state/verifier, exchanged code, stored tokens in
localStorage, and wrote JavaScript-readable access-token and unsigned user cookies
for 30 days. Shared server reads trusted user JSON; Web had email admin fallbacks.

After: `/api/auth/login` creates an encrypted transaction and redirects to IAM.
`/auth/callback` consumes state/verifier, exchanges the authorization code on the
server, validates response lifetime and IAM identity, then issues a sealed browser
session. Each protected request verifies the credential with IAM. Console admin
APIs still require the existing Root role lookup. Invalid/missing sessions fail
closed; transient verification failures do not create anonymous or stale sessions.

## 4. Session/token storage

AES-256-GCM cookie contains only access token and absolute expiry, with distinct
AAD contexts for session and transaction. No refresh token is stored or used.
Lifetime is at most issuer `expires_in`, JWT `exp` when applicable, and 24 hours.
JWT parsing can shorten lifetime only; it is not signature verification. Opaque
credentials rely on IAM's token validation and issuer-reported expiry. No new
persistence service. Credentials exceeding cookie capacity fail closed.
Browser profiles are UI state, never authorization evidence. Old localStorage
credentials are removed during hydration and logout in these two applications.

## 5. Verification

Service calls are mocked; tests never load deployment credentials or exercise
production issuer/database writes. Run each suite in a separate Bun invocation
because they deliberately mock different shared modules.

- `bun test tests/backend-hardening.test.mjs`: 17 passed, 0 failed.
- `bun test tests/session-security.test.mjs`: 10 passed, 0 failed. Includes valid
  fixture login, forged JSON/role/email cookies, tampered/expired/invalid sessions,
  state mismatch/missing/expired transaction, credential lifetime, production
  cookie defaults, cross-site rejection through both proxies, logout and missing key.
- `bun test tests/admin-session.test.mjs`: 1 passed, 0 failed. Missing identity 401,
  non-admin 403 despite profile role/email, Root admin success, database error 503.
- `bun test tests/protected-blog.test.mjs`: 1 passed, 0 failed; all five protected
  blog mutation handlers deny missing/non-admin access before storage.
- Monorepo file-length check: zero TypeScript files at or above 300 lines.
- `bun run typecheck`: 6/6 tasks passed (with cached environment/content-sync warnings).
- `bun run build`: failed because Turbopack cannot bind its worker port in this
  environment, including the escalation retry.
- Console and Web `bun run build --webpack`: both compiled, passed TypeScript,
  generated all pages, then exited 1 with Next.js SecurityFatalError reporting
  a known vulnerability in the installed framework and recommending an upgrade.
  These are not passing production builds; framework upgrade/CI verification remains.
  The sandboxed Webpack attempt also encountered an environment --showConfig error;
  escalation reached compilation successfully.

Real browser login, external integrations, issuer expiration/revocation, deployed
cookie headers and same-origin handling behind the hosting proxy require staging
verification; fixture tests do not establish those properties in production.

## 6. Compatibility and breaking changes

Existing browser sessions must sign in again. Old in-progress SDK callbacks must
restart at `/api/auth/login`. Console/Web browser code must not use SDK token
presence, localStorage or JavaScript cookies to authenticate. `/api/auth/me` returns
profile/authentication status only. Console blog mutation APIs and Web comment deletion now require Root admin.
GET logout is removed; use same-origin POST.
Mutation clients must send the exact application Origin; absent/null origins fail.
Cross-origin cookie API clients must migrate to a separately verified public-client
API integration rather than bypass CSRF checks. No such new API is introduced here.

`isVntezAuthenticated()` in the workspace SDK adapter now returns Promise<boolean>:
callers must await it. It asks IAM to validate the public-client credential.
The installed external `@vntez/sdk` package is unchanged: its own synchronous
`auth.isAuthenticated()` still checks token presence and must be treated as a UI
hint. SPA/mobile/native public-client OAuth and token-storage APIs remain available;
HttpOnly browser-session behavior is confined to Console/Web. External SDK release
work is required to improve that package's own checks and secure platform storage.
The browser convenience check depends on issuer CORS and returns false on failure.

## 7. Environment

Required on each Console/Web server: `SESSION_ENCRYPTION_KEY`, independent random
32 bytes encoded as 64 hex characters, provided through existing secret management.
Use a distinct key per application/environment; all replicas of one deployment
must agree. Missing/invalid key fails closed. Rotation invalidates browser sessions.
Do not print or commit the key.

`VNTEZ_IAM_URL` and `VNTEZ_CLIENT_ID` are preferred server settings. Existing
`NEXT_PUBLIC_VNTEZ_IAM_URL` and `NEXT_PUBLIC_VNTEZ_CLIENT_ID` remain fallbacks;
defaults are `https://vntez-iam.vercel.app` and `vntez`. Production issuer must be
HTTPS. Runtime must set NODE_ENV=production. No OAuth client secret is introduced;
this follows the installed SDK's public-client PKCE exchange contract.
`NEXT_PUBLIC_VNTEZ_REDIRECT_URI` remains SDK-only; server redirect is the app's
own `/auth/callback`. `COOKIE_DOMAIN` is used only to expire legacy domain cookies.
Existing Console `SUPABASE_SERVICE_ROLE_KEY` and Phase 1B variables remain required.

## 8. External issuer dependencies (F11)

Evidence: installed `@vntez/sdk` `dist/index.mjs` (`signIn`, `exchangeCodeForToken`,
`getUserInfo`, `signOut`), shared prior Console verifier and public configuration.
Runtime issuer is configurable, so the deployed value must be checked by operators.
Endpoints on that configured origin:

- GET `/oauth/authorize`: code grant, registered client/redirect URI, S256 challenge,
  state, `openid profile email`; server flow includes `app_id=null` for Root scope.
- POST `/oauth/token`: form grant_type, code, client_id, redirect_uri, code_verifier;
  requires access_token, Bearer token_type, positive finite expires_in.
- GET `/oauth/userinfo?app_id=null`: bearer credential and X-App-Id header; must
  reject invalid/expired/revoked credentials and return stable nonempty `sub`.
- SDK GET `/auth/logout?redirect_url=...`: external SSO logout. The new local logout
  does not call it or assert that upstream sessions/tokens are revoked.

Assumptions not provable here: issuer signature/key/algorithm validation; audience,
client and issuer binding; expiry/revocation enforcement; correct Root scope;
PKCE enforcement; authorization code entropy, TTL, redirect binding and single use;
client registration, CORS, user authentication, rate limiting, refresh/revocation
and upstream logout. No JWKS/introspection contract was established in this phase.
Do not infer these controls from a successful userinfo response alone.

## 9. Remaining risks

A stolen cookie is replayable until token expiry or issuer revocation. Local logout
clears browser credentials; it cannot invalidate an already copied sealed cookie
without issuer revocation or a session store. Adding immediate centralized session
revocation requires a separately reviewed persistence/revocation dependency.
Transaction cookie consumption prevents ordinary browser callback reuse; global
code replay protection still requires issuer single-use code enforcement.

IAM outage logs users out/fails access closed. No refresh means reauthentication
on credential expiry. Response expiry fields and userinfo validation require live
issuer evidence. XSS can perform same-origin actions even though it cannot read
HttpOnly tokens. Existing public Web blog likes/views/comment-posting routes remain public and were
not redesigned; their abuse/authorization model is separate follow-up scope.
Cookie size and deployment-origin handling require staging checks. No issuer-side
control or complete Phase 1C closure is claimed.

## 10. Manual deployment

1. Provision SESSION_ENCRYPTION_KEY for both app deployments without displaying it.
   Confirm server issuer URL/client ID and retain Phase 1B privileged configuration.
2. Verify the issuer contract above in staging, especially expires_in/token_type,
   S256 enforcement, code single use, exact redirect URI, token expiration and
   userinfo rejection. If unsupported, stop rollout and report issuer dependency;
   do not weaken validation or add silent refresh/fallback.
3. Keep exact HTTPS `/auth/callback` URLs registered for Web/Console. Verify hosting
   request origins match browser Origin, with production Secure cookies. Avoid
   shared Domain cookies; clear old COOKIE_DOMAIN cookies where applicable.
4. Run valid member/admin login, invalid/expired credentials, role/email tampering,
   state mismatch, protected API denial, cross-origin writes and logout in staging.
   Check access tokens never enter browser storage, rendered props, URLs or logs.
5. Deploy apps together with the shared auth package; require users to sign in
   again. Finish required CI build in an environment supporting the build workers.
   No database migration or external issuer modification is part of deployment.
