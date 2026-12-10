import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { closeSync, existsSync, mkdtempSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const require = createRequire(import.meta.url);
const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (!existsSync(path.join(project, ".next", "BUILD_ID"))) throw new Error("Run npm run build first.");
const temporary = mkdtempSync(path.join(os.tmpdir(), "ishop-seo-only-test-"));
const base = "http://localhost:3000";
const products = [
  { uuid: "live-laptop-one", name: "Test Laptop Alpha", description: "A focused laptop with a bright display and fast storage.", priceOut: 799, stockQuantity: 8, availability: true, thumbnail: "/images/demo-laptop.svg", brand: { name: "Alpha" }, category: { name: "Computers" } },
  { uuid: "live-monitor-two", name: "Test Monitor Beta", description: "A spacious monitor for a clear view of everyday projects.", priceOut: 299, stockQuantity: 0, availability: true, thumbnail: "/images/demo-monitor.svg", brand: { name: "Beta" }, category: { name: "Displays" } },
  { uuid: "live-headset-three", name: "Test Headset Gamma", description: "Comfortable listening for work and study.", priceOut: 99, stockQuantity: 5, availability: true, thumbnail: "/images/demo-headphones.svg", category: { name: "Audio" } },
];
let failCatalog = false;
const calls = [];
const api = createServer((request, response) => {
  const url = new URL(request.url, "http://fixture.local");
  calls.push(url.pathname + url.search);
  response.setHeader("Content-Type", "application/json");
  if (url.pathname === "/api/v1/products") {
    if (failCatalog) { response.writeHead(503); response.end('{"message":"Fixture service offline"}'); return; }
    const number = Number(url.searchParams.get("page") || 0);
    response.end(JSON.stringify({ content: products.slice(number * 2, number * 2 + 2), totalElements: products.length, totalPages: 2, number, last: number === 1 })); return;
  }
  const id = url.pathname.replace("/api/v1/products/", "");
  if (id === "live-service-error") { response.writeHead(503); response.end("{}"); return; }
  const product = products.find((item) => item.uuid === id);
  if (!product) response.writeHead(404);
  response.end(JSON.stringify(product || { message: "Not found" }));
});
await new Promise((resolve) => api.listen(0, "127.0.0.1", resolve));
const environment = { ...process.env, NODE_ENV: "production", SITE_URL: base, PRODUCTS_API_BASE_URL: `http://127.0.0.1:${api.address().port}/api/v1/`, PRODUCTS_DATA_MODE: "auto", NO_PROXY: "localhost,127.0.0.1" };
for (const name of ["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"]) delete environment[name];
let server;
let checks = 0;
function check(condition, message) { assert.ok(condition, message); checks++; }
const decode = (value) => value.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function attributes(tag) { return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], decode(match[2])])); }
function headOf(html) { return html.slice(0, html.indexOf("</head>") + 7); }
function meta(html, key, value) { return [...headOf(html).matchAll(/<meta\b[^>]*>/g)].map((match) => attributes(match[0])).find((attrs) => attrs[key] === value)?.content; }
function canonical(html) { return [...headOf(html).matchAll(/<link\b[^>]*>/g)].map((match) => attributes(match[0])).find((attrs) => attrs.rel === "canonical")?.href; }
function title(html) { return decode(headOf(html).match(/<title>([\s\S]*?)<\/title>/)?.[1] || ""); }
function jsonld(html) { return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1])); }
async function request(route, options = {}) {
  const response = await fetch(`${base}${route}`, { redirect: "manual", ...options, headers: { "User-Agent": "facebookexternalhit/1.1", ...options.headers } });
  return { status: response.status, headers: response.headers, html: await response.text() };
}
async function stop() {
  if (!server || server.exitCode !== null || server.signalCode !== null) return;
  server.kill("SIGTERM");
  await Promise.race([new Promise((resolve) => server.once("exit", resolve)), new Promise((resolve) => setTimeout(() => { if (server.exitCode === null) server.kill("SIGKILL"); resolve(); }, 10000).unref())]);
}
try {
  const log = openSync(path.join(temporary, "next.log"), "w");
  server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "3000"], { cwd: project, env: environment, stdio: ["ignore", log, log] }); closeSync(log);
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null) throw new Error("Next.js exited. Check that port 3000 is free.");
    try { if ((await fetch(`${base}/about`)).status === 200) { ready = true; break; } } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!ready) throw new Error("Next.js did not start.");

  const about = await request("/about");
  check(about.status === 200, "Static SEO page must be public.");
  check(title(about.html) === "About iShop | iShop", "Static title must use the root title template exactly once.");
  check(meta(about.html, "name", "description")?.includes("Get to know iShop"), "Static description must be in the HTML head.");
  check(canonical(about.html) === `${base}/about`, "Static canonical must use SITE_URL.");
  check(meta(about.html, "property", "og:title") === "About iShop", "Static Open Graph title must be present.");
  check(meta(about.html, "name", "twitter:card") === "summary_large_image", "Static Twitter card must be present.");
  check(meta(about.html, "name", "robots")?.includes("index, follow"), "Public static pages must allow indexing.");

  const catalog = await request("/");
  check(catalog.status === 200, "The home page must open the catalog immediately.");
  check(title(catalog.html) === "Explore Products | iShop", "Catalog must have its own static SEO title.");
  check((catalog.html.match(/<h1\b/g) || []).length === 1 && catalog.html.includes("Explore products."), "The catalog must have one meaningful server-rendered main heading.");
  check(products.every((product) => catalog.html.includes(`href="/products/${product.uuid}"`)), "Server HTML must contain crawlable links for every API page.");
  check(calls.some((url) => url.includes("page=1")), "The public catalog must fetch later API pages.");

  calls.length = 0;
  const first = await request(`/products/${products[0].uuid}`);
  check(first.status === 200, "Product details must be public.");
  check(title(first.html) === `${products[0].name} | iShop`, "Dynamic title must match this product.");
  check(meta(first.html, "name", "description") === products[0].description, "Dynamic description must match this product.");
  check(canonical(first.html) === `${base}/products/${products[0].uuid}`, "Dynamic canonical must match this product URL.");
  check(meta(first.html, "property", "og:url") === canonical(first.html), "Open Graph URL must match the canonical.");
  check(meta(first.html, "property", "og:title") === products[0].name, "Open Graph title must match the product.");
  check(meta(first.html, "property", "og:image")?.includes(`/products/${products[0].uuid}/opengraph-image`), "Social image must be product-specific.");
  check(meta(first.html, "name", "twitter:title") === products[0].name, "Twitter title must match the product.");
  check(meta(first.html, "name", "robots")?.includes("index, follow"), "Live product pages must allow indexing.");
  check(first.html.includes(`<h1`) && first.html.includes(products[0].name), "The product heading must be server rendered.");
  check(calls.filter((url) => url === `/api/v1/products/${products[0].uuid}`).length === 1, "Metadata and page must share one product read.");
  const structured = jsonld(first.html);
  const productData = structured.find((value) => value["@type"] === "Product");
  check(productData?.offers?.price === "799.00" && productData.offers.priceCurrency === "USD", "Product JSON-LD price must match the rendered product.");
  check(productData?.offers?.availability === "https://schema.org/InStock", "Product JSON-LD must reflect actual stock.");
  check(structured.some((value) => value["@type"] === "BreadcrumbList"), "Breadcrumb JSON-LD must be present.");

  const second = await request(`/products/${products[1].uuid}`);
  check(title(second.html) === `${products[1].name} | iShop` && title(second.html) !== title(first.html), "A second product must produce a different title.");
  check(meta(second.html, "name", "description") === products[1].description, "A second product must produce its own description.");
  check(jsonld(second.html).find((value) => value["@type"] === "Product")?.offers?.availability === "https://schema.org/OutOfStock", "An out-of-stock product must not be advertised as available.");

  const missing = await request("/products/product-does-not-exist");
  check(missing.status === 404, "A missing product must return a real 404.");
  check(meta(missing.html, "name", "robots")?.includes("noindex"), "A missing product must not be indexed.");
  const unavailable = await request("/products/live-service-error");
  check(unavailable.status >= 500, "An upstream outage must not be disguised as a missing product or a successful page.");

  const robots = await request("/robots.txt");
  check(robots.status === 200 && robots.html.includes("User-Agent: *") && robots.html.includes("Allow: /"), "robots.txt must allow the public catalog to be crawled.");
  check(robots.html.includes(`Sitemap: ${base}/sitemap.xml`), "robots.txt must point to the canonical sitemap.");
  const sitemap = await request("/sitemap.xml");
  check(sitemap.status === 200 && products.every((product) => sitemap.html.includes(`${base}/products/${product.uuid}`)), "Sitemap must include all live product URLs.");
  check(sitemap.html.includes(`<loc>${base}/</loc>`) && !sitemap.html.includes(`<loc>${base}/products</loc>`), "Sitemap must list only the canonical catalog URL, not its redirect alias.");
  check(!/\/login|\/register|\/account|\/demo-/.test(sitemap.html), "Sitemap must exclude private and sample pages.");
  for (const route of ["/login", "/register", "/account", "/api/auth/get-session"]) {
    check((await request(route)).status === 404, `Removed route ${route} must not remain active.`);
  }
  check(!catalog.headers.has("set-cookie"), "The public catalog must not create session cookies.");
  check(!/href="\/(login|register|account)"/.test(catalog.html), "Navigation must not contain removed account links.");
  check(new URL(canonical(catalog.html)).href === `${base}/`, "The catalog canonical must resolve to the home URL.");
  const oldCatalog = await request("/products");
  check(oldCatalog.status === 308 && oldCatalog.headers.get("location") === "/", "The old catalog URL must permanently redirect to its canonical home.");
  check(jsonld(catalog.html).some((value) => value["@type"] === "WebSite" && value.url === `${base}/`), "Website structured data must identify the canonical home.");
  const manifest = JSON.parse(readFileSync(path.join(project, "package.json"), "utf8"));
  check(!manifest.dependencies["better-auth"] && !manifest.dependencies["better-sqlite3"], "The package must not depend on the removed authentication/database libraries.");

  const image = await fetch(`${base}/products/${products[0].uuid}/opengraph-image`);
  const bytes = Buffer.from(await image.arrayBuffer());
  check(image.status === 200 && image.headers.get("content-type")?.includes("image/png"), "Dynamic social image must render as PNG.");
  check(bytes.readUInt32BE(16) === 1200 && bytes.readUInt32BE(20) === 630, "Dynamic social image must have the advertised dimensions.");
  const secondImage = Buffer.from(await (await fetch(`${base}/products/${products[1].uuid}/opengraph-image`)).arrayBuffer());
  check(createHash("sha256").update(bytes).digest("hex") !== createHash("sha256").update(secondImage).digest("hex"), "Different products must render different social images.");

  const sample = await request("/products/demo-aurora-laptop");
  check(sample.status === 200 && sample.html.includes("Classroom sample"), "Sample product pages must identify themselves.");
  check(meta(sample.html, "name", "robots")?.includes("noindex"), "Sample inventory must not be indexed.");
  check(!jsonld(sample.html).find((value) => value["@type"] === "Product")?.offers, "Sample prices must not become real search offers.");
  failCatalog = true;
  const fallback = await request("/");
  check(fallback.status === 200 && fallback.html.includes("live catalog is temporarily unavailable"), "An unavailable catalog must visibly identify its sample fallback.");
  check(!(await request("/sitemap.xml")).html.includes("demo-"), "Fallback sample products must stay out of the sitemap.");

  const summary = { checks, failures: 0, staticMetadataVerifiedInHead: true, dynamicMetadataVerifiedInHead: true, productReadsShared: true, real404Verified: true, outageIsNot404: true, dynamicSocialImagesVerified: true, labelledSampleFallbackVerified: true, fixtureApiOnly: true, noLoginRequired: true, removedLoginRoutesVerified: true, canonicalRootVerified: true };
  mkdirSync(path.join(project, "test-results"), { recursive: true });
  writeFileSync(path.join(project, "test-results/seo.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify(summary));
} catch (error) {
  const logPath = path.join(temporary, "next.log");
  if (existsSync(logPath)) console.error(readFileSync(logPath, "utf8").slice(-5000));
  throw error;
} finally {
  await stop();
  await new Promise((resolve) => api.close(resolve));
  rmSync(temporary, { recursive: true, force: true });
}
