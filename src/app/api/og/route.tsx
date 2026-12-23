import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const rawTitle = request.nextUrl.searchParams.get("title") || "";
  const safeTitle =
    rawTitle.trim().slice(0, 90) ||
    "AI-Powered Professional Profile Intelligence";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#101713",
          color: "#E9F0E9",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "8px",
              backgroundColor: "#19241E",
              border: "2px solid #B8F36B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "18px",
              fontWeight: 700,
              color: "#B8F36B",
            }}
          >
            P
          </div>
          <span style={{ fontSize: "24px", fontWeight: 600 }}>ProfileScope</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "14px",
              letterSpacing: "0.18em",
              color: "#B8F36B",
              fontWeight: 600,
            }}
          >
            AI-POWERED PROFESSIONAL PROFILE INTELLIGENCE
          </div>
          <div
            style={{
              fontSize: "48px",
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              maxWidth: "980px",
            }}
          >
            {safeTitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
            fontSize: "16px",
            color: "#A1ADA3",
            borderTop: "1px solid #2B3930",
            paddingTop: "20px",
          }}
        >
          <span>GitHub Profile Analyzer</span>
          <span>·</span>
          <span>LinkedIn Profile Import</span>
          <span>·</span>
          <span>Technical Skills Assessment</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
