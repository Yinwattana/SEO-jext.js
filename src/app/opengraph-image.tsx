import { ImageResponse } from "next/og";

export const alt = "iShop — a little more considered";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(120deg,#171b3b,#42358d)", color: "white", fontFamily: "sans-serif" }}><div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>iShop<span style={{ color: "#b4a7ff" }}>.</span></div><div style={{ display: "flex", flexDirection: "column", gap: 18 }}><div style={{ fontSize: 80, fontWeight: 700, letterSpacing: -4 }}>Good things.</div><div style={{ fontSize: 80, fontWeight: 700, letterSpacing: -4, color: "#b4a7ff" }}>Thoughtfully found.</div></div><div style={{ display: "flex", fontSize: 25, color: "#d3cfea" }}>Explore the iShop collection.</div></div>, size);
}
