import { ImageResponse } from "next/og";

export const alt = "Santa GPT: a pixel-art Christmas gift quest";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(#0b1d3a 0%, #1b3a6b 60%, #f8fbff 60%)",
          color: "#f8fbff",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", fontSize: 120, fontWeight: 900, color: "#ffd23f", textShadow: "8px 8px 0 #c62828" }}>SANTA GPT</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 40 }}>A pixel-art Christmas gift quest</div>
        <div style={{ display: "flex", marginTop: 90, fontSize: 32, color: "#1b1f2e", background: "#ffd23f", padding: "16px 32px", border: "6px solid #1b1f2e" }}>
          AI gift ideas that fit your budget
        </div>
      </div>
    ),
    size,
  );
}
