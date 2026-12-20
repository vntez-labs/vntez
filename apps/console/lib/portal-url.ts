import { PUBLIC_CONFIG } from "@workspace/common/public-config";

/**
 * Resolve the Portal URL, using its local dev server when Console runs locally.
 */
export function getPortalBaseUrl(): string {
  if (typeof window !== "undefined") {
    const { hostname } = window.location;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return "http://localhost:3000";
    }
  }

  return PUBLIC_CONFIG.urls.portal;
}

export function getPublicBlogPostUrl(slug: string): string {
  const base = getPortalBaseUrl();
  return `${base}/blog/${encodeURIComponent(slug)}`;
}

export function getDocsBaseUrl(): string {
  if (typeof window !== "undefined") {
    const { hostname } = window.location;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return "http://localhost:3004";
    }
  }

  return PUBLIC_CONFIG.urls.docs;
}
