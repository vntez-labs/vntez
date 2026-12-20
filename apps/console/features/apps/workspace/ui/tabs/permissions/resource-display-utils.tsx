import React from "react";
import { IconKey as KeyRound, IconTicket as Ticket, IconUsers as Users, IconFileText as FileText, IconShieldCheck as ShieldCheck, IconUser as User, IconDatabase as Database, IconFolderOpen as FolderArchive, IconNetwork as Network, IconAdjustments as Sliders, IconBox as Box } from "@workspace/ui/icons"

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
  const className = "size-4 text-secondary-foreground";
  switch (resource.toLowerCase()) {
    case "oauth_clients":
      return <KeyRound className={className} />;
    case "tokens":
      return <Ticket className={className} />;
    case "identities":
      return <Users className={className} />;
    case "audit_logs":
      return <FileText className={className} />;
    case "security_policies":
      return <ShieldCheck className={className} />;
    case "users":
      return <User className={className} />;
    case "database":
      return <Database className={className} />;
    case "files":
      return <FolderArchive className={className} />;
    case "api":
      return <Network className={className} />;
    case "settings":
      return <Sliders className={className} />;
    default:
      return <Box className={className} />;
  }
}

export interface ActionTheme {
  category: "CREATE" | "READ" | "UPDATE" | "DELETE";
  subLabel: string;
}

export function getActionTheme(action: string): ActionTheme {
  switch (action) {
    case "create":
      return { category: "CREATE", subLabel: "Create" };
    case "read:self":
      return { category: "READ", subLabel: "Self" };
    case "read:all":
      return { category: "READ", subLabel: "All" };
    case "update:self":
      return { category: "UPDATE", subLabel: "Self" };
    case "update:all":
      return { category: "UPDATE", subLabel: "All" };
    case "delete:self":
      return { category: "DELETE", subLabel: "Self" };
    case "delete:all":
      return { category: "DELETE", subLabel: "All" };
    default:
      return { category: "READ", subLabel: action };
  }
}
