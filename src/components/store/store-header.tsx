import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";

export function StoreHeader() {
  return <header className="border-b bg-white"><div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
    <Link href="/" className="brand" aria-label="iShop products"><span className="brand-mark"><Layers3 /></span>iShop<span className="text-primary">.</span></Link>
    <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm font-medium sm:gap-8"><Link href="/" className="hover:text-primary">Products</Link><Link href="/about" className="hover:text-primary">About</Link><Link href="/#catalog" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2.5 text-white hover:bg-primary/90">Explore<ArrowUpRight className="size-4" /></Link></nav>
  </div></header>;
}
export function StoreFooter() {
  return <footer className="mt-auto border-t bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-7 text-sm text-muted-foreground sm:px-8"><span>iShop · A little more considered.</span><nav aria-label="Footer navigation" className="flex gap-5"><Link href="/">Products</Link><Link href="/about">About</Link></nav></div></footer>;
}
