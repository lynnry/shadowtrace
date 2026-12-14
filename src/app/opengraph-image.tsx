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
          backgroundImage:
            "radial-gradient(circle at 82% 24%, rgba(54, 123, 240, 0.22), transparent 46%), radial-gradient(circle at 18% 82%, rgba(34, 211, 238, 0.12), transparent 44%)",
          color: "#F4F7FB",
          fontFamily: "sans-serif",
          border: "1px solid rgba(54, 123, 240, 0.28)",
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
              gap: "12px",
              padding: "10px 18px",
              borderRadius: "8px",
              border: "1px solid rgba(54, 123, 240, 0.4)",
              backgroundColor: "#080D18",
              fontSize: 20,
              color: "#22D3EE",
              fontFamily: "monospace",
            }}
          >
            <span>aulia@kali:~/shadowtrace</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              color: "#94A3B8",
              letterSpacing: "0.18em",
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
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "#F8FAFC",
            }}
          >
            Aulia Rahmania Falah
            <span style={{ color: "#367BF0" }}>.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "#BAE6FD",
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
            borderTop: "1px solid rgba(148, 163, 184, 0.2)",
            paddingTop: "24px",
            fontSize: 18,
            color: "#94A3B8",
            fontFamily: "monospace",
          }}
        >
          <span>$ whoami :: Building securely &amp; exploring Kali Linux</span>
          <span style={{ color: "#60A5FA" }}>CSP + HSTS + RFC 9116</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
