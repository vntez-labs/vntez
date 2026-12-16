"use client"

import React from "react"
import type { EditorViewMode } from "./blog-editor-header"
import { MarkdownToolbar } from "../../components/markdown-toolbar"
import { MarkdownPreview } from "../../components/markdown-preview"
import { MarkdownCodeEditor } from "@/components/markdown-code-editor"

interface BlogWorkspacePanesProps {
  viewMode: EditorViewMode
  isFullscreen: boolean
  content: string
  onChangeContent: (val: string) => void
  editorRef: React.MutableRefObject<unknown>
  onInsert: (prefix: string, suffix?: string) => void
  meta: {
    title: string
    category: string
    author: string
    readTime: string
    thumbnailUrl: string
  }
}

export function BlogWorkspacePanes({
  viewMode,
  isFullscreen,
  content,
  onChangeContent,
  editorRef,
  onInsert,
  meta,
}: BlogWorkspacePanesProps) {
  const containerHeightClass = isFullscreen
    ? "h-[calc(100vh-120px)]"
    : "min-h-[560px] h-[calc(100vh-250px)]"

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2">
        <span className="font-mono text-xs text-muted-foreground">
          {content.split("\n").length} lines · {content.length} chars
        </span>
        <MarkdownToolbar onInsert={onInsert} />
      </div>

      <div className={`flex w-full ${containerHeightClass} overflow-hidden`}>
        {(viewMode === "editor" || viewMode === "split") && (
          <div
            className={`flex h-full flex-col overflow-hidden ${
              viewMode === "split"
                ? "w-full border-b border-border lg:w-1/2 lg:border-r lg:border-b-0"
                : "w-full"
            }`}
          >
            <MarkdownCodeEditor
              value={content}
              onChange={onChangeContent}
              borderless
              minHeight="100%"
              className="h-full"
              editorRef={editorRef}
            />
          </div>
        )}

        {(viewMode === "preview" || viewMode === "split") && (
          <div
            className={`h-full overflow-y-auto px-5 py-4 lg:px-8 ${
              viewMode === "split" ? "w-full lg:w-1/2" : "w-full"
            }`}
          >
            <MarkdownPreview
              title={meta.title}
              category={meta.category}
              author={meta.author}
              readTime={meta.readTime}
              thumbnailUrl={meta.thumbnailUrl}
              content={content}
            />
          </div>
        )}
      </div>
    </div>
  )
}
