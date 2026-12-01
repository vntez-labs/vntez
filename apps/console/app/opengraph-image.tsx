import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "VNTEZ Console — Trung tâm Điều hành BaaS & Quản trị Bảo mật"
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
        {/* Glow Effects */}
        <div
          style={{
            position: "absolute",
            top: "-50px",
            right: "-50px",
            width: "550px",
            height: "550px",
            background: "radial-gradient(circle, rgba(229, 72, 77, 0.22) 0%, transparent 65%)",
            filter: "blur(50px)",
          }}
        />

        {/* Top Header: Logo & Status Badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <img src={logoSrc} alt="VNTEZ" width={56} height={56} style={{ objectFit: "contain" }} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "12px", fontFamily: "monospace", letterSpacing: "0.15em", color: "#E5484D", textTransform: "uppercase" }}>
                Management Console
              </span>
              <span style={{ fontSize: "32px", fontWeight: "bold", letterSpacing: "-0.03em", display: "flex", gap: "8px" }}>
                VNTEZ <span style={{ color: "#E5484D" }}>CONSOLE</span>
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#10b981",
              fontSize: "13px",
              fontFamily: "monospace",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                background: "#10b981",
              }}
            />
            <span>v1.4 Production Ready</span>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <h1
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "56px",
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
              margin: 0,
            }}
          >
            <span>Bảng Điều Khiển Quản Trị</span>
            <span style={{ color: "#E5484D" }}>Hạ Tầng BaaS & Dịch Vụ Biên.</span>
          </h1>
          <p
            style={{
              fontSize: "20px",
              color: "#A1A1AA",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Quản trị cụm máy chủ Edge S3 NVMe, điều phối phiên định danh OAuth 2.0 PKCE và theo dõi trạng thái hệ thống theo thời gian thực.
          </p>
        </div>

        {/* Bottom Feature Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "28px", fontSize: "14px", color: "#cbd5e1" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              ⚡ OAuth 2.0 PKCE Gateway
            </span>
            <span>•</span>
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              📦 Cụm NVMe HAN-01 / SGN-02
            </span>
            <span>•</span>
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              🔄 Real-time Telemetry
            </span>
          </div>

          <div
            style={{
              fontSize: "13px",
              color: "#64748b",
              fontFamily: "monospace",
            }}
          >
            vntez-console.vercel.app
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
