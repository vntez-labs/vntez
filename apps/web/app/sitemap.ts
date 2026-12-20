import type { MetadataRoute } from "next";
import { fetchLiveBlogPosts } from "@workspace/ui/lib/content-service";
import { APP_FILTERS } from "../features/api-explorer/data/docs-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://vntez.net";
  const now = new Date();

  const locales = ["vi", "en", "zh", "ja"] as const;
  const localizedPaths = [
    { path: "", changeFrequency: "daily" as const, priority: 1.0 },
    { path: "/cloud", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/solutions", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/products", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/services", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/case-studies", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/changelog", changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/status", changeFrequency: "daily" as const, priority: 0.7 },
    { path: "/trust", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/about", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/blog", changeFrequency: "daily" as const, priority: 0.8 },
    { path: "/privacy", changeFrequency: "monthly" as const, priority: 0.4 },
    { path: "/terms", changeFrequency: "monthly" as const, priority: 0.4 },
  ];

  const staticRoutes: MetadataRoute.Sitemap = [
    ...locales.flatMap((loc) =>
      localizedPaths.map((p) => ({
        url: `${baseUrl}/${loc}${p.path}`,
        lastModified: now,
        changeFrequency: p.changeFrequency,
        priority: p.priority,
      }))
    ),
    {
      url: `${baseUrl}/docs`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  // Dynamic docs routes
  const docsRoutes: MetadataRoute.Sitemap = APP_FILTERS.map((app: { id: string }) => ({
    url: `${baseUrl}/docs/${app.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Dynamic live blog routes
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const livePosts = await fetchLiveBlogPosts();
    blogRoutes = livePosts
      .filter((post) => post.status !== "draft")
      .map((post) => {
        let postDate = now;
        try {
          if (post.updatedAt) postDate = new Date(post.updatedAt);
          else if (post.date) postDate = new Date(post.date);
        } catch {
          postDate = now;
        }

        return {
          url: `${baseUrl}/blog/${post.slug}`,
          lastModified: postDate,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        };
      });
  } catch (err) {
    console.warn("Failed to generate dynamic blog sitemap:", err);
  }

  return [...staticRoutes, ...docsRoutes, ...blogRoutes];
}
