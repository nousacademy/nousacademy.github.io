# Nous Academy

An interactive atlas of **symbolic anatomy** — mapping the human body as microcosm through classical, philosophical, and esoteric traditions — plus a magic-squares generator, articles, and a small store.

This repository is a monorepo with **two independently deployable apps** and a shared source registry. There is no root `package.json`; install and run each app from its own directory.

## Repository layout

```text
.
├── apps/
│   ├── api/              Cloudflare Worker JSON API (TypeScript, Wrangler, D1, Zod)
│   │   ├── migrations/   D1 SQL migrations (0001–0010)
│   │   ├── src/
│   │   │   ├── index.ts  manual router + CORS entrypoint
│   │   │   ├── router/   sources, bodymap, analytics, admin, store, shipping, payments
│   │   │   ├── sources/  dataset registry, makeSource validation, data/front + data/back
│   │   │   ├── store/    D1 products/orders/payments helpers + Stripe client
│   │   │   ├── shipping/ USPS / UPS / FedEx rate clients, quote signing, orchestration
│   │   │   ├── schema/   Zod schemas
│   │   │   └── utils/    HTTP helpers, errors, CORS, admin auth
│   │   └── tests/        Vitest unit + integration specs
│   ├── web/              SvelteKit static site (Svelte 5, Vite, bits-ui, adapter-static)
│   │   ├── src/
│   │   │   ├── routes/       pages (see Routes below)
│   │   │   ├── content/      Markdown articles (Git-as-CMS)
│   │   │   └── lib/          API clients, components, cart, magic squares, SEO, stores
│   │   └── static/           images, SVG body maps, favicon, fonts, robots.txt, llms.txt
│   └── shared/
│       └── sources.ts        single source of truth for source ids/labels/regions
├── .github/workflows/    GitHub Actions deploy pipelines
├── CLAUDE.md             deep implementation/operations reference
└── README.md
```

## How the pieces fit together

### `apps/api` — Cloudflare Worker

A plain TypeScript Worker with a manual router. It serves:

- **Symbolic anatomy datasets** (`/api/v1/sources`, `/api/v1/bodymap`, `/api/v1/bodymap/entities/:id`) loaded from TypeScript dataset modules in `src/sources/data/`. Zod validation runs once per source and rejects duplicate ids or unknown region references. Combined front/back sources merge their datasets and tag entities by `view`.
- **Analytics** (`POST /api/v1/psychopompos`, plus read endpoints for the dashboard) stored in D1 `events`.
- **Store catalog, orders, shipping, and payments**:
  - `products`, `store_images`, `product_variants`, `orders`, `order_items` live in D1 (`ANALYTICS_DB` binding).
  - `POST /api/v1/store/shipping/rates` quotes USPS, UPS, and FedEx directly (test/sandbox hosts when `ENVIRONMENT=dev`, production hosts otherwise) and signs per-rate shipping quotes (HMAC).
  - `POST /api/v1/store/checkout/session` validates the cart/quote, creates a pending order + reserves stock, and creates a **Stripe Embedded Checkout** session.
  - `POST /api/v1/store/checkout/complete` verifies a completed session with Stripe and marks the order paid.
  - `POST /api/v1/store/stripe/webhook` handles `checkout.session.completed` / `expired` with signature verification.
- **Admin** (`/api/v1/admin/*`): password login issues an HMAC bearer token (12h) used by the dashboard for analytics, product CRUD, image uploads, and order listing.

### `apps/web` — SvelteKit static site

Prerendered static build (`@sveltejs/adapter-static`) deployed to GitHub Pages. Data fetching happens client-side against `PUBLIC_API_BASE`, except articles which are compiled at build time.

#### Routes

| Route | Purpose |
|---|---|
| `/` | Landing page — School of Athens background |
| `/front`, `/back` | Interactive body maps; fetch SVG + entity data, click nodes for info modal |
| `/magic-squares` | Dynamic normal magic squares 3×3–10×10 with planetary colors, Arabic/Greek/Phoenician numerals and letter readings |
| `/articles` | Article index with title search and tag filters |
| `/articles/[slug]` | Prerendered Markdown article pages (`BlogPosting` JSON-LD) |
| `/store` | Catalog from the API |
| `/store/[slug]` | Product detail (client-rendered SPA fallback) with size/stock and add-to-cart |
| `/store/checkout` | Single-page checkout: address → live shipping → locked sections → embedded Stripe payment |
| `/store/order-confirmation` | Stripe return/callback page; verifies session and shows full order details |
| `/refund-policy` | Refund & return policy |
| `/admin` | Admin sign-in (noindex) |
| `/admin/dashboard` | Analytics overview, Products management, Orders list (noindex) |

Other client features live in `src/lib/`: cart persistence (`store/cart.ts`, localStorage), magic-square generation (`magic/`), SEO helper/component (`seo.ts`, `components/Seo.svelte`), analytics escort (`analytics.ts`), and legacy-syntax Svelte components built on bits-ui primitives.

#### Articles (Markdown)

Articles are Markdown files in `apps/web/src/content/articles/` — the repo is the content database. Frontmatter supports `title`, `description`, `date` (`YYYY-MM-DD`), optional `updated`, `slug`, `tags`, `cover`, and `draft`. Files beginning with `_` and drafts are skipped. See `_template.md` for the convention. `lib/articles.ts` parses frontmatter and renders Markdown with `marked` at build time; `/sitemap.xml` is generated at build and includes published articles.

#### SEO / crawler discovery

- Per-page title, description, canonical, Open Graph/Twitter tags, and JSON-LD via `components/Seo.svelte` (Organization site-wide; WebSite, CollectionPage, WebApplication, OnlineStore, Product, BlogPosting, WebPage per route).
- Footer navigation and visible atlas/magic-squares copy provide crawlable links/content.
- `static/robots.txt` blocks `/admin` and points to the generated `/sitemap.xml`; `static/llms.txt` gives AI crawlers a summary, dataset index, and public API links.
- Admin, checkout, and order-confirmation pages carry `noindex`.

### `apps/shared` — source registry

`apps/shared/sources.ts` defines `SOURCE_IDS`, `SourceId`, and `SOURCE_META` (labels and front/back regions). Both apps re-export it so adding a knowledge set is driven by one list.

## Local development

Requires Node (CI uses Node 22) and npm. Each app has its own `node_modules`.

### 1. API

```sh
cd apps/api
npm ci
# create .dev.vars with local secrets (gitignored); ADMIN_EMAIL and ADMIN_PASSWORD are required for admin
npx wrangler d1 migrations apply ANALYTICS_DB --local --env dev
npm run dev          # http://localhost:8787
```

Required local `.dev.vars` admin keys are `ADMIN_EMAIL` and `ADMIN_PASSWORD`; optional keys include `ADMIN_SESSION_SECRET`, `SHIP_FROM_*`, carrier credentials (`USPS_*`, `UPS_*`, `FEDEX_*`), and Stripe test keys (`STRIPE_TEST_*`). `.dev.vars` is gitignored and must never be committed.

### 2. Web

```sh
cd apps/web
npm ci
echo 'PUBLIC_API_BASE=http://localhost:8787' > .env
npm run dev          # http://localhost:5173
```

`PUBLIC_API_BASE` is inlined at build time and required.

### Checks and tests

```sh
# API
cd apps/api
npx tsc -p tsconfig.json
npm run test:unit

# Web
cd apps/web
npm run check        # svelte-check
npm run build        # static output in build/
npm run lint
```

Note: `apps/api/tests/unit/sources.router.spec.ts` has a known pre-existing mock mismatch failure (1 test); the store/shipping/Stripe/admin unit suites pass.

## Data storage

| Store | Contents |
|---|---|
| `apps/api/src/sources/data/**` | Bodymap datasets (TypeScript modules, validated by Zod) |
| D1 `ANALYTICS_DB` | `events` (analytics), `products`, `store_images`, `product_variants`, `orders`, `order_items` |
| `apps/web/src/content/articles/**` | Markdown articles |
| `apps/web/static/**` | Public images, SVG body maps, fonts, robots/llms files |

D1 schema changes are SQL migrations in `apps/api/migrations/`:

- `0001`–`0002` analytics events/visitor sessions
- `0003`–`0006` store catalog, seed data, sale price, variants
- `0007` orders + order items
- `0008` shipping fields on orders
- `0009` Stripe session/payment fields on orders
- `0010` remove legacy static-path seeded product images (images live in D1)

Public routes include `/front`, `/back`, `/magic-squares`, `/articles`, `/store`, `/contact`, and `/refund-policy`.

Apply migrations manually; deploys do not run them:

```sh
cd apps/api
npx wrangler d1 migrations apply ANALYTICS_DB --remote          # production
npx wrangler d1 migrations apply ANALYTICS_DB --remote --env dev # dev
```

## Deployment

GitHub Actions workflows in `.github/workflows/`:

- **Push `dev`** → deploys Worker to the dev environment (`bodymap-api-dev`).
- **Push `master`** → deploys the production Worker (`bodymap-api`) and builds/deploys `apps/web` to GitHub Pages (`https://nousacademy.github.io`).
- **Push `master`** with web changes → **Deploy Web** builds with `PUBLIC_API_BASE` pointing at the production Worker and publishes via GitHub Pages.
- Manual rebuild: `workflow_dispatch` on the Deploy Web workflow.

Environment variables and secrets (see `CLAUDE.md` for the full list):

- **Web build:** `PUBLIC_API_BASE` set in the workflow to the production Worker URL.
- **Worker environments:** `ENVIRONMENT` is `production` on the top-level Worker and `dev` on `[env.dev]`. Stripe keys are mode-specific: `STRIPE_TEST_*` in dev, `STRIPE_PROD_*` in production. Carrier hosts follow `ENVIRONMENT` (test/sandbox in dev, production in prod). Shipping origin (`SHIP_FROM_*`), carrier credentials (`USPS_*`, `UPS_*`, `FEDEX_*`), admin email/password (`ADMIN_EMAIL`, `ADMIN_PASSWORD`), and Stripe/webhook secrets are configured as Worker secrets via `npx wrangler secret put NAME [--env dev]`.

## Common change recipes

**Add a knowledge-set source**
1. Add the dataset module under `apps/api/src/sources/data/front/` or `back/`.
2. Add its id/label/regions to `apps/shared/sources.ts`.
3. Add a lazy loader to `DATASET_LOADERS` in `apps/api/src/sources/registry.ts`.
4. Ensure the SVG uses class names matching entity ids for clickable hotspots.

**Add an article**
1. Copy `apps/web/src/content/articles/_template.md` to `YYYY-MM-DD-slug.md` (or set an explicit `slug`).
2. Fill frontmatter; add images under `apps/web/static/img/articles/`; remove `draft: true`.
3. Commit and push to `master` — the build prerenders `/articles/<slug>` and updates `/sitemap.xml`.

**Change the catalog/products**
Use `/admin` (or the admin API) — changes live in D1 immediately; no web rebuild required for product data.

For detailed architecture notes, env vars, and gotchas, see [`CLAUDE.md`](CLAUDE.md).
