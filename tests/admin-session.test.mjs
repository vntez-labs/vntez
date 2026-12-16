import { afterAll, expect, mock, test } from 'bun:test';

let session = null;
let roles = [];
let databaseError = null;
mock.module('@/lib/iam-session', () => ({ getVerifiedIamSession: async () => session }));
mock.module('@/lib/supabase', () => ({ getSupabaseAdminClient: () => ({ from: () => {
  const query = { select: () => query, eq: () => query, is: () => query,
    limit: async () => ({ data: roles, error: databaseError }) };
  return query;
} }) }));

const { verifyAdminSession } = await import('../apps/console/lib/admin-guard.ts');
afterAll(() => mock.restore());

test('only a relational Root IAM admin role grants Console access', async () => {
  expect(await verifyAdminSession()).toMatchObject({ authorized: false, status: 401 });

  session = { user: { id: 'fixture', sub: 'fixture', email: 'admin@example.test', role: 'admin', roles: ['admin'], permissions: [] } };
  expect(await verifyAdminSession()).toMatchObject({ authorized: false, status: 403 });

  roles = [{ role_id: 'admin' }];
  expect(await verifyAdminSession()).toMatchObject({ authorized: true, user: { app_id: null, roles: ['admin'] } });
});

test('IAM database failures fail closed', async () => {
  databaseError = new Error('fixture database unavailable');
  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    expect(await verifyAdminSession()).toMatchObject({ authorized: false, status: 503 });
  } finally {
    console.error = originalConsoleError;
  }
  databaseError = null;
});
