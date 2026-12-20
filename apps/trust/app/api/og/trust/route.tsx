import { createElement, type CSSProperties, type ReactNode } from "react";
import { ImageResponse } from "next/og";
import { getLocale } from "@workspace/langs";
import { getTrustMessages } from "@workspace/langs/trust";

function cleanText(value: string | null, fallback: string, limit: number) {
  return (value ?? fallback).replace(/[\u0000-\u001f\s]+/g, " ").trim().slice(0, limit);
}

function block(style: CSSProperties, children?: ReactNode) {
  return createElement("div", { style }, children);
}

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const lang = getLocale(search.get("lang") ?? "en", "en");
  const { metadata } = await getTrustMessages(lang);
  const title = cleanText(search.get("title"), metadata.title, 120);
  const description = cleanText(search.get("description"), metadata.description, 220);
  const titleSize = title.length > 64 ? 52 : title.length > 42 ? 62 : 72;

  const image = block(
    {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "68px 78px",
      background: "linear-gradient(135deg, #090B10 0%, #171A23 100%)",
      color: "#FFFFFF",
      fontFamily: "Arial, sans-serif",
      position: "relative",
      overflow: "hidden",
    },
    [
      block({ position: "absolute", right: -100, top: -170, width: 540, height: 540, borderRadius: 270, border: "2px solid rgba(240, 62, 71, 0.22)" }),
      block({ display: "flex", alignItems: "center", gap: 16, position: "relative" }, [
        block({ width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, background: "#D92538", fontSize: 28, fontWeight: 800 }, "V"),
        block({ fontSize: 26, fontWeight: 700, letterSpacing: "0.02em" }, "VNTEZ"),
        block({ marginLeft: "auto", color: "#B8BEC9", fontSize: 14, fontWeight: 700, letterSpacing: "0.12em" }, metadata.previewLabel),
      ]),
      block({ display: "flex", flexDirection: "column", gap: 20, position: "relative", maxWidth: 1010 }, [
        block({ color: "#FFFFFF", fontSize: titleSize, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.035em" }, title),
        block({ color: "#B5BBC6", fontSize: 24, lineHeight: 1.4, maxWidth: 950 }, description),
      ]),
      block({ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #353A45", paddingTop: 22, color: "#AAB1BD", fontSize: 17 }, [
        block({}, "vntez-trust.vercel.app"),
        block({ color: "#F46A74", fontWeight: 700 }, metadata.title),
      ]),
    ],
  );

  return new ImageResponse(image, {
    width: 1200,
    height: 630,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
  });
}
