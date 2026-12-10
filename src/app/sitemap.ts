import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/products-server";
import { absoluteURL, productPath } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  return [
    { url: absoluteURL("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteURL("/about"), changeFrequency: "monthly", priority: 0.5 },
    ...(catalog.source === "live" ? catalog.products.map((product) => ({ url: absoluteURL(productPath(product)), changeFrequency: "daily" as const, priority: 0.8 })) : []),
  ];
}
