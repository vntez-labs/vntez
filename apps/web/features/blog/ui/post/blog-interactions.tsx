"use client";

import React, { useEffect, useState } from "react";
import { IconHeart, IconEye, IconShare2 as IconShare, IconCheck } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button";
import { api } from "@workspace/ui/lib/api-client";
import { useClipboard } from "@workspace/ui/hooks/use-clipboard";
import { useWebCopy } from "@/i18n/copy-client";

interface BlogInteractionsProps {
  slug: string;
  initialLikes: number;
  initialViews: number;
}

export function BlogInteractions({ slug, initialLikes, initialViews }: BlogInteractionsProps) {
  const { copy: t } = useWebCopy()
  const [likes, setLikes] = useState(initialLikes);
  const [views, setViews] = useState(initialViews);
  const [hasLiked, setHasLiked] = useState(false);
  const { copy, copied } = useClipboard();
  const [isLiking, setIsLiking] = useState(false);

  // Restore liked state from localStorage & record live view
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(`vntez_liked_${slug}`);
      if (stored) setHasLiked(true);
    }

    if (initialViews > 0) setViews((v) => Math.max(v, initialViews));
    if (initialLikes > 0) setLikes((l) => Math.max(l, initialLikes));

    api
      .post<{ success: boolean; viewsCount?: number }>("/api/blog/view", { slug }, { silent: true })
      .then((data) => {
        if (data.success && typeof data.viewsCount === "number") {
          setViews(data.viewsCount);
        }
      })
      .catch(() => {});
  }, [slug, initialViews, initialLikes]);

  const handleToggleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);

    const nextLiked = !hasLiked;
    const action = nextLiked ? "like" : "unlike";

    // Optimistic UI update
    setHasLiked(nextLiked);
    setLikes((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    if (typeof window !== "undefined") {
      if (nextLiked) {
        localStorage.setItem(`vntez_liked_${slug}`, "1");
      } else {
        localStorage.removeItem(`vntez_liked_${slug}`);
      }
    }

    try {
      const data = await api.post<{ success: boolean; likesCount?: number }>(
        "/api/blog/like",
        { slug, action },
        { silent: true }
      );
      if (data.success && typeof data.likesCount === "number") {
        setLikes(data.likesCount);
      }
    } catch {
      // Retain optimistic state on network failure
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      copy(window.location.href);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-5 my-8 border-y border-zinc-200/80 dark:border-white/[0.08]">
      {/* Views & Likes */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={handleToggleLike}
          disabled={isLiking}
          className={`h-9 gap-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
            hasLiked
              ? "bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/30 dark:border-rose-900/40 dark:text-rose-400"
              : "hover:text-rose-600"
          }`}
          title={hasLiked ? t("Click to remove your like") : t("Click to like this post")}
        >
          <IconHeart className={`size-4 ${hasLiked ? "fill-rose-500 text-rose-500 scale-110" : ""}`} />
          <span>{likes} {t("Like")}</span>
        </Button>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100/70 dark:bg-[#202023] text-xs font-mono text-zinc-600 dark:text-zinc-400">
          <IconEye className="size-3.5 text-cyan-600" />
          <span>{views} {t("Views")}</span>
        </span>
      </div>

      {/* Share action */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleShare}
        className="h-9 gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
      >
        {copied ? <IconCheck className="size-4 text-emerald-600" /> : <IconShare className="size-4" />}
        <span>{copied ? t("Link copied") : t("Share post")}</span>
      </Button>
    </div>
  );
}
