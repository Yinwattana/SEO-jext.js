import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { StoreFooter, StoreHeader } from "@/components/store/store-header";

export default function ProductNotFound() {
  return <div className="flex min-h-screen flex-col"><StoreHeader /><main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 py-20 text-center"><PackageSearch className="mb-6 size-12 text-primary" /><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">404 · Product not found</p><h1 className="text-3xl font-semibold tracking-tight">This one isn’t in the collection.</h1><p className="mt-4 text-muted-foreground">The link may be out of date, or the product may have been removed.</p><Link href="/" className="mt-7 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white">Explore the collection</Link></main><StoreFooter /></div>;
}
