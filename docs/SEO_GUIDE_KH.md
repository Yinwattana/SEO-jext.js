# បង្ហាញ Classwork — Static និង Dynamic SEO

## 1. ចាប់ផ្ដើម

ពន្លា ZIP ទៅ Folder ថ្មី `ishop-seo-only`។ ឈប់ Server ចាស់។ រត់ `npm ci` រួច `npm run dev` ហើយបើក http://localhost:3000។ មិនត្រូវយក Credentials ឬ Database ចាស់មកទេ។

## 2. Static SEO

Static SEO ជា Metadata ដែលកំណត់ជាមុន មិនអាស្រ័យលើ Product ណាមួយ។

| ទំព័រ | File |
| --- | --- |
| Home/Catalog `/` | `src/app/page.tsx` |
| About `/about` | `src/app/about/page.tsx` |
| Default Metadata និង Title Template | `src/app/layout.tsx` |

កូដទាំងនេះប្រើ `export const metadata`។ Home កំណត់ Branded Title ដោយ `title.absolute`; Child Pages ប្រើ Root Title Template `%s | iShop`។ About Page ត្រូវបាន Prerender ពេល Build។ Catalog Metadata ថេរ ទោះ Product Data ទាញនៅ Request Time ក៏ដោយ។ ដូច្នេះ Static SEO និង Static Rendering គឺជាគំនិតពីរខុសគ្នា។

## 3. Dynamic SEO

Product Details មាន URL `/products/[id]`។ នៅក្នុង `src/app/products/[id]/page.tsx`៖

```tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const record = await getProduct(id);
  if (!record) notFound();
  return productMetadata(record);
}
```

Title, Description, Canonical, Open Graph និង Twitter Tags ផ្លាស់ប្ដូរតាម Product។ React `cache()` ចែករំលែកការទាញ Product រវាង Metadata និង Page ក្នុង Request ដូចគ្នា។ Product Data និង Headings Render នៅ Server ដើម្បីអាចអានក្នុង HTML។

## 4. Technical SEO

- Home មាន Canonical `/`។ URL `/products` ចាស់ប្រើ Permanent Redirect 308 ទៅ Home ដើម្បីកុំមាន Catalog ស្ទួន។
- Product នីមួយៗមាន Canonical និងរូប Social PNG ផ្ទាល់ខ្លួន 1200×630។
- `/robots.txt` អនុញ្ញាត Public Pages និងភ្ជាប់ទៅ `/sitemap.xml`។
- Sitemap មាន Home, About និង Live Product URLs គ្រប់ទំព័រ។
- WebSite, Product និង Breadcrumb JSON-LD ផ្ដល់ Context ត្រឹមត្រូវ ហើយ Serialize ដោយ Escape `<` ដើម្បីកុំឱ្យទិន្នន័យបិទ Script Tag។
- Product Offers ប្រើតម្លៃ USD និង Stock ត្រូវនឹង Page។ មិនបង្កើត Ratings ឬ Reviews ក្លែងក្លាយទេ។
- Product មិនមានឆ្លើយតប 404 និង noindex។ API ខូចបង្ហាញ Service Error មិនមែន 404។
- រូបមាន Alt Text និង Dimensions; Hero ប្រើ Eager Loading និង Catalog Images ប្រើ Lazy Loading។

## 5. Sample Catalog

API របស់គ្រូអាចមិនឆ្លើយតប។ Mode `auto` បង្ហាញ Sample មានស្លាកពេល Catalog ទាញមិនបាន។ Mode `demo` ប្រើ Sample ជានិច្ច។

ឧទាហរណ៍ Product សម្រាប់បង្ហាញគ្រូ៖

| URL | Title |
| --- | --- |
| `/products/demo-aurora-laptop` | `Aurora 14 Laptop | iShop` |
| `/products/demo-orbit-monitor` | `Orbit 27 Monitor | iShop` |

Sample ជាទិន្នន័យប្រឌិតសម្រាប់ថ្នាក់។ Sample Pages ប្រើ noindex, មិនដាក់ក្នុង Sitemap និងមិនបង្ហាញតម្លៃ Sample ជាការផ្ដល់លក់ពិតក្នុង JSON-LD។ Dynamic Metadata នៅតែអាចពិនិត្យបាន។ Product ពិតពី API មាន Index/Follow និង Product Offer តាម Data ពិត។

## 6. លំដាប់ថតវីដេអូដាក់គ្រូ

1. បើក Home និងបង្ហាញថា Catalog ចូលបានភ្លាម។
2. បើក `/about`។ បង្ហាញ Tab Title និង DevTools → Elements → `<head>` ដែលមាន Description និង Canonical។ បើក File `src/app/about/page.tsx` បង្ហាញ `export const metadata`។
3. បើក Product មួយពី Card។ បង្ហាញ URL ផ្ទាល់ និង Title/Description/Canonical។
4. បើក Product មួយផ្សេងទៀត ហើយប្រៀបធៀប Metadata ដែលផ្លាស់ប្ដូរ។
5. បង្ហាញ `generateMetadata()` ក្នុង `src/app/products/[id]/page.tsx`។
6. បើក `/products/demo-aurora-laptop/opengraph-image` ដើម្បីបង្ហាញ Product Social Preview។
7. បើក `/robots.txt` និង `/sitemap.xml`។ ពន្យល់ហេតុផលដែល Sample មិនដាក់ក្នុង Sitemap។
8. បើក `/products/demo-missing-product` ដើម្បីបង្ហាញ 404។
9. បង្ហាញលទ្ធផល Tests និង Production Build ក្នុង Terminal។

## 7. ពិនិត្យ Raw HTML

Next.js អាច Stream Metadata សម្រាប់ Browser ធម្មតា។ HTML-limited Bots ដូច `facebookexternalhit` ទទួល Metadata ក្នុង `<head>` មុន Response។ សាកល្បង៖

```bash
curl -A "facebookexternalhit/1.1" http://localhost:3000/products/demo-aurora-laptop
```

HTTP Suite ក៏ប្រើ User Agent នេះដើម្បីពិនិត្យ Head Tags ពិតៗ។

## 8. Tests

```bash
npm test
npm run build
npm run test:seo
```

ឈប់ Server មុន HTTP Test ព្រោះវាចាប់ផ្ដើម Production Next.js លើ Port 3000 ជាបណ្ដោះអាសន្ន។ Fixture API ជា Data សាកល្បងក្នុង Test Script; មិនត្រូវការ Backend ផ្សេងទៀតទេ។

## 9. Deployment

កែ `SITE_URL` ទៅ Public HTTPS Origin ពិតក្នុង Environment មុន Build។ Canonical, Social URLs និង Sitemap នឹងប្រើ Origin នោះ។ Google មិនអាចចូល localhost ក្នុងម៉ាស៊ីនអ្នកបានទេ។ Metadata/Structured Data មិនធានាថានឹងមាន Rich Results ឬចំណាត់ថ្នាក់ខ្ពស់ទេ។

## ឯកសារយោង

- https://nextjs.org/learn/seo
- https://nextjs.org/docs/app/api-reference/functions/generate-metadata
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://developers.google.com/search/docs/appearance/structured-data/product-snippet
