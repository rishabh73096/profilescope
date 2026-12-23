import { ImageResponse } from "next/og";

export const alt = "ProfileScope — AI-Powered Professional Profile Intelligence";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          border: "1px solid #2B3930",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: "#19241E",
              border: "2px solid #B8F36B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              fontWeight: 700,
              color: "#B8F36B",
            }}
          >
            P
          </div>
          <span
            style={{
              fontSize: "26px",
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            ProfileScope
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "15px",
              letterSpacing: "0.18em",
              color: "#B8F36B",
              fontWeight: 600,
            }}
          >
            AI-POWERED PROFESSIONAL PROFILE INTELLIGENCE
          </div>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              maxWidth: "960px",
            }}
          >
            Understand the Professional Behind the Profile.
          </div>
          <div
            style={{
              fontSize: "22px",
              color: "#A1ADA3",
              lineHeight: 1.45,
              maxWidth: "880px",
            }}
          >
            Analyze GitHub repositories, developer activity, and authorized
            LinkedIn experience with evidence-backed AI insights.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #2B3930",
            paddingTop: "24px",
            fontSize: "16px",
            color: "#A1ADA3",
          }}
        >
          <div style={{ display: "flex", gap: "24px" }}>
            <span>GitHub Analytics</span>
            <span>·</span>
            <span>LinkedIn Import</span>
            <span>·</span>
            <span>Evidence-Based AI</span>
          </div>
          <span style={{ color: "#B8F36B" }}>Unified Reports &amp; PDF Export</span>
        </div>
      </div>
    ),
    size,
  );
}
