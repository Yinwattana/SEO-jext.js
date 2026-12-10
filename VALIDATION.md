# Verification — SEO-only edition

Verified on **10 December 2026**.

| Check | Result |
| --- | --- |
| Fresh npm dependency installation | Passed |
| Production build | Passed |
| TypeScript | Passed during build |
| SEO/data unit tests | 9 passed, 0 failed |
| Production SEO HTTP assertions | 55 passed, 0 failed |
| Home page without credentials/session | Passed |
| Former login/register/account/session routes | 404; removed |
| Authentication/database dependencies | Removed from manifest and complete lockfile |
| Required local environment file | None; build/tests completed without one |
| Static About page | Prerendered during build |
| Visual browser checks | Not completed; no visual/mobile or Lighthouse score is claimed |

## What was tested

The suite runs the built Next.js app with a temporary API fixture. It reads actual HTML as an HTML-limited bot (`facebookexternalhit/1.1`) and checks static and per-product title/description/canonical, Open Graph and Twitter tags, crawlable links, pagination completeness, Product/Breadcrumb/WebSite JSON-LD, real prices/stock in fixture offers, real 404s and noindex, outages remaining server errors, robots.txt, sitemap completeness, and distinct 1200x630 PNG previews.

It also checks a public root page, absence of session cookies and account links, removal of the former account routes, the 308 redirect from `/products` to `/`, and the sitemap's use of the canonical root. Sample fallback is labelled; samples use noindex, stay out of the sitemap, and do not publish fictional offers.

The title and canonical are compared against actual rendered responses. Root URL comparisons account for the equivalent origin forms with and without the final `/` used by Next.js metadata normalization.

The source and complete package lock were audited for removal of the previous authentication/database implementation. No migration/setup script, secret, SQLite file, or OAuth credential is required or shipped.

## Limits

The real classroom API returned HTTP 503 during a live check. Successful live product responses were not verified in this run. The public catalog has an explicit auto/demo fallback so classwork can still be demonstrated. The detail adapter supports a direct Product object or a `data` envelope at `GET /api/v1/products/{id}`.

Browser visual checks were not completed in this environment. No mobile screenshot or Core Web Vitals/Lighthouse result is claimed. Localhost is for testing; set SITE_URL to the real HTTPS origin before a deployment build. Metadata and structured data do not guarantee indexing, ranking, or rich-result appearance.

## Reproduce

```bash
npm ci
npm test
npm run build
npm run test:seo
```

Stop the development server before the HTTP suite so port 3000 is free. The fixture server is temporary and automatically stopped. No separate application backend is required.
