"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, PackageSearch, Search } from "lucide-react";
import { ProductImage } from "@/features/products/product-image";
import { formatPrice, isInStock, type Product } from "@/features/products/types";
import { productPath } from "@/lib/seo";

export function PublicCatalog({ products, isDemo }: { products: Product[]; isDemo: boolean }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("name");
  const categories = useMemo(() => [...new Set(products.map((item) => item.category?.name).filter((value): value is string => !!value))].sort(), [products]);
  const filtered = useMemo(() => products.filter((item) => (!category || item.category?.name === category) && `${item.name} ${item.brand?.name || ""} ${item.category?.name || ""}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => sort === "price-low" ? (a.priceOut ?? Infinity) - (b.priceOut ?? Infinity) : sort === "price-high" ? (b.priceOut ?? -Infinity) - (a.priceOut ?? -Infinity) : a.name.localeCompare(b.name)), [products, category, search, sort]);
  return <section id="catalog" aria-label="Product catalog">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-y py-5">
      <div className="relative min-w-52 flex-1"><label htmlFor="catalog-search" className="sr-only">Search products</label><Search className="absolute left-3.5 top-3.5 size-4 text-muted-foreground" /><input id="catalog-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find something good…" className="h-11 w-full rounded-lg border bg-white pl-10 pr-4 text-sm" /></div>
      <div className="flex flex-wrap gap-3"><label className="sr-only" htmlFor="catalog-category">Filter by category</label><select id="catalog-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 max-w-52 rounded-lg border bg-white px-3 text-sm"><option value="">All categories</option>{categories.map((name) => <option key={name}>{name}</option>)}</select><label className="sr-only" htmlFor="catalog-sort">Sort products</label><select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)} className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="name">Name: A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div>
    </div>
    <p className="mb-5 text-sm text-muted-foreground" role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? "product" : "products"} to explore</p>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filtered.map((product) => <article key={product.uuid} className="group overflow-hidden rounded-2xl border bg-white transition-shadow hover:shadow-lg hover:shadow-slate-200/50">
        <Link href={productPath(product)} prefetch={false} className="block"><div className="relative bg-slate-50 px-7 py-8"><ProductImage src={product.thumbnail} name={product.name} className="h-44 w-full rounded-none border-0 bg-transparent p-0 transition-transform duration-300 group-hover:scale-105" /><span className="absolute right-4 top-4 rounded-full border bg-white p-2 text-primary"><ArrowUpRight className="size-4" /></span></div>
          <div className="p-5"><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{product.category?.name || "Collection"}</p><h2 className="min-h-12 text-base font-semibold leading-6 tracking-tight group-hover:text-primary">{product.name}</h2><div className="mt-5 flex flex-wrap items-end justify-between gap-2"><div>{isDemo && <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">Sample price</span>}<span className="text-xl font-semibold tracking-tight">{formatPrice(product.priceOut)}</span></div><span className={`text-xs font-medium ${isInStock(product) ? "text-emerald-700" : "text-slate-500"}`}>{isInStock(product) ? "In stock" : "Out of stock"}</span></div></div>
        </Link>
      </article>)}
    </div>
    {!filtered.length && <div className="rounded-2xl border border-dashed bg-white px-6 py-16 text-center"><PackageSearch className="mx-auto mb-4 size-9 text-primary" /><h2 className="text-xl font-semibold">Nothing here just yet.</h2><p className="mt-2 text-muted-foreground">Try a different name or category.</p><button onClick={() => { setSearch(""); setCategory(""); }} className="mt-5 font-medium text-primary underline underline-offset-4">Clear filters</button></div>}
  </section>;
}
