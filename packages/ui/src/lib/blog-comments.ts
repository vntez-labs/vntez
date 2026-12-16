import type { BlogComment } from "./content-types.js";

export function commentDTO(row: Record<string, any>): BlogComment {
  return { id: row.id, userId: row.user_id || null, status: row.status || "approved", parentId: row.parent_id, replyToAuthor: row.reply_to_author,
    author: row.author, avatar: row.avatar, content: row.content,
    likesCount: row.likes_count || 0, createdAt: row.created_at };
}
export async function readComments(db: any, slug?: string, includeUnapproved = false): Promise<Record<string, BlogComment[]>> {
  let query = db.from("blog_comments").select("id,post_slug,user_id,status,parent_id,reply_to_author,author,avatar,content,likes_count,created_at")
    .order("created_at", { ascending: false });
  if (slug) query = query.eq("post_slug", slug);
  if (!includeUnapproved) query = query.eq("status", "approved");
  const { data, error } = await query;
  if (error) throw new Error("Comment lookup unavailable");
  const grouped: Record<string, BlogComment[]> = {};
  for (const row of data || []) (grouped[row.post_slug] ||= []).push(commentDTO(row));
  return grouped;
}
export async function updateCommentCount(db: any, slug: string) {
  const { count, error } = await db.from("blog_comments").select("id", { count: "exact", head: true }).eq("post_slug", slug).eq("status", "approved");
  if (error) throw new Error("Comment count unavailable");
  const result = await db.from("blog_posts").update({ comments_count: count || 0 }).eq("slug", slug);
  if (result.error) throw new Error("Comment count save failed");
  return count || 0;
}
export async function addBlogComment(db: any, slug: string, author: string, content: string,
  parentId?: string | null, replyToAuthor?: string, avatar?: string, userId?: string | null) {
  const { data: post, error } = await db.from("blog_posts").select("slug").eq("slug", slug).maybeSingle();
  if (error) throw new Error("Post lookup unavailable");
  if (!post) return null;
  if (parentId) {
    const { data: parent, error } = await db.from("blog_comments").select("id").eq("id", parentId).eq("post_slug", slug).maybeSingle();
    if (error || !parent) throw new Error("Invalid parent comment");
  }
  const row = { id: crypto.randomUUID(), post_slug: slug, user_id: userId || null, status: "approved", parent_id: parentId || null,
    reply_to_author: replyToAuthor?.trim() || null, author: author.trim(), avatar: avatar?.trim() || null,
    content: content.trim(), likes_count: 0, created_at: new Date().toISOString() };
  const result = await db.from("blog_comments").insert(row);
  if (result.error) throw new Error("Comment save failed");
  return { comment: commentDTO(row), count: await updateCommentCount(db, slug) };
}
export async function deleteBlogComment(db: any, slug: string, id: string) {
  const comments = (await readComments(db, slug, true))[slug] || [];
  const ids = new Set([id]);
  let size;
  do {
    size = ids.size;
    for (const comment of comments) if (comment.parentId && ids.has(comment.parentId)) ids.add(comment.id);
  } while (ids.size !== size);
  const result = await db.from("blog_comments").delete().eq("post_slug", slug).in("id", [...ids]);
  if (result.error) throw new Error("Comment deletion failed");
  return { success: true, count: await updateCommentCount(db, slug) };
}
