import crypto from "crypto";
import type {
  AppItem,
  AppRole,
  AppDocPage,
  AppLegalDocument,
} from "@workspace/ui/lib/content-types";

export const STANDARD_APP_RESOURCES = [
  "users",
  "files",
  "database",
  "api",
  "settings",
  "analytics",
];

export const STANDARD_APP_ACTIONS = [
  "create",
  "read:self",
  "read:all",
  "update:self",
  "update:all",
  "delete:self",
  "delete:all",
];

export const DEFAULT_APP_ROLES: AppRole[] = [
  { id: "admin", name: "Admin", description: "Full access to all application resources", isSystem: true },
  { id: "developer", name: "Developer", description: "Access to API, database, and configuration", isSystem: true },
  { id: "member", name: "Member", description: "Work with assigned application data", isSystem: true },
  { id: "viewer", name: "Viewer", description: "Read-only access to personal data", isSystem: true },
];

export interface AppMetadata {
  clientId: string;
  redirectUris: string[];
  isInternal: boolean;
  color: string;
  platforms: string[];
  ctaLink: string;
  docsPages: AppDocPage[];
  legalDocuments: AppLegalDocument[];
  remoteConfig: Record<string, unknown>;
}

export function generateAppClientId(appId: string): string {
  // IAM uses apps.id as the OAuth client_id. Keep this alias for callers,
  // but never invent a second identifier that is absent from the DB row.
  return appId;
}

export function generateAppSecret(): string {
  return `vsec_${crypto.randomBytes(24).toString("hex")}`;
}

export function hashAppSecret(secret: string): string {
  return `sha256:v1:${crypto.createHash("sha256").update(secret).digest("hex")}`;
}

export function getAppSecretPrefix(secret: string): string {
  return secret.slice(0, 12);
}

function buildDefaultRolePerms(appId: string): Record<string, string[]> {
  const allPerms: string[] = [];
  STANDARD_APP_RESOURCES.forEach((r) => {
    STANDARD_APP_ACTIONS.forEach((a) => {
      allPerms.push(`${r}:${a}`);
    });
  });

  return {
    admin: [
      ...allPerms,
      "analytics:read",
      "analytics:write",
      ...(appId === "vntez" ? ["analytics:admin"] : []),
    ],
    developer: [
      "analytics:read",
      "analytics:write",
      "users:read:all",
      "database:read:all",
      "database:update:all",
      "api:create",
      "api:read:all",
      "settings:read:all",
    ],
    member: [
      "users:read:self",
      "users:update:self",
      "files:create",
      "files:read:self",
      "database:read:self",
      "database:update:self",
    ],
    viewer: [
      "analytics:read",
      "users:read:self",
      "files:read:self",
      "database:read:self",
    ],
  };
}

export const APP_DOMAIN_RESOURCES: Record<string, string[]> = {
  solotype: ["typing_tests", "leaderboards", "custom_texts", "user_stats", "analytics"],
  "vntez-iam": ["oauth_clients", "tokens", "identities", "audit_logs", "security_policies"],
  "workers-hub": ["workers", "kv_namespaces", "r2_buckets", "d1_databases", "telemetry"],
  "bonsai-reader": ["books", "annotations", "reading_sessions", "sync_state", "collections"],
  gitvn: ["repositories", "branches", "commits", "kanban_boards", "wiki_pages"],
};

export function getDefaultAppPermissions(appId: string) {
  const resources = [...new Set([...(APP_DOMAIN_RESOURCES[appId] || STANDARD_APP_RESOURCES), "analytics"])];
  return {
    roles: DEFAULT_APP_ROLES,
    resources,
    rolePermissions: buildDefaultRolePerms(appId),
  };
}

export function getDefaultMetadata(app: AppItem): AppMetadata {
  const clientId = app.id;
  const redirectUris = app.redirectUris || [
    `https://${app.id}.vntez.net/api/auth/callback`,
    "http://localhost:3000/api/auth/callback",
  ];
  const isInternal = app.isInternal !== undefined ? app.isInternal : true;
  const docsPages: AppDocPage[] = [
    {
      slug: "index",
      title: "Tổng quan & Kiến trúc",
      category: "Bắt đầu",
      order: 1,
      content: `# Tổng quan: ${app.name}\n\nỨng dụng **${app.name}** được thiết kế chạy trên Edge Cloud của VNTEZ.\n\n## 1. Thông số Kỹ thuật\n- Client ID: \`${clientId}\`\n- Giao thức Xác thực: OAuth 2.0 PKCE\n`,
      updatedAt: new Date().toISOString(),
    },
    {
      slug: "api-reference",
      title: "Tham chiếu API",
      category: "Lập trình",
      order: 2,
      content: `# Điểm cuối API: ${app.name}\n\n## 1. Endpoint Tình trạng Dịch vụ\n\`\`\`http\nGET /api/v1/${app.id}/health\n\`\`\`\n\n## 2. Truy xuất Dữ liệu\n\`\`\`http\nGET /api/v1/${app.id}/resources\nAuthorization: Bearer <access_token>\n\`\`\`\n`,
      updatedAt: new Date().toISOString(),
    },
  ];

  const legalDocuments: AppLegalDocument[] = [
    {
      slug: "privacy",
      title: "Chính sách Bảo mật Quyền riêng tư",
      version: "1.0",
      effectiveDate: "2026-11-01",
      content: `# Chính sách Bảo mật — ${app.name}\n\nTuân thủ Nghị định 13/2023/NĐ-CP.\n\n## 1. Dữ liệu thu thập\nChúng tôi chỉ thu thập các định danh phiên cần thiết theo cơ chế Zero-Knowledge.\n`,
      updatedAt: new Date().toISOString(),
    },
    {
      slug: "terms",
      title: "Điều khoản Sử dụng Dịch vụ",
      version: "1.0",
      effectiveDate: "2026-11-01",
      content: `# Điều khoản Sử dụng — ${app.name}\n\n## 1. Cam kết Dịch vụ\nNgười dùng đồng ý tuân thủ toàn bộ các chính sách bảo vệ tài nguyên trên hệ sinh thái.\n`,
      updatedAt: new Date().toISOString(),
    },
  ];

  const remoteConfig: Record<string, unknown> = {
    maintenance_mode: false,
    min_client_version: "1.0.0",
    enable_ai_agent: true,
    telemetry_rate: 1.0,
  };

  return {
    clientId: app.id,
    redirectUris,
    isInternal,
    color: app.color || "#E5484D",
    platforms: app.platforms || [],
    ctaLink: app.ctaLink || `/docs/${app.id}`,
    docsPages,
    legalDocuments,
    remoteConfig,
  };
}
