import { ImageResponse } from "next/og";

import { SITE } from "@/lib/site-config";

export const revalidate = false;

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") || SITE.name;
  const description = searchParams.get("description") || SITE.tagline;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: "#0a0a0a",
        color: "#fafafa",
        position: "relative",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 56,
          bottom: 56,
          left: 64,
          width: 1,
          backgroundColor: "#262626",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 56,
          bottom: 56,
          right: 64,
          width: 1,
          backgroundColor: "#262626",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 48,
          right: 48,
          top: 64,
          height: 1,
          backgroundColor: "#262626",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 48,
          right: 48,
          bottom: 64,
          height: 1,
          backgroundColor: "#262626",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "96px 112px",
          width: "100%",
          gap: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#a3a3a3",
            fontSize: 22,
          }}
        >
          <span>{SITE.packageName}</span>
        </div>

        <div
          style={{
            fontSize: title.length > 26 ? 58 : 72,
            fontWeight: 600,
            letterSpacing: "-0.04em",
            lineHeight: 1.08,
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontSize: 28,
            color: "#a3a3a3",
            lineHeight: 1.4,
            maxWidth: 860,
          }}
        >
          {description}
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    },
  );
}
