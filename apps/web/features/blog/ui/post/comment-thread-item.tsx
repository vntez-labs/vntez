"use client";

import React, { useState } from "react";
import { IconUser, IconCornerDownRight, IconHeart, IconSend, IconX } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button";
import { useAuthStore } from "@workspace/auth/store";
import { fixVietnameseEncoding } from "@workspace/auth/encoding";
import { getIntlLocale } from "@workspace/langs";
import { useWebCopy } from "@/i18n/copy-client";
import { formatWebCopy } from "@/i18n/copy";
import type { BlogComment } from "@workspace/ui/lib/content-types";

interface CommentThreadItemProps {
  comment: BlogComment;
  depth?: number;
  onReply: (
    parentId: string,
    author: string,
    content: string,
    replyToAuthor?: string,
    avatar?: string
  ) => Promise<boolean>;
}

export function CommentThreadItem({
  comment,
  depth = 0,
  onReply,
}: CommentThreadItemProps) {
  const { copy, locale } = useWebCopy()
  const { user, isAuthenticated } = useAuthStore();
  const [isReplying, setIsReplying] = useState(false);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [likes, setLikes] = useState(comment.likesCount || 0);
  const [hasLiked, setHasLiked] = useState(false);

  const loggedInName = user?.name ? fixVietnameseEncoding(user.name) : "";

  const handleToggleLike = () => {
    if (hasLiked) {
      setHasLiked(false);
      setLikes((prev) => Math.max(0, prev - 1));
    } else {
      setHasLiked(true);
      setLikes((prev) => prev + 1);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveAuthor = isAuthenticated && loggedInName ? loggedInName : replyAuthor.trim();
    if (!effectiveAuthor || !replyContent.trim()) return;

    setIsSubmitting(true);
    const success = await onReply(
      comment.id,
      effectiveAuthor,
      replyContent.trim(),
      comment.author,
      user?.avatar
    );
    setIsSubmitting(false);

    if (success) {
      setReplyContent("");
      setIsReplying(false);
    }
  };

  const formattedDate = new Date(comment.createdAt).toLocaleDateString(getIntlLocale(locale), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-3">
      {/* Comment Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#202023] border border-zinc-200/70 dark:border-white/[0.06] shadow-2xs space-y-2">
        {/* Header */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            {comment.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={comment.avatar}
                alt={comment.author}
                className="size-7 rounded-full object-cover ring-1 ring-primary/20"
              />
            ) : (
              <div className="size-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[11px] font-mono">
                <IconUser className="size-3.5" />
              </div>
            )}
            <div className="flex items-center gap-2">
              <strong className="font-semibold text-zinc-900 dark:text-white">
                {comment.author}
              </strong>
              {comment.replyToAuthor && (
                <span className="text-[11px] text-zinc-400 font-mono flex items-center gap-1">
                  <IconCornerDownRight className="size-3 text-primary opacity-70" />
                  <span className="text-primary font-medium">@{comment.replyToAuthor}</span>
                </span>
              )}
            </div>
          </div>

          <span className="text-[10px] font-mono text-zinc-400">
            {formattedDate}
          </span>
        </div>

        {/* Content */}
        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed pl-9">
          {comment.content}
        </p>

        {/* Action bar: Like & Reply */}
        <div className="flex items-center gap-3 pt-1 pl-9">
          <button
            type="button"
            onClick={handleToggleLike}
            className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
              hasLiked ? "text-rose-600 font-semibold" : "text-zinc-400 hover:text-rose-500"
            }`}
          >
            <IconHeart className={`size-3.5 ${hasLiked ? "fill-rose-500 text-rose-500" : ""}`} />
            <span>{likes > 0 ? likes : copy("Like")}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsReplying(!isReplying)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-primary transition-colors cursor-pointer"
          >
            <IconCornerDownRight className="size-3.5" />
            <span>{isReplying ? copy("Cancel reply") : copy("Reply")}</span>
          </button>
        </div>

        {/* Inline Reply Form */}
        {isReplying && (
          <form
            onSubmit={handleSendReply}
            className="mt-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-[#27272A]/60 border border-zinc-200/80 dark:border-white/[0.08] space-y-2.5 ml-9 animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                <span>{copy("Replying to")}</span>
                <span className="text-primary font-bold">@{comment.author}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsReplying(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <IconX className="size-3.5" />
              </button>
            </div>

            {isAuthenticated && loggedInName ? (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-[#202023]/80 text-[11px] text-zinc-700 dark:text-zinc-300">
                {user?.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatar} alt={loggedInName} className="size-5 rounded-full object-cover" />
                ) : (
                  <div className="size-5 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[9px]">
                    {loggedInName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span>
                  {copy("Replying as:")} <strong className="text-zinc-900 dark:text-white font-semibold">{loggedInName}</strong>
                </span>
              </div>
            ) : (
              <input
                type="text"
                required
                placeholder={copy("Your name *")}
                value={replyAuthor}
                onChange={(e) => setReplyAuthor(e.target.value)}
                className="w-full rounded-lg bg-white dark:bg-[#202023] px-3 py-1.5 text-xs text-zinc-900 dark:text-white ring-1 ring-zinc-200 dark:ring-white/[0.1] focus:ring-primary focus:outline-hidden"
              />
            )}

            <textarea
              rows={2}
              required
              placeholder={formatWebCopy(copy, "Write a reply to @{author}...", { author: comment.author })}
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="w-full rounded-lg bg-white dark:bg-[#202023] p-2.5 text-xs text-zinc-900 dark:text-white ring-1 ring-zinc-200 dark:ring-white/[0.1] focus:ring-primary focus:outline-hidden resize-none"
            />

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsReplying(false)}
                className="h-7 text-xs cursor-pointer px-2.5"
              >
                {copy("Cancel")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="h-7 text-xs gap-1.5 px-3 cursor-pointer shadow-2xs font-semibold"
              >
                <IconSend className="size-3" />
                <span>{isSubmitting ? copy("Sending...") : copy("Post reply")}</span>
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Nested Child Replies Tree */}
      {comment.replies && comment.replies.length > 0 && (
        <div
          className={`space-y-3 ${
            depth < 3
              ? "border-l-2 border-zinc-200/80 dark:border-white/[0.08] ml-4 sm:ml-6 pl-3 sm:pl-4"
              : "ml-2 sm:ml-3 pl-2 sm:pl-3"
          }`}
        >
          {comment.replies.map((reply) => (
            <CommentThreadItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              onReply={onReply}
            />
          ))}
        </div>
      )}
    </div>
  );
}
