# iShop — Next.js SEO Classwork

A standalone public catalog focused on the teacher's two requirements: **Static SEO** and **Dynamic SEO for product details**. The home page opens immediately. This edition contains no authentication system, OAuth setup, database, or login screen.

## Run

Use Node.js 24 or newer. Stop an old development server if it occupies port 3000. Extract the ZIP, open the `ishop-seo-only` folder, and run:

```bash
npm ci
npm run dev
```

Open **http://localhost:3000**. No environment file is required for local development. Do not copy settings or data from the previous project; this edition is independent.

## Teacher requirements

| Requirement | Implementation | Example |
| --- | --- | --- |
| Static SEO | `export const metadata` and a root title template | `/` and `/about` |
| Dynamic product SEO | Server-side `generateMetadata()` based on route/product data | `/products/[id]` |

The About page is prerendered during the production build. The catalog has static metadata and fresh server-rendered product data. A product page derives its title, description, canonical, Open Graph and Twitter tags from that product.

## Technical SEO

- A single canonical catalog at `/`; `/products` permanently redirects to `/` with HTTP 308.
- Unique canonical URLs for product details; crawlable HTML links and semantic headings.
- `robots.txt` and a live-product sitemap, including every product API page.
- Product-specific 1200×630 PNG social previews; a shared website preview and icon.
- WebSite, Product, and Breadcrumb JSON-LD, serialized safely. Live offers match displayed prices and stock; ratings and reviews are never invented.
- Descriptive image alt text and explicit dimensions; eager hero images and lazy catalog images.
- Genuine missing-product 404s and noindex; upstream failures remain server errors rather than misleading 404s.
- One request-shared product read for the page and its metadata.

## Data modes

The original classroom API is `https://ishop.cheat.casa/api/v1/products`.

| Mode | Behavior |
| --- | --- |
| `auto` (default) | Try the live API; on catalog failure show clearly labelled fictional samples |
| `live` | Require the real API and display a retryable error on service failure |
| `demo` | Use classroom samples without relying on the remote API |

For a repeatable demonstration, sample pages are always available at:

- http://localhost:3000/products/demo-aurora-laptop
- http://localhost:3000/products/demo-orbit-monitor

Samples deliberately use **noindex**, stay out of the sitemap, and never publish fictional prices as real structured-data offers. A failed real product URL is never silently replaced with a different sample.

Optional settings can be put in `.env.local` using `.env.example` as a template:

```dotenv
SITE_URL=http://localhost:3000
PRODUCTS_DATA_MODE=auto
PRODUCTS_API_BASE_URL=https://ishop.cheat.casa/api/v1/
```

Before a public deployment, set `SITE_URL` to your actual HTTPS origin and rebuild. Localhost demonstrates the implementation; it is not publicly crawlable. Search ranking and rich-result appearance are not guaranteed by metadata or structured data.

## Verify

```bash
npm test
npm run build
npm run test:seo
```

Stop the development server before the HTTP suite so port 3000 is free. The SEO suite uses a temporary local API fixture and validates actual production HTML, canonicals, metadata, JSON-LD, redirects, 404s, outages, sitemap, robots, social images, and removal of the former account routes. It needs no credentials or external service.

The precise results and limits are in `VALIDATION.md`. A Khmer walkthrough and video checklist are in `docs/SEO_GUIDE_KH.md`.

## Main files

| File | Role |
| --- | --- |
| `src/app/layout.tsx` | Site metadata base, title template, WebSite JSON-LD |
| `src/app/page.tsx` | Public catalog and static SEO |
| `src/app/about/page.tsx` | Static SEO and prerendered About page |
| `src/app/products/[id]/page.tsx` | Product details and dynamic metadata |
| `src/lib/seo.ts` | SEO fields, canonicals, JSON-LD |
| `src/lib/products-data.ts` | API pagination, product reads, explicit samples |
| `src/app/robots.ts`, `src/app/sitemap.ts` | Crawler instructions and discovery |
| `src/app/products/[id]/opengraph-image.tsx` | Product-specific social preview |

References: https://nextjs.org/learn/seo · https://nextjs.org/docs/app/api-reference/functions/generate-metadata · https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls · https://developers.google.com/search/docs/appearance/structured-data/product-snippet
