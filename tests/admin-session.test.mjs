import { afterAll, expect, mock, test } from 'bun:test';
let session = null;
let roles = [];
let error = null;
mock.module('@/lib/iam-session', () => ({ getVerifiedIamSession: async () => session }));
mock.module('@/lib/supabase', () => ({ getSupabaseAdminClient: () => ({ from: () => {
  const query = { select: () => query, eq: () => query, is: () => query,
    limit: async () => ({ data: roles, error }) };
  return query;
} }) }));
const { verifyAdminSession } = await import('../apps/console/lib/admin-guard.ts');
afterAll(() => mock.restore());
test('missing identity rejected; IAM profile role/email cannot bypass database Root role', async () => {
  expect((await verifyAdminSession()).status).toBe(401);
  session = { user: { sub: 'fixture', email: 'hnamhocit@gmail.com', role: 'admin' } };
  expect((await verifyAdminSession()).status).toBe(403);
  roles = [{ role_id: 'admin' }]; expect((await verifyAdminSession()).authorized).toBe(true);
  error = new Error('fixture database unavailable'); expect((await verifyAdminSession()).status).toBe(503);
});
