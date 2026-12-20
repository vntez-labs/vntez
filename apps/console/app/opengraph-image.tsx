import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "VNTEZ Console — Infrastructure Control Plane"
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
                MANAGEMENT CONSOLE
              </span>
              <span style={{ fontSize: "32px", fontWeight: "bold", letterSpacing: "-0.03em", display: "flex", gap: "8px" }}>
                VNTEZ <span style={{ color: "#E5484D" }}>CONSOLE</span>
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "9px 16px",
              borderRadius: "999px",
              background: "rgba(229, 72, 77, 0.12)",
              border: "1px solid rgba(229, 72, 77, 0.35)",
              color: "#F98A8E",
              fontSize: "13px",
              fontFamily: "monospace",
              fontWeight: 600,
              letterSpacing: "0.04em",
            }}
          >
            SECURE OPERATIONS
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
            <span>Infrastructure,</span>
            <span style={{ color: "#E5484D" }}>under control.</span>
          </h1>
          <p
            style={{
              fontSize: "20px",
              color: "#A1A1AA",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Manage applications, identity, cloud storage, and platform operations from one secure workspace.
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
            <span>APPLICATIONS</span>
            <span>•</span>
            <span>IDENTITY</span>
            <span>•</span>
            <span>PLATFORM OPERATIONS</span>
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
