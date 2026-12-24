"use client";

import React, { useState, useEffect } from "react";
import { IconCopy as Copy, IconCheck as Check, IconDownload as Download, IconDatabase as Database } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button";
import { CustomSelect } from "@workspace/ui/components/custom-select";
import { toast } from "@workspace/ui/components/toaster";
import Editor from "@monaco-editor/react";
import { useTheme } from "next-themes";
import type { TableMeta } from "../model/types";
import {
  ALL_TABLES_SCOPE,
  buildSchemaSql,
  getSchemaExportFilename,
} from "../model/schema-export";

interface DatabaseSqlModalProps {
  isOpen: boolean;
  onClose: () => void;
  tables: TableMeta[];
  isLoading?: boolean;
}

export function DatabaseSqlModal({
  isOpen,
  onClose,
  tables,
  isLoading = false,
}: DatabaseSqlModalProps) {
  const [scope, setScope] = useState(ALL_TABLES_SCOPE);
  const [copied, setCopied] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentSql = buildSchemaSql(tables, scope);
  const hasSchema = !isLoading && currentSql.length > 0;
  const schemaOptions = [
    {
      value: ALL_TABLES_SCOPE,
      label: "Toàn bộ database",
      description: `${tables.length} bảng · ${tables.reduce((count, table) => count + table.columns.length, 0)} trường`,
      icon: <Database className="size-4 text-secondary-foreground" aria-hidden="true" />,
    },
    ...tables.map((table) => ({
      value: table.name,
      label: table.name,
      description: `${table.columns.length} trường`,
    })),
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentSql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      toast.error("Không thể sao chép schema vào clipboard");
    }
  };

  const handleDownload = () => {
    const blob = new Blob([currentSql], { type: "application/sql;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = getSchemaExportFilename(scope);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const monacoTheme = resolvedTheme === "dark" ? "vs-dark" : "light";

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-card border border-border shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-border bg-muted/40 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-primary shrink-0" />
            <div>
              <h3 className="font-display font-bold text-base text-foreground">
                Xuất cấu trúc database
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Kiểu dữ liệu, trường, khóa chính và giá trị mặc định · không gồm dữ liệu
              </p>
            </div>
          </div>
          <CustomSelect
            ariaLabel="Chọn phạm vi xuất schema"
            value={scope}
            onChange={(value) => {
              setScope(value);
              setCopied(false);
            }}
            options={schemaOptions}
            variant="outline"
            size="sm"
            searchable
            searchPlaceholder="Tìm bảng..."
            disabled={isLoading || tables.length === 0}
            className="w-full sm:w-64"
          />
        </div>

        {/* Code Content with Monaco Editor Syntax Highlighting */}
        <div className="flex-1 overflow-hidden p-5">
          <div className="h-[440px] w-full overflow-hidden rounded-2xl border border-border shadow-inner">
            <Editor
              height="100%"
              language="sql"
              theme={monacoTheme}
              value={isLoading
                ? "-- Đang tải cấu trúc database..."
                : currentSql || "-- Không tìm thấy schema. Hãy tải lại danh sách bảng."}
              options={{
                readOnly: true,
                fontSize: 16,
                fontFamily: "var(--font-mono, 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",
                lineNumbers: "on",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                wordWrap: "on",
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
              }}
            />
          </div>
        </div>

        {/* Actions Footer */}
        <div className="p-4 sm:px-6 border-t border-border bg-muted/30 flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!hasSchema}
              className="rounded-xl text-xs font-semibold gap-1.5 cursor-pointer shadow-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span aria-live="polite">{copied ? "Đã sao chép!" : "Sao chép SQL"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!hasSchema}
              className="rounded-xl text-xs font-semibold gap-1.5 cursor-pointer shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Tải file .sql</span>
            </Button>
            <Button type="button" size="sm" onClick={onClose} className="rounded-xl text-xs font-semibold">
              Đóng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
