# Classwork — SEO តែប៉ុណ្ណោះ

កំណែនេះផ្ដោតលើ **Static SEO** និង **Dynamic SEO សម្រាប់ Product Details**។ បើក Website មក Catalog ភ្លាម។ មិនមាន Login, OAuth ឬ Database ទេ។

## ដំណើរការ

1. ឈប់ Server ចាស់ដោយ **Ctrl+C**។
2. ពន្លា ZIP ថ្មី ហើយបើក Folder **`ishop-seo-only`** ដែលមាន `package.json`។
3. ប្រើ Node.js 24+ ហើយរត់៖

```bash
npm ci
npm run dev
```

បើក **http://localhost:3000**។ កុំចម្លង `.env.local` ឬ Folder `data` ចាស់មក។ Local Development ដំណើរការដោយមិនចាំបាច់មាន Environment File ឬ API Keys។

## តម្រូវការគ្រូ

| តម្រូវការ | កូដ | ទំព័រ |
| --- | --- | --- |
| Static SEO | `export const metadata` | `/`, `/about` |
| Dynamic SEO | `generateMetadata()` | `/products/[id]` |

មាន Title, Description, Canonical, Open Graph, Twitter Card, Product Social Image, WebSite/Product/Breadcrumb JSON-LD, Robots និង Sitemap។ `/products` ចាស់ Redirect ទៅ `/` ដោយ 308 ដើម្បីឱ្យ Catalog មាន Canonical តែមួយ។

សាកល្បង Dynamic SEO បានភ្លាម៖

- http://localhost:3000/products/demo-aurora-laptop
- http://localhost:3000/products/demo-orbit-monitor

Sample Products មានស្លាកច្បាស់, ប្រើ `noindex` និងមិនដាក់ក្នុង Sitemap។ វានៅតែបង្ហាញ Dynamic Title/Description/Canonical និង Social Preview សម្រាប់ Classwork។

## API និង Sample Mode

Default `auto` ទាញ API របស់គ្រូជាមុន។ បើ Catalog ទាញមិនបាន វាបង្ហាញ Sample ដែលមានស្លាកច្បាស់។ អ្នកអាចប្រើ Environment File ជាជម្រើស៖

```dotenv
SITE_URL=http://localhost:3000
PRODUCTS_DATA_MODE=demo
```

`demo` សម្រាប់ Presentation ដែលមិនពឹងលើ API; `live` ទាមទារ API ពិត; `auto` ប្រើ API ហើយ Fallback ពេល Catalog ខូច។ Restart Server បន្ទាប់ពីកែ Environment។

## ផ្ទៀងផ្ទាត់

```bash
npm test
npm run build
npm run test:seo
```

ឈប់ Development Server មុនរត់ HTTP Test ដើម្បីឱ្យ Port 3000 ទំនេរ។ ការណែនាំលម្អិត និងលំដាប់ថតវីដេអូមានក្នុង **`docs/SEO_GUIDE_KH.md`**។

មុន Deploy ត្រូវកែ `SITE_URL` ទៅ HTTPS Domain ពិត ហើយ Build ឡើងវិញ។ Localhost សម្រាប់សាកល្បងប៉ុណ្ណោះ; ការធ្វើ SEO មិនធានាចំណាត់ថ្នាក់ Google ទេ។
