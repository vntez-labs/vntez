"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { usePathname } from "next/navigation";
import { useWebCopy } from "@/i18n/copy-client";
import { formatWebCopy } from "@/i18n/copy";
import { IconMessageCircle, IconSend } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button";
import { api } from "@workspace/ui/lib/api-client";
import { toast } from "@workspace/ui/components/toaster";
import { useAuthStore } from "@workspace/auth/store";
import { fixVietnameseEncoding } from "@workspace/auth/encoding";
import { buildCommentTree } from "@workspace/ui/lib/content-types";
import type { BlogComment } from "@workspace/ui/lib/content-types";
import { CommentThreadItem } from "./comment-thread-item";

interface BlogCommentsSectionProps {
  slug: string;
  initialComments: BlogComment[];
}

export function BlogCommentsSection({ slug, initialComments }: BlogCommentsSectionProps) {
  const { copy } = useWebCopy()
  const { user, isAuthenticated } = useAuthStore();
  const [comments, setComments] = useState<BlogComment[]>(initialComments || []);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();

  const loggedInName = user?.name ? fixVietnameseEncoding(user.name) : "";

  // Refresh latest comments on client mount
  useEffect(() => {
    api
      .get<{ success: boolean; comments: BlogComment[] }>(
        `/api/blog/comments?slug=${encodeURIComponent(slug)}`,
        { silent: true }
      )
      .then((data) => {
        if (data.success && Array.isArray(data.comments)) {
          setComments(data.comments);
        }
      })
      .catch(() => {});
  }, [slug]);

  const commentTree = useMemo(() => {
    return buildCommentTree(comments);
  }, [comments]);

  const handleRootSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveAuthor = isAuthenticated && loggedInName ? loggedInName : author.trim();
    if (!effectiveAuthor || !content.trim()) {
      setError(copy("Please enter your name and a comment."));
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const data = await api.post<{ success: boolean; comment: BlogComment }>("/api/blog/comments", {
        slug,
        author: effectiveAuthor,
        content,
        avatar: user?.avatar,
      });

      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setContent("");
        toast.success(copy("Your comment was published."));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : copy("Failed to submit comment.");
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReply = async (
    parentId: string,
    replyAuthor: string,
    replyContent: string,
    replyToAuthor?: string,
    avatar?: string
  ): Promise<boolean> => {
    try {
      const data = await api.post<{ success: boolean; comment: BlogComment }>("/api/blog/comments", {
        slug,
        author: replyAuthor,
        content: replyContent,
        parentId,
        replyToAuthor,
        avatar,
      });

      if (data.comment) {
        setComments((prev) => [...prev, data.comment]);
        toast.success(copy("Your reply was published."));
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : copy("Failed to submit reply.");
      toast.error(msg);
      return false;
    }
  };

  return (
    <section className="space-y-6 pt-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <IconMessageCircle className="size-5 text-primary" />
          <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
            {formatWebCopy(copy, "Discussion & replies ({count})", { count: comments.length })}
          </h3>
        </div>
        <span className="text-xs text-zinc-400 font-mono">
          {formatWebCopy(copy, "{count} threads", { count: commentTree.length })}
        </span>
      </div>

      {/* Root Comment Form */}
      <form
        onSubmit={handleRootSubmit}
        className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-[#202023] border border-zinc-200/80 dark:border-white/[0.06] space-y-3 text-xs"
      >
        <span className="font-semibold text-zinc-800 dark:text-zinc-200 block text-xs">
          {copy("Leave a comment or ask a question")}
        </span>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs">
            {error}
          </div>
        )}

        {isAuthenticated && loggedInName ? (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-[#27272A] ring-1 ring-zinc-200/80 dark:ring-white/[0.08]">
            {user?.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar} alt={loggedInName} className="size-6 rounded-full object-cover" />
            ) : (
              <div className="size-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px] font-mono">
                {loggedInName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className="text-xs text-zinc-700 dark:text-zinc-300">
              {copy("Commenting as:")} <strong className="text-zinc-900 dark:text-white font-semibold">{loggedInName}</strong>
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder={copy("Your name *")}
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full rounded-xl bg-white dark:bg-[#27272A] px-3 py-2 text-xs text-zinc-900 dark:text-white ring-1 ring-zinc-200 dark:ring-white/[0.1] focus:ring-primary focus:outline-hidden"
              />
            </div>
            <p className="text-[11px] text-zinc-400">
              {copy("Or")} {" "}
              <Link
                href={`/api/auth/login?redirect=${encodeURIComponent(pathname || "/")}`}
                className="text-primary hover:underline font-medium"
              >
                {copy("sign in to your account")}
              </Link>{" "}
              {copy("to sync your profile and permissions automatically.")}
            </p>
          </div>
        )}

        <textarea
          rows={3}
          required
          placeholder={copy("Share your perspective, feedback or questions about this architecture...")}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError(null);
          }}
          className="w-full rounded-xl bg-white dark:bg-[#27272A] p-3 text-xs text-zinc-900 dark:text-white ring-1 ring-zinc-200 dark:ring-white/[0.1] focus:ring-primary focus:outline-hidden resize-none"
        />

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="gap-1.5 rounded-xl text-xs font-semibold shadow-xs cursor-pointer px-4"
          >
            <IconSend className="size-3.5" />
            <span>{isSubmitting ? copy("Sending...") : copy("Post comment")}</span>
          </Button>
        </div>
      </form>

      {/* Deep Nested Comment Threads List */}
      <div className="space-y-4 pt-2">
        {commentTree.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500 italic bg-zinc-50/50 dark:bg-white/[0.02] rounded-2xl border border-dashed border-zinc-200 dark:border-white/[0.06]">
            {copy("No comments yet. Be the first to join the discussion!")}
          </p>
        ) : (
          commentTree.map((thread) => (
            <CommentThreadItem
              key={thread.id}
              comment={thread}
              depth={0}
              onReply={handleReply}
            />
          ))
        )}
      </div>
    </section>
  );
}
