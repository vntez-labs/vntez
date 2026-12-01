import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "vntez — Hệ điều hành & Hạ tầng Công nghệ Doanh nghiệp",
    short_name: "vntez",
    description:
      "Hệ sinh thái công nghệ đa tầng: Hạ tầng lưu trữ Edge S3, Định danh & Phân quyền IAM (vntez-iam) và Bán lẻ Offline-First tại Việt Nam.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFAFA",
    theme_color: "#E5484D",
    icons: [
      {
        src: "/favicon.svg?v=2",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  }
}
