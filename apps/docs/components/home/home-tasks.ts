import { withLocale } from "@/lib/i18n";

export function getHomeTasks(locale: string, isVi: boolean) {
  return [
    {
      index: "01",
      title: isVi ? "Xác thực người dùng" : "Authenticate users",
      desc: isVi
        ? "Triển khai OAuth 2.0 PKCE (S256) và lấy phân quyền RBAC theo ứng dụng."
        : "Implement OAuth 2.0 PKCE (S256) and resolve app-scoped RBAC roles.",
      href: withLocale("/docs/cloud/vntez-iam/quickstart", locale),
    },
    {
      index: "02",
      title: isVi ? "Tải lên và quản lý tệp" : "Upload and manage files",
      desc: isVi
        ? "Gửi tệp đơn nhị phân/multipart hoặc tải phân mảnh 4 bước lên Cloudflare R2."
        : "Stream single binary uploads or 4-step chunked transfers to Cloudflare R2.",
      href: withLocale("/docs/cloud/edge-storage/single-upload", locale),
    },
    {
      index: "03",
      title: isVi ? "Tích hợp ứng dụng Web" : "Integrate an application",
      desc: isVi
        ? "Cấu hình redirect URI, kiểm tra state và bảo vệ phiên người dùng."
        : "Configure exact redirect URIs, validate state, and manage sessions.",
      href: withLocale("/docs/guides/web-authentication", locale),
    },
    {
      index: "04",
      title: isVi ? "Hiểu kiến trúc nền tảng" : "Understand platform architecture",
      desc: isVi
        ? "Ranh giới giữa dịch vụ công khai, quản trị nội bộ và các ứng dụng."
        : "Service boundaries across client apps, public APIs, and internal namespaces.",
      href: withLocale("/docs/guides/architecture", locale),
    },
    {
      index: "05",
      title: isVi ? "Khám phá API & Playground" : "Explore API endpoints",
      desc: isVi
        ? "Duyệt đặc tả OpenAPI 3.1/3.0, schema và thử gửi yêu cầu trực tiếp."
        : "Browse OpenAPI 3.1/3.0 schemas and test requests in the interactive playground.",
      href: withLocale("/api-reference", locale),
    },
    {
      index: "06",
      title: isVi ? "Giám sát vận hành Workers" : "Monitor application behavior",
      desc: isVi
        ? "Kiến trúc điều phối yêu cầu biên, xóa cache và telemetry."
        : "Edge request dispatch, cache invalidation, and operational telemetry.",
      href: withLocale("/docs/cloud/workers-hub", locale),
    },
  ];
}
