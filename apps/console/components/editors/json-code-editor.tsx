"use client"

import React, { useRef } from "react"
import Editor, { type OnMount } from "@monaco-editor/react"
import { useTheme } from "next-themes"

interface JsonCodeEditorProps {
  value: string
  onChange: (val: string) => void
  readOnly?: boolean
  minHeight?: string
  className?: string
  borderless?: boolean
}

export function JsonCodeEditor({
  value,
  onChange,
  readOnly = false,
  minHeight = "480px",
  className = "",
  borderless = true,
}: JsonCodeEditorProps) {
  const { resolvedTheme } = useTheme()
  const editorRef = useRef<unknown>(null)

  const handleEditorDidMount: OnMount = (editor) => {
    editorRef.current = editor
  }

  return (
    <div
      className={`flex h-full w-full flex-col bg-background ${
        borderless ? "" : "overflow-hidden rounded-lg border border-border"
      } ${className}`}
    >
      <div className="relative w-full flex-1" style={{ minHeight }}>
        <Editor
          height="100%"
          language="json"
          theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
          value={value}
          onChange={(val) => onChange(val || "")}
          onMount={handleEditorDidMount}
          options={{
            readOnly,
            fontSize: 16,
            lineHeight: 22,
            letterSpacing: 0,
            fontFamily:
              "var(--font-mono, 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)",
            minimap: { enabled: false },
            lineNumbers: "on",
            lineNumbersMinChars: 3,
            lineDecorationsWidth: 10,
            glyphMargin: false,
            folding: true,
            renderLineHighlight: "gutter",
            scrollBeyondLastLine: false,
            overviewRulerBorder: false,
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            wordWrap: "on",
            tabSize: 2,
            automaticLayout: true,
            padding: { top: 14, bottom: 18 },
            scrollbar: {
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
              useShadows: false,
            },
          }}
        />
      </div>
    </div>
  )
}
