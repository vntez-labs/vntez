import type { AppItem } from "./content-types.js";

export const APP_PUBLIC_COLUMNS = [
  "id", "name", "description", "homepage_url", "app_type", "release_date",
  "avatar_url", "illustration_key", "status", "client_type",
].join(",");

export type PublicApp = Pick<AppItem,
  "id" | "name" | "description" | "url" | "category" | "releaseDate" |
  "platforms" | "color" | "ctaLink" | "avatarUrl" | "illustrationKey" |
  "status" | "updatedAt" | "clientId" | "clientType" | "redirectUris" | "isInternal"
>;

const text = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

/** Shared allowlist for database rows, legacy R2 objects, and public responses. */
export function toPublicApp(value: unknown, oauth?: Record<string, unknown>): PublicApp {
  const row = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const metadata = oauth ?? row;
  const ctaLink = text(row.ctaLink ?? row.cta_link);
  const illustration = text(row.illustrationKey ?? row.illustration_key);
  const illustrations = ["storage", "security", "offline", "supply-chain", "telemetry", "ecosystem", "iam", "sdk"];
  return {
    id: text(row.id) ?? "",
    name: text(row.name) ?? "",
    description: text(row.description) ?? "",
    url: text(row.homepage_url ?? row.url) ?? (ctaLink?.startsWith("http") ? ctaLink : null),
    category: text(row.category ?? row.app_type) ?? "",
    releaseDate: text(row.releaseDate ?? row.release_date),
    platforms: strings(row.platforms),
    color: text(row.color) ?? "#E5484D",
    ctaLink: ctaLink ?? `/docs/${text(row.id) ?? ""}`,
    avatarUrl: text(row.avatarUrl ?? row.avatar_url) ?? null,
    illustrationKey: illustrations.includes(illustration ?? "")
      ? illustration as AppItem["illustrationKey"] : "ecosystem",
    status: row.status === "pending" || row.status === "rejected" || row.status === "draft"
      ? row.status
      : row.status === "inactive" ? "draft" : "active",
    updatedAt: text(row.updatedAt ?? row.updated_at) ?? new Date().toISOString(),
    clientType: row.clientType === "public" || row.clientType === "confidential"
      ? row.clientType
      : row.client_type === "public" || row.client_type === "confidential"
        ? row.client_type
        : null,
    clientId: text(metadata.clientId),
    redirectUris: metadata.redirectUris === undefined ? undefined : strings(metadata.redirectUris),
    isInternal: typeof metadata.isInternal === "boolean" ? metadata.isInternal : undefined,
  };
}
