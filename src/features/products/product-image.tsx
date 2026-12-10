"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductImage({ src, name, className, priority = false }: {
  src?: string | null; name: string; className?: string; priority?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const source = typeof src === "string" && (/^https?:\/\//i.test(src) || src.startsWith("/") && !src.startsWith("//")) ? src : null;

  return (
    <div className={cn("flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1.5", className)}>
      {source && failedSrc !== source ? (
        <img src={source} alt={name} width={priority ? 720 : 160} height={priority ? 720 : 160} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async"
          className="size-full object-contain" onError={() => setFailedSrc(source)} />
      ) : <Package aria-hidden="true" className="size-6 text-slate-400" />}
    </div>
  );
}
