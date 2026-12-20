import type { NextConfig } from "next";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

const PORTAL_URL = process.env.NODE_ENV === "development"
  ? "http://localhost:3000"
  : PUBLIC_CONFIG.urls.portal;

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/auth"],
  async redirects() {
    return [
      {
        source: "/blog/:slug*",
        destination: `${PORTAL_URL}/blog/:slug*`,
        permanent: false,
      },
      {
        source: "/blogs/:slug*",
        destination: `${PORTAL_URL}/blog/:slug*`,
        permanent: false,
      },
      {
        source: "/blog",
        destination: `${PORTAL_URL}/blog`,
        permanent: false,
      },
      {
        source: "/blogs",
        destination: `${PORTAL_URL}/blog`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
