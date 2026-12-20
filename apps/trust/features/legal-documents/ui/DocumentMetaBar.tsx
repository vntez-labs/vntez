"use client";

import { useState } from "react";
import { IconCheck as Check, IconCopy as Copy, IconHistory as History, IconPrinter as Printer } from "@workspace/ui/icons"
import type { Locale } from "@/lib/i18n";
import type { TrustMessages } from "@workspace/langs/trust";
import { getIntlLocale } from "@workspace/langs";
import { formatIsoDate } from "@workspace/common";

interface DocumentMetaBarProps {
  locale: Locale;
  copy: TrustMessages["documentMeta"];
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
  copy,
  version,
  status,
  effectiveDate,
  lastUpdated,
  applicableProducts,
  previousVersion,
  isFallbackTranslation,
}: DocumentMetaBarProps) {
  const dateLocale = getIntlLocale(locale);
  const displayEffectiveDate = formatIsoDate(effectiveDate, dateLocale);
  const [copied, setCopied] = useState(false);
  const statusLabels = copy.status;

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
          {copy.fallback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
          <span>
            <strong className="font-medium text-fd-foreground">
              {copy.version}
            </strong>{" "}
            {version}
          </span>
          <span>
            <strong className="font-medium text-fd-foreground">
          {copy.statusLabel}
            </strong>{" "}
            {statusLabels[status]}
          </span>
          <span>
            <strong className="font-medium text-fd-foreground">
              {copy.updated}
            </strong>{" "}
            {lastUpdated}
          </span>
          {effectiveDate && (
            <span>
              <strong className="font-medium text-fd-foreground">
                {copy.effective}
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
                {copy.previous} ({previousVersion.version})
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
                <span>{copy.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{copy.copy}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-fd-secondary-foreground hover:bg-fd-background hover:text-fd-foreground transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{copy.print}</span>
          </button>
        </div>
      </div>

      {applicableProducts.length > 0 && (
        <div className="text-[13px]">
          <strong className="font-medium text-fd-foreground">
            {copy.applies}
          </strong>{" "}
          {applicableProducts.join(", ")}
        </div>
      )}
    </div>
  );
}
