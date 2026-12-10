import assert from "node:assert/strict";
import { test } from "node:test";
import { demoProducts } from "../src/data/demo-products";
import { createProductDataSource, ProductServiceError } from "../src/lib/products-data";
import { breadcrumbStructuredData, getSiteURL, pageMetadata, productDescription, productMetadata, productStructuredData, serializeJSONLD, websiteStructuredData } from "../src/lib/seo";

test("static SEO supplies a fixed title, canonical, social cards, and indexing policy", () => {
  const metadata = pageMetadata("About iShop", "A considered catalog.", "/about");
  assert.equal(metadata.title, "About iShop");
  assert.equal(metadata.alternates?.canonical, "/about");
  assert.deepEqual(metadata.robots, { index: true, follow: true });
  assert.ok(metadata.twitter && "card" in metadata.twitter);
  assert.equal(metadata.twitter.card, "summary_large_image");
  assert.equal(websiteStructuredData().url, getSiteURL().toString());
});

test("dynamic SEO differs per product and uses the correct canonical and social image URL", () => {
  const first = productMetadata({ product: demoProducts[0], source: "live" });
  const second = productMetadata({ product: demoProducts[1], source: "live" });
  assert.notEqual(first.title, second.title);
  assert.notEqual(first.description, second.description);
  assert.notEqual(first.alternates?.canonical, second.alternates?.canonical);
  assert.match(String(first.alternates?.canonical), /demo-aurora-laptop$/);
  assert.deepEqual(first.robots, { index: true, follow: true });
  assert.deepEqual(productMetadata({ product: demoProducts[0], source: "demo" }).robots, { index: false, follow: true });
});

test("descriptions are plain text, bounded, and useful when the API description is missing", () => {
  const description = productDescription({ ...demoProducts[0], description: `<p>${"Good product. ".repeat(40)}</p>` });
  assert.ok(Array.from(description).length <= 160);
  assert.doesNotMatch(description, /<p>/);
  assert.match(productDescription({ ...demoProducts[0], description: null }), /Aurora 14 Laptop/);
});

test("structured data matches real product prices and stock; samples never become real offers", () => {
  const product = { ...demoProducts[0], priceOut: 123.45, stockQuantity: 0 };
  const data = productStructuredData({ product, source: "live" });
  assert.equal(data.offers?.price, "123.45");
  assert.equal(data.offers?.priceCurrency, "USD");
  assert.equal(data.offers?.availability, "https://schema.org/OutOfStock");
  assert.equal(productStructuredData({ product, source: "demo" }).offers, undefined);
  assert.equal(productStructuredData({ product: { ...product, priceOut: null }, source: "live" }).offers, undefined);
  assert.equal(breadcrumbStructuredData(product).itemListElement[1].name, product.name);
});

test("JSON-LD safely serializes API text that could otherwise close a script tag", () => {
  const value = { name: "</script><script>alert(1)</script>" };
  const serialized = serializeJSONLD(value);
  assert.doesNotMatch(serialized, /<\/script>/);
  assert.deepEqual(JSON.parse(serialized), value);
});

test("site origins discard paths and reject unsafe URL schemes", () => {
  assert.equal(getSiteURL({ SITE_URL: "https://shop.example.com/path?test=1" }).toString(), "https://shop.example.com/");
  assert.throws(() => getSiteURL({ SITE_URL: "javascript:alert(1)" }), /http/);
});

test("the server catalog reads every API page instead of silently dropping products", async () => {
  const products = demoProducts.slice(0, 3).map((product, i) => ({ ...product, uuid: `live-${i}` }));
  const requested: number[] = [];
  const source = createProductDataSource({ baseURL: "https://catalog.example/api/v1/", mode: "live", fetcher: async (input) => {
    const url = new URL(String(input));
    const page = Number(url.searchParams.get("page")); requested.push(page);
    assert.equal(url.searchParams.get("size"), "100");
    return Response.json({ content: products.slice(page * 2, page * 2 + 2), totalElements: 3, totalPages: 2, number: page, last: page === 1 });
  } });
  assert.deepEqual((await source.getCatalog()).products, products);
  assert.deepEqual(requested, [0, 1]);
});

test("missing products are distinguished from service failures and malformed responses", async () => {
  const source = createProductDataSource({ baseURL: "https://catalog.example/", mode: "live", fetcher: async (input) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith("missing")) return Response.json({}, { status: 404 });
    if (path.endsWith("offline")) return Response.json({}, { status: 503 });
    return Response.json({ uuid: "wrong-product", name: "Wrong" });
  } });
  assert.equal(await source.getProduct("missing"), null);
  await assert.rejects(source.getProduct("offline"), (error) => error instanceof ProductServiceError && error.status === 503);
  await assert.rejects(source.getProduct("malformed"), /unexpected product format/);
  assert.equal(await source.getProduct("../../account"), null);
});

test("automatic fallback is clearly marked and never substitutes a sample for a failed real product URL", async () => {
  const source = createProductDataSource({ baseURL: "https://catalog.example/", mode: "auto", fetcher: async () => Response.json({}, { status: 503 }) });
  const catalog = await source.getCatalog();
  assert.equal(catalog.source, "demo"); assert.equal(catalog.usedFallback, true);
  assert.ok(catalog.products.every((product) => product.uuid.startsWith("demo-")));
  await assert.rejects(source.getProduct("real-product"), ProductServiceError);
  assert.equal((await source.getProduct("demo-aurora-laptop"))?.source, "demo");
});
