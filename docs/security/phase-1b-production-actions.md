# Phase 1B deployment and cleanup

No production R2 objects were read, deleted, rewritten, or rotated during implementation.
The object names below are identified from code paths, not a live inventory.

## Configuration before deployment

- Configure `SUPABASE_SERVICE_ROLE_KEY` on the Console and Web servers that perform
  administrative operations. No anonymous fallback remains. Never use a
  `NEXT_PUBLIC_` name or expose the value through framework environment exports.
- Configure `APP_METADATA_ENCRYPTION_KEY` on the Console server: 32 cryptographically
  random bytes encoded as 64 hexadecimal characters. Store it in the existing
  deployment secret manager and back it up separately from R2. Do not print it.
- Application workspace saves require this key and functional R2 access. Missing
  configuration fails before database mutations. Existing plaintext metadata can
  still be read until migrated. Once an encrypted object exists, decryption errors
  fail closed; there is no fallback to stale plaintext credentials.
- New workspace metadata is AES-256-GCM encrypted at
  `private/apps-meta.enc.json` in the existing bucket. No new bucket or database
  schema is required. Verify that anonymous application reads are limited to intended
  public columns by existing database grants/RLS; API DTOs do not restrict direct
  database access. Deny public reads and signed-download requests for `private/`
  and legacy metadata keys in the external upload Worker/bucket configuration.
  The Worker implementation is outside this checkout; this restriction is a manual
  action. Encryption protects contents even if ciphertext is downloaded.
- Do not change the encryption key in place: decrypt and re-encrypt metadata in a
  controlled migration, then deploy the matching key. Losing the key loses access
  to encrypted credentials. It is independent of the Supabase service-role key.

## Existing objects requiring inspection and cleanup

1. `apps.json`: previous writes serialized entire workspaces, including client
   secrets, remote config, and internal metadata. Both new reads and writes use
   an explicit public DTO, but direct object downloads may still expose old data.
2. `apps_meta.json`: plaintext client secrets and workspace metadata were stored
   here. New code never writes this legacy key. Check object versions, copies,
   exports, and backups, including any CDN caches or issued signed URLs.
3. Any copied snapshots, application exports, and logs produced by the old flow
   should be inspected in an access-controlled environment. Record affected app
   IDs and credential types, never credential values.

After authorized review, securely back up the legacy objects, configure encryption,
and save/reconcile every existing workspace so the encrypted metadata includes all
required entries. Verify Console reads and required database writes. Publish a
sanitized `apps.json` using the public DTO, remove/redact plaintext legacy objects
and retained versions under the approved retention policy, invalidate caches, and
restrict old signed links as supported. Do not remove legacy metadata before the
private copy and backup have been verified. None of these production actions are
performed automatically by this change.

## Credential rotation plan

Treat credentials present in public snapshots as potentially disclosed. Inventory
consumers and issuer registrations; coordinate replacement credentials at the
actual issuer, update consumers through secret management, verify authentication,
and revoke old credentials. Rotating a Console metadata secret does not demonstrate
issuer-side rotation: the OAuth issuer is out of scope and unchanged. Never rotate
production credentials automatically or use the Console rotation UI as proof that
an issuer credential has been revoked.

## Persistence and deletion limitations

All required application writes now check returned errors, stop subsequent writes,
and return an error rather than reporting success. Storage/encryption are checked
before database mutation. Public snapshots publish after required workspace writes.
Earlier PostgreSQL/R2 writes can still commit before a later failure: there is no
cross-store transaction. Error messages identify the failed stage and instruct
retry/reconciliation. Upserts permit retry, but concurrent metadata/snapshot saves
still need coordination; no new locking infrastructure was introduced.

The existing application DELETE endpoint is deliberately unchanged: it removes the
app from a list and upserts the remaining apps, so the database row survives and
can reappear; it may also remove an avatar before persistence finishes. Required
follow-up: inspect live foreign keys first, define an explicit archival/deactivation
policy, then implement a coordinated delete or soft-delete with truthful responses,
OAuth-client handling, metadata cleanup, and asset cleanup after durable success.
Do not add an unreviewed database DELETE that could trigger existing ON DELETE
CASCADE constraints. This phase introduces no destructive cascade behavior.

Public remote config remains public; credential-shaped keys are filtered recursively.
Do not store secrets under innocuous config names or inside free-text content.
Generic administrator database exploration retains its broad existing access.
IAM/RBAC, unsigned Web sessions, OAuth issuance, and public RPC grants are unchanged.

## Verification

Run `bun test tests/backend-hardening.test.mjs`, `bun run typecheck`, and
`bun run build`. Tests mock all service traffic and R2. A successful local build
is not proof of deployment credentials, live RLS/grants, or external Worker policy.

## Changed files

- `apps/console/lib/supabase.ts`, `supabase-public.ts`: privileged/public client split.
- `apps/web/lib/supabase.ts`, `supabase-public.ts`, `supabase-legal.ts`: same split and public legal reader.
- `packages/ui/src/lib/public-app.ts`, `content-service.ts`: public DTO, projections, safe REST/R2 reads.
- `packages/ui/src/lib/public-config.ts`: public config credential-key filtering.
- `apps/console/lib/apps-public-storage.ts`, `storage-content.ts`: checked application writes and safe public snapshots.
- `apps/console/lib/apps-metadata-storage.ts`: encrypted private metadata and strict legacy read fallback.
- `apps/console/lib/apps-workspace-save.ts`, `apps-storage-service.ts`: checked workspace persistence and metadata integration.
- `apps/console/app/api/apps/route.ts`: allowlisted public responses.
- `apps/console/app/api/apps/[id]/remote-config/route.ts`: filtered public config response.
- `apps/console/app/api/dashboard/stats/route.ts`: explicit application projection.
- `apps/console/app/api/clients/route.ts`, `users/route.ts`: checked OAuth-code cleanup before deletion.
- `tests/backend-hardening.test.mjs`: isolated security regression tests.
- `docs/security/phase-1b-production-actions.md`: deployment, cleanup, rotation, and deletion follow-up.
