"use client";
import Link from "next/link";
import { CloudOff } from "lucide-react";

export default function ProductError({ reset }: { reset: () => void }) {
  return <main className="mx-auto flex min-h-[75vh] max-w-xl flex-col items-center justify-center px-6 text-center"><CloudOff className="mb-6 size-12 text-primary" /><h1 className="text-3xl font-semibold tracking-tight">The catalog needs a moment.</h1><p className="mt-4 leading-7 text-muted-foreground">The product service is temporarily unavailable. Please try again shortly.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={reset} className="rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white">Try again</button><Link href="/" className="rounded-lg border bg-white px-4 py-3 text-sm font-medium">Back to products</Link></div></main>;
}
