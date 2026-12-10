import type { Metadata } from "next";
import { getSiteURL, serializeJSONLD, websiteStructuredData } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteURL(),
  applicationName: "iShop",
  title: { default: "iShop | A little more considered", template: "%s | iShop" },
  description: "Explore the iShop collection and discover product prices, availability, and useful details.",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJSONLD(websiteStructuredData()) }} />{children}</body></html>;
}
