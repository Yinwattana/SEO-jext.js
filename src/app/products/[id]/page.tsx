import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ChevronRight, Package, ShieldCheck } from "lucide-react";
import { StoreFooter, StoreHeader } from "@/components/store/store-header";
import { ProductImage } from "@/features/products/product-image";
import { formatPrice, isInStock } from "@/features/products/types";
import { getProduct } from "@/lib/products-server";
import { breadcrumbStructuredData, plainText, productMetadata, productStructuredData, serializeJSONLD } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

// DYNAMIC SEO: each URL gets metadata derived from its actual product.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const record = await getProduct(id);
  if (!record) notFound();
  return productMetadata(record);
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const record = await getProduct(id);
  if (!record) notFound();
  const { product, source } = record;
  const inStock = isInStock(product);
  const specifications = Object.entries(product.computerSpec || {}).filter(([, value]) => typeof value === "string" && value.trim());
  return <div className="flex min-h-screen flex-col"><StoreHeader />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJSONLD(productStructuredData(record)) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJSONLD(breadcrumbStructuredData(product)) }} />
    <main className="mx-auto w-full max-w-7xl px-5 pb-16 pt-7 sm:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground"><ol className="flex flex-wrap items-center gap-2"><li><Link href="/" className="hover:text-primary">Products</Link></li><li aria-hidden="true"><ChevronRight className="size-3.5" /></li><li className="text-slate-700" aria-current="page">{product.name}</li></ol></nav>
      {source === "demo" && <p role="note" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm leading-6 text-amber-900"><strong>Classroom sample.</strong> This product and its price are fictional.</p>}
      <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
        <div className="relative overflow-hidden rounded-3xl border bg-white p-8 sm:p-12"><span className="absolute left-5 top-5 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-medium text-primary">{product.category?.name || "The collection"}</span><ProductImage src={product.thumbnail || product.images?.[0]} name={product.name} priority className="mt-7 h-64 w-full rounded-none border-0 bg-white p-0 sm:h-96" /><p className="mt-7 text-center text-xs text-muted-foreground">{source === "demo" ? "Illustration for classroom demonstration" : "Product image supplied by the catalog"}</p></div>
        <section className="py-2"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{product.brand?.name || "iShop collection"}</p><h1 className="text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl lg:text-5xl">{product.name}</h1><p className="mt-5 leading-7 text-muted-foreground">{plainText(product.description) || "Explore the price, availability, and product details below."}</p>
          <div className="my-7 border-y py-6">{source === "demo" && <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">Sample price</p>}<p className="text-4xl font-semibold tracking-tight">{formatPrice(product.priceOut)}</p><p className={`mt-3 flex items-center gap-2 text-sm font-medium ${inStock ? "text-emerald-700" : "text-slate-500"}`}>{inStock ? <CheckCircle2 className="size-4" /> : <Package className="size-4" />}{inStock ? `In stock · ${product.stockQuantity} available` : "Currently out of stock"}</p></div>
          <dl className="grid grid-cols-2 gap-5 text-sm">{[["Category", product.category?.name || "Uncategorized"], ["Brand", product.brand?.name || "Not specified"], ["Discount", `${product.discount ?? 0}%`], ["Warranty", product.warranty || "Not specified"]].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="mt-1.5 font-medium">{value}</dd></div>)}</dl>
          <Link href="/#catalog" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-primary/90">Explore more products<ArrowUpRight className="size-4" /></Link><p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" />{source === "demo" ? "A sample product for learning and testing." : "Prices and availability may change."}</p>
        </section>
      </div>
      <section className="mt-12 rounded-2xl border bg-white p-6 sm:p-8" aria-labelledby="details-title"><h2 id="details-title" className="text-xl font-semibold tracking-tight">A closer look</h2>{specifications.length > 0 && <dl className="mt-5 divide-y">{specifications.map(([name, value]) => <div key={name} className="grid grid-cols-[minmax(100px,1fr)_2fr] gap-5 py-3 text-sm"><dt className="capitalize text-muted-foreground">{name.replace(/([A-Z])/g, " $1")}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>}<p className="mt-5 break-all text-xs text-muted-foreground">Product reference: {product.uuid}</p></section>
      <Link href="/" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary"><ArrowLeft className="size-4" />Back to the collection</Link>
    </main><StoreFooter /></div>;
}
