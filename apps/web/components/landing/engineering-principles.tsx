const PRINCIPLES = [
  {
    code: "OPEN STANDARDS",
    title: "Chuẩn mở OAuth 2.0, OIDC & AWS S3",
    desc: "Áp dụng các giao thức phổ biến thay vì định dạng đóng, giúp doanh nghiệp dễ tích hợp và chủ động di chuyển dữ liệu.",
  },
  {
    code: "CLEAR BOUNDARIES",
    title: "Phân tách ranh giới dữ liệu & quyền hạn",
    desc: "Định danh, phân quyền RBAC và lưu trữ được tách bạch theo từng ứng dụng (audience), hạn chế rủi ro chéo giữa các dịch vụ.",
  },
  {
    code: "OFFLINE RESILIENCE",
    title: "Ưu tiên tính liên tục tại điểm vận hành",
    desc: "Các ứng dụng vận hành tại quầy như BMAN POS lưu trữ cục bộ trước khi đồng bộ, tránh phụ thuộc hoàn toàn vào kết nối mạng.",
  },
  {
    code: "DIRECT SUPPORT",
    title: "Minh bạch trạng thái & Hỗ trợ kỹ thuật",
    desc: "Phân biệt rõ sản phẩm đã sẵn sàng với hạng mục đang phát triển, kèm kênh trao đổi trực tiếp qua support@vntez.net.",
  },
]

export function EngineeringPrinciples() {
  return (
    <section
      id="principles"
      className="mx-auto max-w-6xl px-6 py-20 sm:py-28"
    >
      <div className="max-w-2xl mb-12 space-y-3">
        <p className="font-mono text-xs tracking-[0.1em] uppercase text-primary">
          Nguyên tắc kỹ thuật
        </p>
        <h2 className="font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          Minh bạch về năng lực và thiết kế hệ thống.
        </h2>
      </div>

      <div className="divide-y divide-border border-y border-border">
        {PRINCIPLES.map((item) => (
          <div
            key={item.code}
            className="py-7 grid grid-cols-1 md:grid-cols-[180px_280px_1fr] gap-2 md:gap-6 items-baseline"
          >
            <span className="font-mono text-xs text-muted-foreground">
              {item.code}
            </span>
            <h3 className="font-display text-base font-semibold text-foreground">
              {item.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
