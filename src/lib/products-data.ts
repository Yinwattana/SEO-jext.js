import { demoProducts } from "../data/demo-products";
import { fetchAllProductPages } from "../features/products/fetch-all-pages";
import type { Product } from "../features/products/types";

export type ProductRecord = { product: Product; source: "live" | "demo" };
export type CatalogRecord = { products: Product[]; source: "live" | "demo"; usedFallback: boolean };
export type DataMode = "auto" | "live" | "demo";
export class ProductServiceError extends Error {
  constructor(message = "The product service is temporarily unavailable.", public status?: number) { super(message); this.name = "ProductServiceError"; }
}

export function isValidProductId(id: string) { return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/.test(id); }

function readProduct(value: unknown, expectedId: string): Product {
  const object = value && typeof value === "object" ? value as Record<string, unknown> : null;
  const product = (object?.data && typeof object.data === "object" ? object.data : object) as Product | null;
  if (!product || product.uuid !== expectedId || typeof product.name !== "string" || !product.name.trim()) {
    throw new ProductServiceError("The product service returned an unexpected product format.");
  }
  return product;
}

/** Shared server data adapter; injected fetch keeps regression tests independent of the teacher's API. */
export function createProductDataSource({ baseURL, mode = "auto", fetcher = fetch }: { baseURL: string; mode?: DataMode; fetcher?: typeof fetch }) {
  const base = new URL(baseURL.replace(/\/?$/, "/"));
  if (!["http:", "https:"].includes(base.protocol)) throw new Error("PRODUCTS_API_BASE_URL must use http or https.");
  async function request(path: string, allowMissing = false) {
    let response: Response;
    try { response = await fetcher(new URL(path, base), { cache: "no-store", signal: AbortSignal.timeout(12_000), headers: { Accept: "application/json" } }); }
    catch { throw new ProductServiceError(); }
    if (response.status === 404 && allowMissing) return null;
    if (!response.ok) throw new ProductServiceError(undefined, response.status);
    try { return await response.json() as unknown; }
    catch { throw new ProductServiceError("The product service returned invalid JSON."); }
  }
  return {
    async getCatalog(): Promise<CatalogRecord> {
      if (mode === "demo") return { products: demoProducts, source: "demo", usedFallback: false };
      try {
        const products = await fetchAllProductPages((page) => request(`products?page=${page}&size=100`));
        return { products, source: "live", usedFallback: false };
      } catch (error) {
        if (mode === "live") throw error;
        return { products: demoProducts, source: "demo", usedFallback: true };
      }
    },
    async getProduct(id: string): Promise<ProductRecord | null> {
      if (!isValidProductId(id)) return null;
      if (id.startsWith("demo-")) {
        const product = demoProducts.find((item) => item.uuid === id);
        return product ? { product, source: "demo" } : null;
      }
      if (mode === "demo") return null;
      const value = await request(`products/${encodeURIComponent(id)}`, true);
      return value === null ? null : { product: readProduct(value, id), source: "live" };
    },
  };
}
