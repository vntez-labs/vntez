import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/terms", destination: "/en/policies/terms", permanent: false },
      { source: "/terms-of-service", destination: "/en/policies/terms", permanent: false },
      { source: "/privacy", destination: "/en/policies/privacy", permanent: false },
      { source: "/privacy-policy", destination: "/en/policies/privacy", permanent: false },
      { source: "/sla", destination: "/en/sla", permanent: false },
      { source: "/data-sovereignty-sla", destination: "/en/sla", permanent: false },
      { source: "/legal/terms", destination: "/en/policies/terms", permanent: false },
      { source: "/legal/privacy", destination: "/en/policies/privacy", permanent: false },
      { source: "/legal/sla", destination: "/en/sla", permanent: false },
      { source: "/legal/:slug*", destination: "/en/docs/:slug*", permanent: false },
    ];
  },
};

export default withMDX(config);
