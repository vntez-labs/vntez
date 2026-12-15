import { withLocale } from "@/lib/i18n";

export function getTrustHomeContent(locale: string, isVi: boolean) {
  const platformPolicies = [
    {
      title: isVi ? "Điều khoản Sử dụng" : "Terms of Service",
      desc: isVi
        ? "Điều khoản chung điều chỉnh việc truy cập nền tảng và dịch vụ VNTEZ."
        : "Baseline terms governing access to VNTEZ platforms, cloud services, and applications.",
      href: withLocale("/policies/terms", locale),
    },
    {
      title: isVi ? "Chính sách Bảo mật" : "Privacy Policy",
      desc: isVi
        ? "Cách thu thập, xử lý, lưu trữ và bảo vệ dữ liệu cá nhân."
        : "How personal data is collected, processed, stored, and protected across the ecosystem.",
      href: withLocale("/policies/privacy", locale),
    },
    {
      title: isVi ? "Chính sách Sử dụng Hợp lệ" : "Acceptable Use Policy",
      desc: isVi
        ? "Các hành vi bị cấm và quy chuẩn sử dụng tài nguyên an toàn."
        : "Prohibited activities and responsible usage standards for VNTEZ services.",
      href: withLocale("/docs/platform/acceptable-use", locale),
    },
    {
      title: isVi ? "Chính sách Cookie" : "Cookie Policy",
      desc: isVi
        ? "Cookie phiên thiết yếu và bộ nhớ trình duyệt cho xác thực và giao diện."
        : "Essential session storage used for authentication and interface preferences.",
      href: withLocale("/docs/platform/cookies", locale),
    },
    {
      title: isVi ? "Chính sách Tài khoản & Định danh" : "Account & Identity Policy",
      desc: isVi
        ? "Định danh tập trung qua VNTEZ IAM và vòng đời tài khoản."
        : "Centralized VNTEZ IAM authentication, app isolation, and account lifecycle.",
      href: withLocale("/docs/platform/account-identity", locale),
    },
  ];

  const securityLinks = [
    {
      title: isVi ? "Thực hành Bảo mật" : "Security Practices",
      desc: isVi
        ? "Các biện pháp bảo mật tầng truyền tải và xác thực."
        : "Transport, authentication, and isolation controls.",
      href: withLocale("/security", locale),
    },
    {
      title: isVi ? "Lưu trữ & Xóa dữ liệu" : "Data Retention & Deletion",
      desc: isVi
        ? "Thời gian lưu trữ tài khoản, tệp tin và quy trình xóa."
        : "Account, object storage, and deletion timelines.",
      href: withLocale("/docs/security/data-retention", locale),
    },
    {
      title: isVi ? "Bên xử lý phụ (Subprocessors)" : "Third-Party Subprocessors",
      desc: isVi
        ? "Các nhà cung cấp hạ tầng đang vận hành dịch vụ."
        : "Infrastructure providers supporting VNTEZ services.",
      href: withLocale("/docs/security/subprocessors", locale),
    },
    {
      title: isVi ? "Báo cáo lỗ hổng bảo mật" : "Vulnerability Reporting",
      desc: isVi
        ? "Kênh tiếp nhận và phối hợp xử lý lỗ hổng an toàn."
        : "Responsible disclosure process and contact.",
      href: withLocale("/docs/security/vulnerability-reporting", locale),
    },
    {
      title: isVi ? "Yêu cầu về Dữ liệu Cá nhân" : "Data Subject Requests",
      desc: isVi
        ? "Quy trình yêu cầu truy cập, chỉnh sửa hoặc xóa dữ liệu."
        : "How to request data access, correction, or removal.",
      href: withLocale("/docs/security/data-subject-requests", locale),
    },
  ];

  const commitmentLinks = [
    {
      title: isVi ? "Cam kết dịch vụ & Khả dụng" : "Service Commitments & Availability",
      desc: isVi
        ? "Nguyên tắc vận hành thực tế và thông báo sự cố."
        : "Current best-effort availability and support channels.",
      href: withLocale("/sla", locale),
    },
    {
      title: isVi ? "Giới hạn dịch vụ hiện tại" : "Service Limitations",
      desc: isVi
        ? "Phạm vi giao thức OAuth, lưu trú dữ liệu và hạn mức."
        : "Protocol scope, global edge routing, and quota boundaries.",
      href: withLocale("/docs/commitments/limitations", locale),
    },
    {
      title: isVi ? "Bảo trì & Hỗ trợ kỹ thuật" : "Maintenance & Support Policy",
      desc: isVi
        ? "Kênh hỗ trợ kỹ thuật và thông báo bảo trì hệ thống."
        : "Support channels and planned maintenance notices.",
      href: withLocale("/docs/commitments/maintenance-support", locale),
    },
  ];

  return { platformPolicies, securityLinks, commitmentLinks };
}
