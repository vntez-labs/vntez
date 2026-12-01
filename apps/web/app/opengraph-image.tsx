import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "vntez — Hệ điều hành & Hạ tầng Công nghệ Doanh nghiệp"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          background: "#18181B",
          color: "#ffffff",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle grid pattern background simulation */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: "500px",
            height: "500px",
            background: "radial-gradient(circle, rgba(229, 72, 77, 0.25) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />

        {/* Top Header: Logo + Brand Tag */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <img src={logoSrc} alt="VNTEZ" width={56} height={56} style={{ objectFit: "contain" }} />
            <span style={{ fontSize: "36px", fontWeight: "bold", letterSpacing: "-0.04em" }}>
              vntez
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              borderRadius: "999px",
              background: "rgba(229, 72, 77, 0.15)",
              border: "1px solid rgba(229, 72, 77, 0.4)",
              color: "#E5484D",
              fontSize: "14px",
              fontWeight: "bold",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Hạ tầng Công nghệ Doanh nghiệp
          </div>
        </div>

        {/* Main Title & Subtitle */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "950px" }}>
          <h1
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
              margin: 0,
            }}
          >
            <span>Những gì doanh nghiệp bạn</span>
            <span style={{ color: "#E5484D" }}>thực sự cần.</span>
          </h1>
          <p
            style={{
              fontSize: "22px",
              color: "#A1A1AA",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Hợp nhất lưu trữ Edge S3 NVMe, định danh & phân quyền IAM (vntez-iam) và giải pháp bán lẻ Offline-First tại Việt Nam.
          </p>
        </div>

        {/* Bottom Feature Tags */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "28px",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            paddingTop: "28px",
            fontSize: "15px",
            color: "#cbd5e1",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981" }} />
            <span>Độ trễ &lt; 15ms</span>
          </div>
          <span>•</span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#06b6d4" }} />
            <span>Offline-First SQLite</span>
          </div>
          <span>•</span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E5484D" }} />
            <span>IAM & RBAC Security</span>
          </div>
          <span>•</span>
          <div style={{ marginLeft: "auto", color: "#64748b", fontFamily: "monospace" }}>
            vntez.net
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
