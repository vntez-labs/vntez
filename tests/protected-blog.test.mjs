import { afterAll, expect, mock, test } from 'bun:test';
mock.module("server-only", () => ({}));
let status = 401;
let writes = 0;
mock.module('@/lib/admin-guard', () => ({ verifyAdminSession: async () => ({ authorized: false, status, error: 'Denied' }) }));
mock.module('@/lib/storage-content', () => ({
  getStoredBlogPosts: async () => [], saveStoredBlogPosts: async () => { writes++; },
}));
mock.module('@/lib/blog-storage', () => ({
  addComment: async () => { writes++; }, deleteComment: async () => { writes++; }, getLiveBlogPosts: async () => [],
}));
const comments = await import('../apps/console/app/api/blog/comments/route.ts');
const likes = await import('../apps/console/app/api/blog/like/route.ts');
const views = await import('../apps/console/app/api/blog/view/route.ts');
const webComments = await import('../apps/web/app/api/blog/comments/route.ts');
afterAll(() => mock.restore());
test('all Console blog mutations and Web comment deletion reject missing/non-admin sessions before storage', async () => {
  for (status of [401, 403]) {
    for (const handler of [comments.POST, comments.DELETE, likes.POST, views.POST, webComments.DELETE]) {
      const response = await handler(new Request('https://app.example/api/blog/comments', { method: 'POST' }));
      expect(response.status).toBe(status);
    }
  }
  expect(writes).toBe(0);
});
