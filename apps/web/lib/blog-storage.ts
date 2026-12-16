import { readComments, addBlogComment, deleteBlogComment } from "@workspace/ui/lib/blog-comments";
import { getSupabaseAdminClient } from "./supabase";
import type { BlogPostItem, BlogComment } from "@workspace/ui/lib/content-types";

export async function getLiveBlogPosts(): Promise<BlogPostItem[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error("Blog lookup unavailable");
    if (Array.isArray(data)) {
      const comments = await readComments(supabase);
      return data.map((r) => ({
        slug: String(r.slug),
        title: String(r.title || ""),
        excerpt: String(r.excerpt || ""),
        content: String(r.content || ""),
        category: String(r.category || ""),
        color: typeof r.color === "string" ? r.color : "#E5484D",
        author: String(r.author || ""),
        date: String(r.date || ""),
        readTime: String(r.read_time || "5 phút đọc"),
        commentsCount: (comments[r.slug] || []).length,
        likesCount: typeof r.likes_count === "number" ? r.likes_count : 0,
        viewsCount: typeof r.views_count === "number" ? r.views_count : 0,
        illustrationKey: typeof r.illustration_key === "string" ? r.illustration_key : undefined,
        thumbnailUrl: typeof r.thumbnail_url === "string" ? r.thumbnail_url : undefined,
        status: (r.status as BlogPostItem["status"]) || "published",
        comments: comments[r.slug] || [],
        updatedAt: typeof r.updated_at === "string" ? r.updated_at : new Date().toISOString(),
      }));
    }
  } catch (err) {
    console.error("Error reading blog posts from Supabase:", err);
  }
  return [];
}

export async function saveLiveBlogPosts(posts: BlogPostItem[]): Promise<boolean> {
  try {
    const supabase = getSupabaseAdminClient();
    if (posts.length > 0) {
      const records = posts.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        category: p.category,
        color: p.color,
        author: p.author,
        date: p.date,
        read_time: p.readTime,
        comments_count: p.commentsCount || 0,
        likes_count: p.likesCount || 0,
        views_count: p.viewsCount || 0,
        illustration_key: p.illustrationKey,
        thumbnail_url: p.thumbnailUrl,
        status: p.status,
        updated_at: new Date().toISOString(),
      }));
      const { error } = await supabase.from("blog_posts").upsert(records);
      if (!error) return true;
    }
    return true;
  } catch (err) {
    console.error("Error saving blog posts in Supabase:", err);
    return false;
  }
}

export async function incrementView(slug: string): Promise<number> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data: current } = await supabase
      .from("blog_posts")
      .select("views_count")
      .eq("slug", slug)
      .maybeSingle();

    if (!current) return 0;

    const newViews = (current.views_count || 0) + 1;
    const { error } = await supabase
      .from("blog_posts")
      .update({ views_count: newViews, updated_at: new Date().toISOString() })
      .eq("slug", slug);

    if (error) throw new Error("View save failed");
    return newViews;
  } catch (err) {
    console.error("Error incrementing view in Supabase:", err);
    throw new Error("Blog interaction unavailable");
  }
}

export async function toggleLike(
  slug: string,
  action: "like" | "unlike" = "like"
): Promise<number> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data: current } = await supabase
      .from("blog_posts")
      .select("likes_count")
      .eq("slug", slug)
      .maybeSingle();

    if (!current) return 0;

    const currentLikes = current.likes_count || 0;
    const newLikes =
      action === "unlike" ? Math.max(0, currentLikes - 1) : currentLikes + 1;

    const { error } = await supabase
      .from("blog_posts")
      .update({ likes_count: newLikes, updated_at: new Date().toISOString() })
      .eq("slug", slug);

    if (error) throw new Error("Like save failed");
    return newLikes;
  } catch (err) {
    console.error("Error toggling like in Supabase:", err);
    throw new Error("Blog interaction unavailable");
  }
}

export async function incrementLike(slug: string): Promise<number> {
  return toggleLike(slug, "like");
}

export async function addComment(slug: string, author: string, content: string,
  parentId?: string | null, replyToAuthor?: string, avatar?: string, userId?: string | null) {
  return addBlogComment(getSupabaseAdminClient(), slug, author, content, parentId, replyToAuthor, avatar, userId);
}
export async function deleteComment(slug: string, id: string) {
  return deleteBlogComment(getSupabaseAdminClient(), slug, id);
}
