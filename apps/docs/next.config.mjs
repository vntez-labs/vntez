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
      { source: "/docs/vntez-iam", destination: "/docs/cloud/vntez-iam", permanent: false },
      { source: "/docs/vntez-iam/:slug*", destination: "/docs/cloud/vntez-iam/:slug*", permanent: false },
      { source: "/docs/workers-hub", destination: "/docs/cloud/workers-hub", permanent: false },
      { source: "/docs/workers-hub/:slug*", destination: "/docs/cloud/workers-hub/:slug*", permanent: false },
      { source: "/docs/solotype", destination: "/docs/products/solotype", permanent: false },
      { source: "/docs/solotype/:slug*", destination: "/docs/products/solotype/:slug*", permanent: false },
      { source: "/docs/bonsai-reader", destination: "/docs/products/bonsai-reader", permanent: false },
      { source: "/docs/bonsai-reader/:slug*", destination: "/docs/products/bonsai-reader/:slug*", permanent: false },
      { source: "/docs/gitvn", destination: "/docs/products/gitvn", permanent: false },
      { source: "/docs/gitvn/:slug*", destination: "/docs/products/gitvn/:slug*", permanent: false },
      { source: "/docs/root", destination: "/docs/guides", permanent: false },
      { source: "/docs/root/:slug*", destination: "/docs/guides/:slug*", permanent: false },
      { source: "/api", destination: "/api-reference", permanent: false },
      { source: "/api/vntez-iam", destination: "/api-reference/vntez-iam", permanent: false },
      { source: "/api/edge-storage", destination: "/api-reference/edge-storage", permanent: false },
    ];
  },
};

export default withMDX(config);
