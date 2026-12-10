import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products-server";
import { plainText } from "@/lib/seo";
import { formatPrice } from "@/features/products/types";

export const alt = "iShop product preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";
export default async function ProductOpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const record = await getProduct((await params).id);
  if (!record) notFound();
  const { product, source } = record;
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 68, background: "linear-gradient(120deg,#171b3b,#42358d)", color: "white", fontFamily: "sans-serif" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}><span>iShop.</span><span style={{ color: "#cfc6ff" }}>{source === "demo" ? "CLASSROOM SAMPLE" : plainText(product.category?.name) || "THE COLLECTION"}</span></div><div style={{ display: "flex", maxWidth: 1040, fontSize: product.name.length > 55 ? 52 : 72, fontWeight: 700, lineHeight: 1.12, letterSpacing: -2 }}>{plainText(product.name).slice(0, 130)}</div><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><div style={{ display: "flex", fontSize: 42, color: "#c4b7ff" }}>{source === "demo" ? "Sample price: " : ""}{formatPrice(product.priceOut)}</div><div style={{ display: "flex", fontSize: 23, color: "#ded9f0" }}>Discover the details →</div></div></div>, size);
}
