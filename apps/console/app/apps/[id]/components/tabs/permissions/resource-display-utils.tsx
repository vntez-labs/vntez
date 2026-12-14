import React from "react";
import {
  KeyRound,
  Ticket,
  Users,
  FileText,
  ShieldCheck,
  User,
  Database,
  FolderArchive,
  Network,
  Sliders,
  Box,
} from "lucide-react";

export function formatResourceName(resource: string): string {
  const map: Record<string, string> = {
    oauth_clients: "OAuth Clients",
    tokens: "Access Tokens",
    identities: "User Identities",
    audit_logs: "Audit Logs",
    security_policies: "Security Policies",
    users: "Users Directory",
    database: "Database Tables",
    files: "File Storage",
    api: "API Gateway",
    settings: "App Settings",
  };

  if (map[resource]) return map[resource];

  return resource
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function getResourceIcon(resource: string): React.ReactNode {
  switch (resource.toLowerCase()) {
    case "oauth_clients":
      return <KeyRound className="h-4 w-4 text-indigo-500" />;
    case "tokens":
      return <Ticket className="h-4 w-4 text-cyan-500" />;
    case "identities":
      return <Users className="h-4 w-4 text-emerald-500" />;
    case "audit_logs":
      return <FileText className="h-4 w-4 text-amber-500" />;
    case "security_policies":
      return <ShieldCheck className="h-4 w-4 text-rose-500" />;
    case "users":
      return <User className="h-4 w-4 text-blue-500" />;
    case "database":
      return <Database className="h-4 w-4 text-purple-500" />;
    case "files":
      return <FolderArchive className="h-4 w-4 text-sky-500" />;
    case "api":
      return <Network className="h-4 w-4 text-orange-500" />;
    case "settings":
      return <Sliders className="h-4 w-4 text-zinc-500" />;
    default:
      return <Box className="h-4 w-4 text-primary" />;
  }
}

export interface ActionTheme {
  category: "CREATE" | "READ" | "UPDATE" | "DELETE";
  subLabel: string;
  badgeClass: string;
  activeClass: string;
}

export function getActionTheme(action: string): ActionTheme {
  switch (action) {
    case "create":
      return {
        category: "CREATE",
        subLabel: "Create",
        badgeClass: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20",
        activeClass: "bg-sky-600/90 hover:bg-sky-600 text-white border border-sky-600",
      };
    case "read:self":
      return {
        category: "READ",
        subLabel: "Self",
        badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
        activeClass: "bg-emerald-600/90 hover:bg-emerald-600 text-white border border-emerald-600",
      };
    case "read:all":
      return {
        category: "READ",
        subLabel: "All",
        badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
        activeClass: "bg-emerald-700/90 hover:bg-emerald-700 text-white border border-emerald-700",
      };
    case "update:self":
      return {
        category: "UPDATE",
        subLabel: "Self",
        badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
        activeClass: "bg-amber-600/90 hover:bg-amber-600 text-white border border-amber-600",
      };
    case "update:all":
      return {
        category: "UPDATE",
        subLabel: "All",
        badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
        activeClass: "bg-amber-700/90 hover:bg-amber-700 text-white border border-amber-700",
      };
    case "delete:self":
      return {
        category: "DELETE",
        subLabel: "Self",
        badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
        activeClass: "bg-rose-600/90 hover:bg-rose-600 text-white border border-rose-600",
      };
    case "delete:all":
      return {
        category: "DELETE",
        subLabel: "All",
        badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
        activeClass: "bg-rose-700/90 hover:bg-rose-700 text-white border border-rose-700",
      };
    default:
      return {
        category: "READ",
        subLabel: action,
        badgeClass: "bg-primary/10 text-primary border-primary/20",
        activeClass: "bg-primary/90 hover:bg-primary text-white border border-primary",
      };
  }
}
