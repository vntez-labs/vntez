import { createElement, type CSSProperties, type ReactNode } from "react"
import { ImageResponse } from "next/og"
import { getLocale } from "@workspace/langs"
import { getWebMessages } from "@workspace/langs/web"

function cleanText(value: string | null, fallback: string, limit: number): string {
  return (value ?? fallback).replace(/[\u0000-\u001f\s]+/g, " ").trim().slice(0, limit)
}

function block(style: CSSProperties, children?: ReactNode) {
  return createElement("div", { style }, children)
}

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams
  const locale = getLocale(search.get("lang") ?? "vi")
  const { Metadata } = await getWebMessages(locale)
  const title = cleanText(search.get("title"), Metadata.title, 120)
  const description = cleanText(search.get("description"), Metadata.description, 220)
  const fontSize = title.length > 64 ? 54 : title.length > 40 ? 64 : 76

  const image = block(
    {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "68px 80px",
      background: "linear-gradient(135deg, #080B12 0%, #121827 100%)",
      color: "#FFFFFF",
      fontFamily: "Arial, sans-serif",
      position: "relative",
      overflow: "hidden",
    },
    [
      block(
        {
          position: "absolute",
          right: -95,
          top: -185,
          width: 560,
          height: 560,
          borderRadius: 280,
          border: "2px solid rgba(41, 151, 255, 0.22)",
        },
      ),
      block(
        { display: "flex", alignItems: "center", gap: 16, position: "relative" },
        [
          block(
            {
              width: 52,
              height: 52,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 16,
              background: "#0879EA",
              fontSize: 28,
              fontWeight: 800,
            },
            "V",
          ),
          block({ fontSize: 27, fontWeight: 700, letterSpacing: "0.03em" }, "VNTEZ"),
          block(
            {
              marginLeft: "auto",
              color: "#9BA8BD",
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.12em",
            },
            Metadata.previewLabel,
          ),
        ],
      ),
      block(
        {
          display: "flex",
          flexDirection: "column",
          gap: 20,
          position: "relative",
          maxWidth: 1010,
        },
        [
          block(
            {
              color: "#FFFFFF",
              fontSize,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.035em",
            },
            title,
          ),
          block({ color: "#AAB3C2", fontSize: 25, lineHeight: 1.4, maxWidth: 940 }, description),
        ],
      ),
      block(
        {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #2A3444",
          paddingTop: 22,
          color: "#AAB3C2",
          fontSize: 17,
        },
        [block({}, "vntez.net"), block({ color: "#55A7FF", fontWeight: 700 }, "BUILD · CONNECT · TRANSFORM")],
      ),
    ],
  )

  return new ImageResponse(image, {
    width: 1200,
    height: 630,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
  })
}
