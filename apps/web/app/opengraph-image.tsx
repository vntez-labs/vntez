import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "VNTEZ — Build. Connect. Transform."
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo.png"))
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#070A12",
          color: "#F5F5F7",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -80,
            right: -60,
            width: "560px",
            height: "560px",
            background:
              "radial-gradient(circle, rgba(41, 151, 255, 0.28) 0%, transparent 70%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <img
            src={logoSrc}
            alt="VNTEZ"
            width={56}
            height={56}
            style={{ objectFit: "contain" }}
          />
          <span
            style={{
              fontSize: "34px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
            }}
          >
            vntez
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              letterSpacing: "-0.035em",
              lineHeight: 1.04,
              color: "#FFFFFF",
            }}
          >
            Build. Connect. Transform.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#9CA3AF",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            Cloud infrastructure, enterprise solutions, digital products and
            engineering services.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#86868B",
          }}
        >
          <span>vntez.net</span>
          <span style={{ color: "#2997FF" }}>VNTEZ</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
