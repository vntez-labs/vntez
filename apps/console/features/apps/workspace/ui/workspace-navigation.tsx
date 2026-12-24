"use client";

import Link from "next/link";
import type { WorkspaceTab } from "../model/types";
import { APP_NAV_GROUPS } from "../model/app-navigation";

export function WorkspaceNavigation({ appId, activeTab }: { appId: string; activeTab: WorkspaceTab }) {
  return (
    <nav aria-label="Application sections" className="console-panel mb-5 rounded-xl border border-border/80 p-2 shadow-sm">
      <div className="flex min-w-0 gap-1 overflow-x-auto">
        {APP_NAV_GROUPS.flatMap((group) => group.items).map((item) => {
          const href = item.id === "general"
            ? `/apps/${encodeURIComponent(appId)}`
            : `/apps/${encodeURIComponent(appId)}/${item.id}`;
          const Icon = activeTab === item.id ? item.activeIcon : item.icon;
          const active = activeTab === item.id;
          return (
            <Link
              key={item.id}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
