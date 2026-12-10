import type { Metadata } from "next";
import { isInStock, type Product } from "../features/products/types";
import type { ProductRecord } from "./products-data";

export function getSiteURL(environment: Readonly<Record<string, string | undefined>> = process.env) {
  const url = new URL(environment.SITE_URL || "http://localhost:3000");
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) throw new Error("SITE_URL must be an http(s) URL without credentials.");
  return new URL(url.origin);
}
export function absoluteURL(path: string) { return new URL(path, getSiteURL()).toString(); }
export function productPath(product: Pick<Product, "uuid">) { return `/products/${encodeURIComponent(product.uuid)}`; }
export function plainText(value: unknown) { return typeof value === "string" ? value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : ""; }
export function productDescription(product: Product) {
  const text = plainText(product.description) || `Explore ${plainText(product.name)}${product.category?.name ? ` in ${plainText(product.category.name)}` : ""}. View product information, price, availability, and specifications at iShop.`;
  const characters = Array.from(text);
  return characters.length > 160 ? `${characters.slice(0, 157).join("").trimEnd()}…` : text;
}

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description, alternates: { canonical: path },
    openGraph: { type: "website", siteName: "iShop", title, description, url: absoluteURL(path), locale: "en_US", images: [{ url: absoluteURL("/opengraph-image"), width: 1200, height: 630, alt: "iShop — a little more considered" }] },
    twitter: { card: "summary_large_image", title, description, images: [absoluteURL("/opengraph-image")] },
    robots: { index: true, follow: true },
  };
}
export function productMetadata(record: ProductRecord): Metadata {
  const { product, source } = record;
  const title = plainText(product.name);
  const description = productDescription(product);
  const path = productPath(product);
  const image = absoluteURL(`${path}/opengraph-image`);
  return {
    ...pageMetadata(title, description, path),
    openGraph: { type: "website", siteName: "iShop", title, description, url: absoluteURL(path), locale: "en_US", images: [{ url: image, width: 1200, height: 630, alt: `${title} — iShop product details` }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    // Fictional classroom inventory must not become real search inventory.
    robots: { index: source === "live", follow: true },
  };
}

function imageURL(value: string | null | undefined) {
  if (!value || !(value.startsWith("/") && !value.startsWith("//") || /^https?:\/\//i.test(value))) return null;
  return absoluteURL(value);
}
export function productStructuredData(record: ProductRecord) {
  const { product, source } = record;
  const url = absoluteURL(productPath(product));
  const images = [product.thumbnail, ...(Array.isArray(product.images) ? product.images : [])].map(imageURL).filter((value): value is string => !!value);
  const hasPrice = typeof product.priceOut === "number" && Number.isFinite(product.priceOut) && product.priceOut >= 0;
  return {
    "@context": "https://schema.org", "@type": "Product", "@id": `${url}#product`, url,
    name: plainText(product.name), description: plainText(product.description) || productDescription(product), sku: product.uuid,
    image: [...new Set(images.length ? images : [absoluteURL(`${productPath(product)}/opengraph-image`)])],
    ...(product.category?.name ? { category: plainText(product.category.name) } : {}),
    ...(product.brand?.name ? { brand: { "@type": "Brand", name: plainText(product.brand.name) } } : {}),
    ...(source === "live" && hasPrice ? { offers: { "@type": "Offer", url, price: product.priceOut!.toFixed(2), priceCurrency: "USD", availability: `https://schema.org/${isInStock(product) ? "InStock" : "OutOfStock"}` } } : {}),
  };
}
export function breadcrumbStructuredData(product: Product) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Products", item: absoluteURL("/") },
    { "@type": "ListItem", position: 2, name: plainText(product.name), item: absoluteURL(productPath(product)) },
  ] };
}
export function serializeJSONLD(value: unknown) { return JSON.stringify(value).replace(/</g, "\\u003c"); }

export function websiteStructuredData() {
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": `${absoluteURL("/")}#website`, name: "iShop", url: absoluteURL("/"), inLanguage: "en" };
}
