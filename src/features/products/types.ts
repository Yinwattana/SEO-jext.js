/** Field names match the teacher's /api/v1/products response. */
export interface Product {
  uuid: string;
  name: string;
  description?: string | null;
  priceOut?: number | null;
  stockQuantity?: number | null;
  discount?: number | null;
  availability?: boolean | null;
  thumbnail?: string | null;
  images?: string[] | null;
  warranty?: string | null;
  category?: { uuid?: string; name?: string | null } | null;
  brand?: { uuid?: string; name?: string | null } | null;
  computerSpec?: Record<string, string | null> | null;
}

export interface ProductPage {
  content: Product[];
  totalElements: number;
  totalPages: number;
  number: number;
  last: boolean;
}

export function isInStock(product: Product) {
  return product.availability !== false && (product.stockQuantity ?? 0) > 0;
}

export function formatPrice(price: number | null | undefined) {
  return typeof price === "number" && Number.isFinite(price)
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price)
    : "—";
}
