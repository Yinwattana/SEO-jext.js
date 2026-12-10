import Link from "next/link";
import { StoreFooter, StoreHeader } from "@/components/store/store-header";

export default function NotFound() {
  return <div className="flex min-h-screen flex-col"><StoreHeader /><main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 py-20 text-center"><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">404 · Page not found</p><h1 className="text-3xl font-semibold tracking-tight">Let’s get you back to the collection.</h1><p className="mt-4 text-muted-foreground">This page is no longer available.</p><Link href="/" className="mt-7 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white">Explore products</Link></main><StoreFooter /></div>;
}
