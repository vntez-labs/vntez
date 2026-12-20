import { verifyAdminSession } from "@/lib/admin-guard";
import { NextResponse } from "next/server";
import { addComment, deleteComment, getLiveBlogPosts } from "@/features/blog/server/blog-storage";
import { getVerifiedIamSession } from "@/lib/iam-session";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const posts = await getLiveBlogPosts();
    const target = posts.find((p) => p.slug === slug);
    if (!target) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    return NextResponse.json({
      success: true,
      comments: target.comments || [],
      commentsCount: target.commentsCount || 0,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error fetching comments";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid comment" }, { status: 400 });
    const input = body as Record<string, unknown>;
    const slug = typeof input.slug === "string" ? input.slug.trim() : "";
    const author = typeof input.author === "string" ? input.author.trim() : "";
    const content = typeof input.content === "string" ? input.content.trim() : "";
    const parentId = typeof input.parentId === "string" ? input.parentId : null;
    const replyToAuthor = typeof input.replyToAuthor === "string" ? input.replyToAuthor : undefined;
    const avatar = typeof input.avatar === "string" ? input.avatar : undefined;
    if (!slug || !content || content.length > 5000 || (input.parentId != null && typeof input.parentId !== "string")) {
      return NextResponse.json({ error: "Invalid comment" }, { status: 400 });
    }

    const user = (await getVerifiedIamSession())?.user ?? null;
    if (!user && !author) return NextResponse.json({ error: "Author is required" }, { status: 400 });
    const res = await addComment(
      slug,
      user?.name || author || "VNTEZ User",
      content,
      parentId,
      replyToAuthor,
      user?.avatar || avatar,
      user?.sub || null,
    );
    if (!res) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    return NextResponse.json({ success: true, ...res });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error adding comment";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const commentId = searchParams.get("commentId");

    if (!slug || !commentId) {
      return NextResponse.json({ error: "Missing slug or commentId" }, { status: 400 });
    }

    const res = await deleteComment(slug, commentId);
    return NextResponse.json(res);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error deleting comment";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
