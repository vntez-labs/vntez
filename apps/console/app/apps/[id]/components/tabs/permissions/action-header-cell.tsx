"use client";

import React from "react";
import { getActionTheme } from "./resource-display-utils";

interface ActionHeaderCellProps {
  action: string;
  totalResources: number;
  activeCount: number;
  onToggleColumn: (action: string) => void;
}

export function ActionHeaderCell({
  action,
  totalResources,
  activeCount,
  onToggleColumn,
}: ActionHeaderCellProps) {
  const theme = getActionTheme(action);
  const isAllActive = totalResources > 0 && activeCount === totalResources;
  const isPartial = activeCount > 0 && activeCount < totalResources;

  return (
    <th className="py-2 px-1.5 text-center min-w-[76px] select-none">
      <button
        type="button"
        onClick={() => onToggleColumn(action)}
        className="group inline-flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-lg hover:bg-muted/60 transition-colors cursor-pointer w-full"
        title={`Click to ${isAllActive ? "unselect all" : "select all"} for [${action}]`}
        aria-label={`Toggle all ${action} permissions`}
      >
        <div className="flex items-center gap-1 text-[11px] font-mono text-foreground font-semibold">
          <span>{theme.subLabel}</span>
          <span
            className={`text-[9px] px-1 rounded-full font-semibold ${
              isAllActive
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold"
                : isPartial
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-muted text-muted-foreground/70"
            }`}
          >
            {activeCount}/{totalResources}
          </span>
        </div>
      </button>
    </th>
  );
}
