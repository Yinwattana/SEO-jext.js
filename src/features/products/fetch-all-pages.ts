import type { Product, ProductPage } from "./types";

function readPage(value: unknown): ProductPage {
  if (!value || typeof value !== "object") throw new Error("The API returned an invalid response.");
  const page = value as ProductPage;
  if (
    !Array.isArray(page.content) ||
    !Number.isInteger(page.totalPages) || page.totalPages < 0 ||
    !Number.isInteger(page.totalElements) || page.totalElements < 0 ||
    !Number.isInteger(page.number) || page.number < 0 ||
    page.content.some((p) => !p || typeof p.uuid !== "string" || typeof p.name !== "string")
  ) throw new Error("The API returned an unexpected product page format.");
  return page;
}

/** Fetch every server page before giving the table a complete catalog. */
export async function fetchAllProductPages(
  requestPage: (page: number) => Promise<unknown>,
): Promise<Product[]> {
  const first = readPage(await requestPage(0));
  if (first.number !== 0) throw new Error("The API did not return the requested page.");
  const products = [...first.content];

  for (let pageNumber = 1; pageNumber < first.totalPages; pageNumber++) {
    const page = readPage(await requestPage(pageNumber));
    if (page.number !== pageNumber || page.totalElements !== first.totalElements) {
      throw new Error("The catalog changed while loading. Please refresh to try again.");
    }
    products.push(...page.content);
  }

  // Never silently show a partial result as 'all products'.
  const uniqueProducts = new Map(products.map((product) => [product.uuid, product]));
  if (uniqueProducts.size !== first.totalElements) {
    throw new Error("Some products were missing from the API response. Please try again.");
  }
  return [...uniqueProducts.values()];
}
