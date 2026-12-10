import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Layers3, SearchCheck } from "lucide-react";
import { StoreFooter, StoreHeader } from "@/components/store/store-header";
import { pageMetadata } from "@/lib/seo";

// STATIC SEO: this metadata and page can be generated without a product request.
export const metadata: Metadata = pageMetadata("About iShop", "Get to know iShop: a considered product catalog with clear information and useful details for everyday discovery.", "/about");

export default function AboutPage() {
  return <div className="flex min-h-screen flex-col"><StoreHeader /><main className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"><p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-primary">A little more considered</p><h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-[-0.045em] sm:text-6xl">Less searching.<br />More discovering.</h1><p className="mt-7 max-w-2xl text-lg leading-8 text-muted-foreground">iShop brings products and their details into one clear, connected place. Explore a collection, compare the things that matter, and take a closer look before you choose.</p><Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white">Explore products<ArrowRight className="size-4" /></Link><div className="mt-16 grid gap-5 sm:grid-cols-3">{[{ Icon: Compass, title: "Find your next favorite", text: "Browse the collection by name, category, or price." }, { Icon: SearchCheck, title: "See the useful details", text: "Explore specifications, availability, and product information." }, { Icon: Layers3, title: "Compare with confidence", text: "Use clear product information, availability, and specifications to make a considered choice." }].map(({ Icon, title, text }) => <section key={title} className="rounded-2xl border bg-white p-6"><span className="inline-flex rounded-xl bg-violet-50 p-3 text-primary"><Icon className="size-5" /></span><h2 className="mt-5 font-semibold">{title}</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p></section>)}</div></main><StoreFooter /></div>;
}
