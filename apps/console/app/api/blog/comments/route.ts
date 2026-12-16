import { verifyAdminSession } from "@/lib/admin-guard";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { addBlogComment, deleteBlogComment, readComments } from "@workspace/ui/lib/blog-comments";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const { slug, author, content, parentId, replyToAuthor, avatar } = await req.json();
    if (![slug, author, content].every(x => typeof x === "string" && x.trim())) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    const db = getSupabaseAdminClient();
    const result = await addBlogComment(db, slug, author, content, parentId, replyToAuthor, avatar, auth.user.sub);
    if (!result) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ success: true, comment: result.comment, commentsCount: result.count,
      comments: (await readComments(db, slug, true))[slug] || [] });
  } catch { return NextResponse.json({ error: "Comment save failed" }, { status: 503 }); }
}
export async function DELETE(req: Request) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const params = new URL(req.url).searchParams;
    const slug = params.get("slug"), id = params.get("commentId");
    if (!slug || !id) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    const db = getSupabaseAdminClient();
    const result = await deleteBlogComment(db, slug, id);
    return NextResponse.json({ success: true, commentsCount: result.count, comments: (await readComments(db, slug, true))[slug] || [] });
  } catch { return NextResponse.json({ error: "Comment deletion failed" }, { status: 503 }); }
}
