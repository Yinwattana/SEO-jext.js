import type { Metadata } from "next";
import { ArrowDown, Sparkles } from "lucide-react";
import { PublicCatalog } from "@/components/store/public-catalog";
import { StoreFooter, StoreHeader } from "@/components/store/store-header";
import { getCatalog } from "@/lib/products-server";
import { pageMetadata } from "@/lib/seo";

// STATIC SEO: fixed page-level metadata; product data is rendered on the server.
export const metadata: Metadata = {
  ...pageMetadata("Explore Products", "Explore the iShop catalog. Compare products, check prices and availability, and discover the details that help you choose.", "/"),
  // A root page uses an explicit branded title; child pages use the layout template.
  title: { absolute: "Explore Products | iShop" },
};
export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const catalog = await getCatalog();
  return <div className="flex min-h-screen flex-col"><StoreHeader /><main className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8">
    <section className="relative my-8 overflow-hidden rounded-3xl bg-[#171b3b] px-6 py-12 text-white sm:px-12 sm:py-16"><div aria-hidden="true" className="absolute -right-20 -top-32 size-96 rounded-full bg-violet-500/25 blur-3xl" /><div className="relative max-w-2xl"><p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-200"><Sparkles className="size-4" />The iShop collection</p><h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">Explore products.<br /><span className="text-violet-300">Discover the details.</span></h1><p className="mt-5 max-w-lg text-base leading-7 text-slate-300">A closer look at the products that fit your everyday. Explore the collection and find the details that matter.</p><a href="#catalog" className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-slate-900">Explore the collection<ArrowDown className="size-4" /></a></div></section>
    {catalog.source === "demo" && <div role="note" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900"><strong>Classroom sample catalog.</strong> {catalog.usedFallback ? "The live catalog is temporarily unavailable, so sample products are shown." : "Sample mode is enabled."} Names, specifications, and prices below are fictional examples.</div>}
    <PublicCatalog products={catalog.products} isDemo={catalog.source === "demo"} />
  </main><StoreFooter /></div>;
}
