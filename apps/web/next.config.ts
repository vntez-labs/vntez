import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"
import { PUBLIC_CONFIG } from "@workspace/common/public-config"

const withNextIntl = createNextIntlPlugin("./i18n/request.ts")

const DOCS_BASE_URL = process.env.NODE_ENV === "development"
  ? "http://localhost:3004"
  : PUBLIC_CONFIG.urls.docs
const LEGAL_BASE_URL = process.env.NODE_ENV === "development"
  ? "http://localhost:3005"
  : PUBLIC_CONFIG.urls.trust

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  async redirects() {
    return [
      {
        source: "/docs",
        destination: `${DOCS_BASE_URL}`,
        permanent: false,
      },
      {
        source: "/domains/:appId/docs/:slug*",
        destination: `${DOCS_BASE_URL}/domains/:appId/docs/:slug*`,
        permanent: false,
      },
      {
        source: "/domains/:appId/legal/:slug*",
        destination: `${LEGAL_BASE_URL}/domains/:appId/legal/:slug*`,
        permanent: false,
      },
      {
        source: "/docs/:appId((?!openapi)[^/]+)",
        destination: `${DOCS_BASE_URL}/docs/:appId`,
        permanent: false,
      },
      {
        source: "/docs/:appId((?!openapi)[^/]+)/:slug*",
        destination: `${DOCS_BASE_URL}/docs/:appId/:slug*`,
        permanent: false,
      },
      {
        source: "/legal/:appId/:slug*",
        destination: `${LEGAL_BASE_URL}/:appId/:slug*`,
        permanent: false,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: "/blogs",
        destination: "/blog",
      },
      {
        source: "/blogs/:path*",
        destination: "/blog/:path*",
      },
    ]
  },
}

export default withNextIntl(nextConfig)
