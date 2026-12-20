import { createElement, type CSSProperties, type ReactNode } from "react";
import { ImageResponse } from "next/og";

function cleanText(value: string | null, fallback: string, limit: number) {
  return (value ?? fallback).replace(/[\u0000-\u001f\s]+/g, " ").trim().slice(0, limit);
}

function box(style: CSSProperties, children?: ReactNode) {
  return createElement("div", { style }, children);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "vi" ? "vi" : "en";
  const title = cleanText(searchParams.get("title"), "VNTEZ Docs", 120);
  const description = cleanText(
    searchParams.get("description"),
    lang === "vi"
      ? "Tài liệu kỹ thuật, API và SDK của VNTEZ."
      : "Developer documentation, APIs, and SDKs from VNTEZ.",
    200,
  );
  const headingSize = title.length > 72 ? 48 : title.length > 44 ? 58 : 70;

  const brandStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 16,
  };
  const labelStyle: CSSProperties = {
    color: "#F46A74",
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: "0.14em",
  };
  const titleStyle: CSSProperties = {
    color: "#FFFFFF",
    fontSize: headingSize,
    fontWeight: 700,
    lineHeight: 1.12,
    letterSpacing: "-0.035em",
    maxWidth: 1010,
  };

  const image = box(
    {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "62px 76px",
      color: "#FFFFFF",
      background: "linear-gradient(135deg, #090B10 0%, #151923 100%)",
      fontFamily: "Arial, sans-serif",
      position: "relative",
      overflow: "hidden",
    },
    [
      box(
        {
          position: "absolute",
          right: -70,
          top: -150,
          width: 500,
          height: 500,
          borderRadius: 250,
          border: "2px solid rgba(240, 62, 71, 0.24)",
        },
        null,
      ),
      box(brandStyle, [
        box(
          {
            width: 48,
            height: 48,
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#D92538",
            color: "#FFFFFF",
            fontSize: 27,
            fontWeight: 800,
          },
          "V",
        ),
        box({ fontSize: 24, fontWeight: 700, letterSpacing: "0.08em" }, "VNTEZ DOCS"),
        box(
          {
            marginLeft: "auto",
            padding: "10px 15px",
            borderRadius: 999,
            border: "1px solid #363C49",
            color: "#C6CBD4",
            fontSize: 14,
            letterSpacing: "0.06em",
          },
          lang === "vi" ? "TÀI LIỆU KỸ THUẬT" : "DEVELOPER DOCUMENTATION",
        ),
      ]),
      box(
        {
          display: "flex",
          flexDirection: "column",
          gap: 20,
          position: "relative",
          marginTop: 40,
          marginBottom: 38,
        },
        [box({ ...labelStyle }, lang === "vi" ? "TÀI LIỆU VNTEZ" : "VNTEZ DOCUMENTATION"), box(titleStyle, title), box({ color: "#AAB1BD", fontSize: 25, lineHeight: 1.35, maxWidth: 980 }, description)],
      ),
      box(
        {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #303541",
          paddingTop: 22,
          color: "#AAB1BD",
          fontSize: 17,
        },
        [
          box({}, "vntez-docs.vercel.app"),
          box({ color: "#F46A74", fontWeight: 600 }, "API  ·  GUIDES  ·  SDKs"),
        ],
      ),
    ],
  );

  return new ImageResponse(image, {
    width: 1200,
    height: 630,
    headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
  });
}
