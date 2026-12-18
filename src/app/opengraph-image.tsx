import { ImageResponse } from "next/og";

export const alt =
  "Aulia Rahmania Falah — Frontend Developer & Cybersecurity Enthusiast";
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
          padding: "64px 72px",
          backgroundColor: "#05070D",
          color: "#F4F7FB",
          fontFamily: "sans-serif",
          borderTop: "3px solid #367BF0",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: 20,
              color: "#94A3B8",
              fontFamily: "monospace",
            }}
          >
            <span style={{ color: "#367BF0" }}>$</span>
            <span>aulia@kali:~/shadowtrace</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 16,
              color: "#64748B",
              letterSpacing: "0.2em",
              fontFamily: "monospace",
            }}
          >
            ITERA · INFORMATICS
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 600,
              letterSpacing: "-0.035em",
              lineHeight: 1.04,
              color: "#F8FAFC",
            }}
          >
            Aulia Rahmania Falah
            <span style={{ color: "#367BF0" }}>.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              color: "#94A3B8",
              fontFamily: "monospace",
            }}
          >
            Frontend Developer | Cybersecurity Enthusiast | Software Engineering
          </div>
        </div>

        {/* Bottom telemetry bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            paddingTop: "24px",
            fontSize: 17,
            color: "#64748B",
            fontFamily: "monospace",
          }}
        >
          <span>$ whoami :: Building clean, resilient software</span>
          <span style={{ color: "#367BF0" }}>CSP · HSTS · RFC 9116</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
