"use client";

import { useState } from "react";
import { Check, Copy, History, Printer } from "lucide-react";

interface DocumentMetaBarProps {
  locale: "en" | "vi";
  version: string;
  status: "draft" | "published" | "superseded" | "archived";
  effectiveDate?: string;
  lastUpdated: string;
  applicableProducts: string[];
  previousVersion?: {
    version: string;
    href: string;
  };
  isFallbackTranslation?: boolean;
}

export function DocumentMetaBar({
  locale,
  version,
  status,
  effectiveDate,
  lastUpdated,
  applicableProducts,
  previousVersion,
  isFallbackTranslation,
}: DocumentMetaBarProps) {
  const displayEffectiveDate = effectiveDate && /^\d{4}-\d{2}-\d{2}$/.test(effectiveDate)
    ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone: "UTC" })
      .format(new Date(effectiveDate + "T00:00:00Z"))
    : effectiveDate;
  const [copied, setCopied] = useState(false);
  const isVi = locale === "vi";

  const statusLabels: Record<DocumentMetaBarProps["status"], string> = {
    draft: isVi ? "Bản nháp (Chờ rà soát pháp lý)" : "Draft (Pending Legal Review)",
    published: isVi ? "Đang hiệu lực" : "Published",
    superseded: isVi ? "Đã thay thế" : "Superseded",
    archived: isVi ? "Lưu trữ lịch sử" : "Archived",
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mb-8 rounded-xl bg-fd-secondary px-5 py-4 text-[13px] text-fd-secondary-foreground space-y-2.5">
      {isFallbackTranslation && (
        <div className="rounded-lg bg-fd-background px-3.5 py-2 text-[13px] text-fd-foreground">
          {isVi
            ? "Bản dịch tiếng Việt cho tài liệu này chưa có sẵn. Đang hiển thị bản gốc tiếng Anh."
            : "Showing English source document."}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
          <span>
            <strong className="font-medium text-fd-foreground">
              {isVi ? "Phiên bản:" : "Version:"}
            </strong>{" "}
            {version}
          </span>
          <span>
            <strong className="font-medium text-fd-foreground">
              {isVi ? "Trạng thái:" : "Status:"}
            </strong>{" "}
            {statusLabels[status]}
          </span>
          <span>
            <strong className="font-medium text-fd-foreground">
              {isVi ? "Cập nhật:" : "Last updated:"}
            </strong>{" "}
            {lastUpdated}
          </span>
          {effectiveDate && (
            <span>
              <strong className="font-medium text-fd-foreground">
                {isVi ? "Hiệu lực:" : "Effective:"}
              </strong>{" "}
              {displayEffectiveDate}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          {previousVersion && (
            <a
              href={previousVersion.href}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-fd-secondary-foreground hover:bg-fd-background hover:text-fd-foreground transition-colors"
            >
              <History className="h-3.5 w-3.5" />
              <span>
                {isVi ? "Bản trước" : "Previous"} ({previousVersion.version})
              </span>
            </a>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-fd-secondary-foreground hover:bg-fd-background hover:text-fd-foreground transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{isVi ? "Đã sao chép" : "Copied"}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{isVi ? "Chép liên kết" : "Copy link"}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-fd-secondary-foreground hover:bg-fd-background hover:text-fd-foreground transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{isVi ? "In" : "Print"}</span>
          </button>
        </div>
      </div>

      {applicableProducts.length > 0 && (
        <div className="text-[13px]">
          <strong className="font-medium text-fd-foreground">
            {isVi ? "Áp dụng cho:" : "Applies to:"}
          </strong>{" "}
          {applicableProducts.join(", ")}
        </div>
      )}
    </div>
  );
}
