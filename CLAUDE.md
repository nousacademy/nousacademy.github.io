# CLAUDE.md

Guidance for working in this repository (`nousacademy/nousacademy.github.io`).
Default branch: `master`. Active development happens on `dev`.

## What this is

A monorepo of **two independent npm apps**. There is no root `package.json` and no
workspace tooling — install, run, and deploy each app from its own directory.

| | `apps/api` | `apps/web` |
|---|---|---|
| Role | JSON API for symbolic-anatomy "bodymap" datasets | SvelteKit site rendering an anatomical SVG wired to that data |
| Runtime | Cloudflare Workers (`wrangler dev`, port 8787) | SvelteKit / Vite dev server (port 5173) |
| Language | TypeScript (ESM), Zod | TypeScript, Svelte components |
| Tests | Vitest (unit + HTTP integration) | none (use `npm run check` / manual) |
| Deployed by | GitHub Actions → Cloudflare Workers | GitHub Actions → GitHub Pages (static) |

Data flow: dataset modules → `makeSource` (Zod validation + lookup map) → registry
cache → routers → JSON. The web app fetches a collection, builds an id → entity map,
and attaches click handlers to SVG elements whose **class names match entity ids**.

```
apps/
├── shared/sources.ts         SOURCE_IDS / SourceId / SOURCE_META (single source of truth)
├── api/                     Cloudflare Worker
│   ├── src/
│   │   ├── index.ts         entrypoint + manual router + central CORS
│   │   ├── router/          bodymap.ts, sources.ts, analytics.ts, admin.ts, store.ts
│   │   ├── schema/          bodymap.zod.ts, analytics.zod.ts, store.zod.ts, bodymap.ts (STALE)
│   │   ├── store/products.ts  D1 product/image/variant queries + serializers
│   │   ├── store/orders.ts    order validation, stock reservation, D1 order queries/payment
│   │   ├── store/orderFlow.ts quote validation + order creation shared by checkout routes
│   │   ├── store/stripe.ts    Stripe Checkout Session client + webhook signature verify
│   │   ├── shipping/          carrier config/normalization, quote HMAC, rates orchestrator,
│   │   │                      carriers/{usps,ups,fedex}.ts
│   │   ├── types/d1.ts      minimal D1 binding types
│   │   ├── utils/adminAuth.ts  HMAC admin tokens + password check
│   │   ├── sources/
│   │   │   ├── constants.ts re-exports apps/shared/sources.ts
│   │   │   ├── registry.ts  lazy loaders + cache
│   │   │   ├── types.ts     SourceModule
│   │   │   ├── utils/makeSource.ts
│   │   │   └── data/        types.ts (BodymapDataset)
│   │   │                    front/  all 18 front datasets, TAGS.md, e.g.
│   │   │                    sefer_yetzirah.ts,
│   │   │                    phaedrus.ts, egyptian_book_of_the_dead.ts
│   │   │                    (id book_of_the_dead), neoplatonism.ts
│   │   │                    (id neoplatonism_microcosm)
│   │   │                    back/   qigong.ts, phaedrus.ts, neoplatonism.ts,
│   │   │                    egyptian_book_of_the_dead.ts, tibetan_book_of_the_dead.ts,
│   │   │                    vedic.ts, hekhalot.ts, sefer_yetzirah.ts
│   │   │                    (back-view entities combined with their front dataset)
│   │   │                    head/   all 18 head datasets (head-region nodes moved out
│   │   │                    of front; combined with front/back as the head view)
│   │   │                    subtle/ all 18 subtle datasets (the head/diaphragm/torso
│   │   │                    region entities moved out of front; regions only)
│   │   └── utils/           http.ts, errors.ts, cors.ts, path.ts, lookups.ts
│   ├── migrations/          0001_create_events.sql, 0002_add_visitor_session.sql (analytics);
│   │                        0003_create_store.sql, 0004_seed_store.sql, 0005_add_sale_price.sql,
│   │                        0006_create_variants.sql, 0007_create_orders.sql,
│   │                        0008_add_order_shipping.sql, 0009_add_order_payment.sql,
│   │                        0010_remove_static_seeded_images.sql,
│   │                        0011_add_interaction_fields.sql,
│   │                        0012_add_entity_fields.sql,
│   │                        0013_add_attribution_and_interaction_fields.sql,
│   │                        0014_add_product_status.sql,
│   │                        0015_add_order_fulfillment.sql,
│   │                        0016_add_bot_and_internal_flags.sql
│   │                        (catalog/orders/analytics)
│   ├── tests/               unit/, integration/, test-utils/
│   ├── wrangler.toml        name=bodymap-api
│   ├── tsconfig.json        typecheck; includes src + ../shared
│   └── vitest.config.ts
└── web/                     SvelteKit app
    ├── src/
    │   ├── routes/          +layout.(svelte|ts), +page.svelte, front/, back/,
    │   │                    magic/squares/, magic/cube/, magic-squares/ (redirect), store/, store/[slug]/, store/checkout/,
    │   │                    admin/, admin/dashboard/
    │   └── lib/
    │       ├── api/         bodymap.ts (PUBLIC_API_BASE client)
    │       ├── analytics.ts escort()/escortBatch() → Worker
    │       ├── bodymap/     helpers.ts, svg.ts (wireSvg/resetSvg)
    │       ├── components/  InfoModal.svelte, bodymap/, header/, sidebar/, store/
    │       ├── constants/   sources.ts re-exports the shared registry
    │       ├── magic/       letters.ts (numeral maps), squares.ts (magic-square generation)
    │       ├── stores/      bodymap.ts (source id), ui.ts (mobile drawer)
    │       ├── admin/       auth.ts (session token), api.ts (admin + analytics clients)
    │       ├── store/       api.ts (storefront fetch/format), cart.ts (localStorage cart), types.ts
    │       ├── styles/      bodymap.css
    │       └── types/       bodymap.ts, sources.ts
    ├── static/svg/          human-body-front.svg (class names are the API contract),
    │                        subtle-body.svg (Subtle view), human-head-anatomy.svg
    ├── static/img/          main/ site images (i-exist.jpg, school-of-athens-hall.jpg,
    │                        hermes-themis-zeus-athena.jpeg, hermes-with-package.jpeg);
    │                        preview/ article preview/OG images; articles/ article-page images
    └── vite.config.ts       dev proxy /api → :8787; fs.allow for apps/shared;
                             ssr.noExternal for bits-ui
```

---

## apps/api — Cloudflare Worker

**Stack:** Cloudflare Workers, Wrangler 4.173.1, TypeScript ESM, Zod 4, Vitest 2.
No web framework — `src/index.ts` dispatches manually.

### Endpoints

| Method | Path | Behaviour |
|---|---|---|
| GET | `/api/health` | `{ "ok": true }` |
| GET | `/api/v1/sources[?region=front\|back\|head\|subtle]` | `{ sources: [{ id, label, regions, regionStats }] }`. Without `region`, lists every source and stats for all its regions. With `region`, lists only sources available in that view, scopes each item's `regions` to the requested view and returns stats for that region only. Invalid region → `400 invalid_param` (`allowed: ["front","back","head","subtle"]`). Sends `ETag`, answers `304` when `If-None-Match` matches; `Cache-Control: public, max-age=0, s-maxage=3600` |
| GET | `/api/v1/bodymap?source=<id>[&region=front\|back\|head\|subtle]` | `BodymapCollection`. `source` required. Every source combines `front/`, optional `back/`, `head/`, and `subtle/` datasets; entities carry a `view` (`front`, `back`, `head`, or `subtle`) and `region` returns only that view; without `region` all entities are returned. Head-region nodes live in `data/head/<file>.ts`; all region entities (`head`, `diaphragm`, `torso`) live in `data/subtle/<file>.ts`, so front returns nodes only and subtle returns regions only. Sends `ETag` + `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400`; answers `304` when `If-None-Match` matches. |
| GET | `/api/v1/bodymap/entities/:id?source=<id>` | Single entity with the same `ETag`/`Cache-Control`/`304` behavior; `404` `not_found` if the id is unknown; `source` required |
| POST | `/api/v1/contact` | Public contact form. Body `{ name, email, subject, message }` validated by `ContactSchema`. Forwards the message via Resend (`RESEND_API_KEY`) to `CONTACT_TO_EMAIL` (default `shuffling-skimpily30@bravealias.com`) from `CONTACT_FROM_EMAIL` (default `Nous Academy <onboarding@resend.dev>`), with `reply_to` set to the sender. Returns `202 { ok: true, id }`; `502 service_unavailable` if Resend fails, `503` if `RESEND_API_KEY` is unset. |
| POST | `/api/v1/psychopompos` | Analytics ingest. Body: one event `{ event, path?, product_slug?, price?, button?, viewport_width?, referrer_host?, visitor_id?, session_id?, source_id?, entity_id?, entity_type?, entity_title?, internal?, ... }` or `{ events: [...] }` (1–20); validated by `TrackPayloadSchema`. Inserts into D1 `events` (ts, `request.cf.country`, `is_bot` from the request User-Agent, and `is_internal` from `internal`) and returns `202 { ok: true, stored }`. If no `ANALYTICS_DB` binding is present it accepts and drops (`stored: 0`). |
| GET | `/api/v1/psychopompos/events` | Escaped events, newest first. Query: `event`, `product_slug`, `visitor_id`, `visitor_prefix`, `session_id`, `source_id`, `entity_id`, `since`/`from`, `to`/`until`, `path`, `referrer`, `device`, `q`, `sort`, `limit` (1–500, default 100), `offset`, `exclude_admin`, `exclude_bots`, `include_heartbeat`. Heartbeats are hidden unless an event is requested or `include_heartbeat=1`. `exclude_admin=1` hides `/admin` and `is_internal` rows; `exclude_bots=1` hides `is_bot` rows. Rows include analytics fields plus `is_bot`/`is_internal`. Returns `{ events, total, limit, offset }`. `503 service_unavailable` when `ANALYTICS_DB` is unbound. |
| GET | `/api/v1/psychopompos/summary` | Counts: `{ total, days, uniqueVisitors, sessions, avgSessionDurationMs, avgPagesPerSession, bounceRate, newVsReturning: { new, returning }, byEvent, byProduct, byPath, byCountry, byReferrer, byButton, byEntity, byUtm, byLanding, byScrollDepth, byDevice, byViewport, byDay }`; optional `days` (1–365), `from`/`to` (ISO, `to` exclusive), `tz_offset` (minutes, -840..840) for local-day grouping, segment filters (`path`, `referrer`, `device`), `exclude_admin`, and `exclude_bots`. Heartbeats are excluded from event totals/breakdowns but included in session duration; a bounce is a single-pageview session under 10s. Pageview-based breakdowns (`byPath`, `byReferrer`, `byLanding`, `byDevice`, `byViewport`) use pageviews as their denominator; `byLanding` includes null/unknown rows. `byScrollDepth` aggregates `article_scroll` depths. `503 service_unavailable` without a binding. |
| POST | `/api/v1/admin/login` | `{ email, password }` → `{ token, expiresAt }` (HMAC token, 12h). Email is matched case-insensitively against `ADMIN_EMAIL`; `401 unauthorized` on bad credentials; `503 service_unavailable` if `ADMIN_EMAIL` or `ADMIN_PASSWORD` secret is unset. |
| GET/POST | `/api/v1/admin/products` | Bearer-protected. List all products across active/draft/archived statuses (each decorated with `stripeSyncStatus`: `dynamic`, `inactive`, or `not_configured`) / create one (`ProductCreateSchema` includes `status`; `409 conflict` on duplicate slug). |
| GET/PUT/DELETE | `/api/v1/admin/products/:slug` | Bearer-protected. Read, update (`ProductUpdateSchema`, slug immutable) or delete a product (also deletes its images). |
| GET | `/api/v1/admin/product-stats` | Bearer-protected. Per-product lifetime `{ views, addToCarts, orders }` from analytics events and paid orders. |
| POST | `/api/v1/admin/products/:slug/duplicate` | Bearer-protected. Duplicates a product as a draft with a unique `-copy` slug, copying variants and images. |
| POST | `/api/v1/admin/products/:slug/images` | Bearer-protected. Upload `{ dataBase64, contentType, alt? }` (jpeg/png/webp, ≤ 1.2 MB decoded); returns `{ id, url, alt }` (`201`). |
| POST | `/api/v1/admin/products/:slug/images/:id/default` | Bearer-protected. Promotes the image to position 0 (default/cover), renumbering the rest; returns the updated product. |
| DELETE | `/api/v1/admin/images/:id` | Bearer-protected. Delete a product image. |
| GET | `/api/v1/admin/orders` | Bearer-protected. List recent orders (newest first, up to 500) with customer/shipping details, line items, Stripe IDs, status, and tracking/fulfillment fields. |
| POST | `/api/v1/admin/orders/:id/fulfill` | Bearer-protected. Marks a `paid` or `fulfilled` order shipped: body `{ trackingNumber? }` (`FulfillOrderSchema`), sets status `fulfilled`, `tracking_number` and `fulfilled_at`. Returns the updated order; `404 not_found` if missing, `409 conflict` if not paid/fulfilled. |
| GET | `/api/v1/store/products` | Public catalog list `{ products }` (active products only) (D1 `products` + `store_images`; product images are stored in D1 and served via `/api/v1/store/images/:id`). |
| GET | `/api/v1/store/products/:slug` | Public single product (404 `not_found` if missing or not active). |
| POST | `/api/v1/store/shipping/rates` | Public live rate shop. Body `{ address: { name?, addressLine1, addressLine2?, city, region?, postalCode, country }, items: [{ slug, quantity }] }` validated by `ShippingRateRequestSchema`. Quotes USPS, UPS and FedEx in parallel, returns `{ rates: [{ id, carrier, carrierName, serviceCode, serviceName, amountCents, currency, transitDays, estimatedDelivery, quoteToken }], unavailable: [{ carrier, carrierName, message }], package, destination, origin }` sorted cheapest first. Each rate carries an HMAC-signed `quoteToken` (30 min) used to price orders. Invalid country/weight → `400 invalid_param`; per-carrier failures/unconfigured carriers appear in `unavailable` and do not fail the request. |
| POST | `/api/v1/store/orders` | Direct order placement (no payment): `{ customer, notes?, items: [{ slug, variantId?, quantity }], shippingQuote? }` validated by `OrderCreateSchema`. Re-prices from the catalog, verifies sizes/stock, validates the optional signed shipping quote (must match destination postal/country and package weight), reserves variant stock, inserts `orders` + `order_items`, returns `201` with the order (`orderNumber`, subtotal, shipping, total, items). Total = subtotal + shipping. Stale stock/missing size/product → `409 conflict` with a user-facing message; invalid payload/quote → `400 invalid_param`. |
| POST | `/api/v1/store/checkout/session` | Public embedded-payment checkout: same body as `/orders`. Validates/re-prices/reserves stock + creates a pending order, then creates a Stripe Checkout Session (`ui_mode=embedded_page`, `redirect_on_completion=if_required`, card only, line items = order items + shipping line, `return_url=<web origin>/store/order-confirmation?session_id={CHECKOUT_SESSION_ID}`) and returns `201 { clientSecret, sessionId, publishableKey, orderId, orderNumber }`. Requires mode-specific Stripe keys (`STRIPE_TEST_SECRET_KEY` + `STRIPE_TEST_PUBLISHABLE_KEY` in dev, `STRIPE_PROD_SECRET_KEY` + `STRIPE_PROD_PUBLISHABLE_KEY` otherwise); rolls back the pending order/stock if Stripe fails. |
| POST | `/api/v1/store/checkout/complete` | Body `{ sessionId }`. Retrieves the Stripe Checkout Session server-side, requires `status=complete` + `payment_status=paid` (else `409 conflict`), marks the order `paid` with `paid_at`/`stripe_payment_intent_id`, returns `{ order }`. |
| POST | `/api/v1/store/stripe/webhook` | Stripe webhook endpoint. Verifies `Stripe-Signature` with mode-specific webhook secret (`STRIPE_TEST_WEBHOOK_SECRET` in dev, `STRIPE_PROD_WEBHOOK_SECRET` otherwise); `checkout.session.completed` / `async_payment_succeeded` (paid) marks order paid; `checkout.session.expired` cancels a pending order and restores variant stock. `503` if webhook secret unset. |
| GET | `/api/v1/store/images/:id` | Serves uploaded image bytes from D1 with `content-type` and immutable cache headers. |
| OPTIONS | any | `204` with CORS headers |
| * | anything else | `404` `route_not_found` |

Every response passes through `applyCors` in `src/index.ts`. Errors use the uniform shape
from `src/utils/errors.ts`:

```json
{ "error": { "code": "missing_param | invalid_param | not_found | route_not_found | internal_error | service_unavailable", "message": "...", "...": "extra fields" } }
```

Use the helpers in `src/utils/http.ts` (`missingParam`, `invalidParam`, `notFoundEntity`,
`routeNotFound`, `json`) rather than constructing responses by hand. Top-level
`try/catch` converts thrown errors into `500 internal_error`.

### Store API & admin auth

Product data lives in D1 (same `ANALYTICS_DB` binding): `products` + `store_images`
(migration 0003, seeded with the original two items by 0004). Pricing: `priceCents` is
the regular/original price and `salePriceCents` (nullable, migration 0005) an optional
discount that must be lower than it; storefronts show the sale price with the original
struck through, or just the regular price when no sale is set. Sizes/stock live in
`product_variants` (migration 0006: id, product_slug, label, stock, position); product
create/update payloads carry a `variants` array (ids kept for existing rows, new rows
get UUIDs, omitted ids are deleted; labels must be unique). Products with no variants
remain single-option items with no stock cap. Orders live in `orders` + `order_items`
(migration 0007: order number, customer/shipping fields, notes, subtotal/total cents,
status default `pending`, line items with name/size/unit price snapshot). Migration
0008 adds `shipping_cents`, `shipping_carrier`, `shipping_service_code` and
`shipping_service` to `orders`; 0009 adds `stripe_session_id`,
`stripe_payment_intent_id` and `paid_at`; 0014 adds product `status` (`active` default,
`draft`, `archived`); 0015 adds `tracking_number` and `fulfilled_at` to `orders`.
Placing an order recomputes prices from
`products`/`product_variants`, checks stock, decrements variant stock conditionally
(compensating rollback on failure) and stores the order. Payments use **Stripe Embedded
Checkout** (`apps/api/src/store/stripe.ts`): a pending order + stock reservation is
created first, then a Checkout Session (`ui_mode=embedded_page`, card only,
`redirect_on_completion=if_required`, `return_url=<web base>/store/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
`Stripe-Version` defaults to `2026-11-18.endive` or `STRIPE_API_VERSION`); the browser
mounts it via Stripe.js `stripe.createEmbeddedCheckoutPage` on the same checkout page.
`webBaseUrl(env)` uses `WEB_BASE_URL` if set, else `http://localhost:5173` when
`ENVIRONMENT=dev`, else `https://nousacademy.github.io`. On completion the client
navigates to `/store/order-confirmation?session_id=...`; that page calls
`/checkout/complete` (server verifies the session with Stripe and marks the order
`paid`) and renders full order details. The webhook handles
`checkout.session.completed`/expired for reliability. Stripe keys are mode-specific:
when `ENVIRONMENT=dev` the Worker reads `STRIPE_TEST_SECRET_KEY`,
`STRIPE_TEST_PUBLISHABLE_KEY`, `STRIPE_TEST_WEBHOOK_SECRET`; production/other envs
read `STRIPE_PROD_SECRET_KEY`, `STRIPE_PROD_PUBLISHABLE_KEY`,
`STRIPE_PROD_WEBHOOK_SECRET` (no cross-mode fallback). Shared optional env:
`STRIPE_API_VERSION`, `WEB_BASE_URL`. If keys are unset, `/checkout/session`
returns `503 service_unavailable` and the payment section shows that message. Product
images are stored as base64 in `store_images.data_base64` and served from
`/api/v1/store/images/:id` (migration 0010 removed the legacy static-path seed rows;
fresh databases need product images uploaded via the admin dashboard). Admin
routes require `Authorization: Bearer <token>` from `POST /api/v1/admin/login`; the
token is HMAC-SHA256 signed (`ADMIN_SESSION_SECRET` or `ADMIN_PASSWORD`) and expires in
12h. Set both `ADMIN_EMAIL` and `ADMIN_PASSWORD` as Worker secrets
(`npx wrangler secret put ADMIN_EMAIL`, `npx wrangler secret put ADMIN_PASSWORD`, and
with `--env dev`); local dev reads `apps/api/.dev.vars` (gitignored).

Automatic web deploys: product mutations in the admin API call `triggerWebDeploy`
(`src/store/webDeploy.ts`), which dispatches `.github/workflows/deploy-web.yml` via
GitHub's workflow_dispatch API. Set `GITHUB_DISPATCH_TOKEN` as a Worker secret (a
fine-grained PAT with Actions write access to the repo; set it on the production worker)
and optionally `GITHUB_DISPATCH_REPO` (default `nousacademy/nousacademy.github.io`),
`GITHUB_DISPATCH_WORKFLOW` (default `deploy-web.yml`), and `GITHUB_DISPATCH_REF`
(default `master`). The call is best-effort: admin saves succeed even if the token is
unset or GitHub fails.

### Shipping rates

Direct carrier API integrations live in `apps/api/src/shipping/` (no aggregator):
USPS Domestic Prices v3 (`POST https://apis.usps.com/prices/v3/total-rates/search`,
OAuth at `/oauth2/v3/token`; US TEM host when sandbox), UPS Rating API
(`POST https://onlinetools.ups.com/api/rating/v2409/Shop`, OAuth Basic at
`/security/v1/oauth/token`), and FedEx Rates & Transit Times
(`POST https://apis.fedex.com/rate/v1/rates/quotes`, OAuth at `/oauth/token`). Tokens are
cached in isolate memory and refreshed on 401.

Env configuration (Worker secrets/vars or `.dev.vars`):
- Origin: `SHIP_FROM_NAME` (default `Nous Academy`), `SHIP_FROM_LINE1`, `SHIP_FROM_CITY`,
  `SHIP_FROM_STATE`, `SHIP_FROM_POSTAL_CODE`, `SHIP_FROM_COUNTRY` (default `US`).
  USPS needs the origin ZIP; UPS/FedEx need the full origin address.
- Package defaults: `SHIP_ITEM_WEIGHT_OZ` (default `16` = 1 lb per item; total qty × this),
  `SHIP_PACKAGE_LENGTH_IN` / `WIDTH_IN` / `HEIGHT_IN` (default `12 × 9 × 1`).
- Carrier creds: `USPS_CLIENT_ID`, `USPS_CLIENT_SECRET`, optional `USPS_PRICE_TYPE`
  (`RETAIL` default, or `COMMERCIAL`), `USPS_ACCOUNT_NUMBER`, `USPS_ACCOUNT_TYPE`;
  `UPS_CLIENT_ID`, `UPS_CLIENT_SECRET`, `UPS_ACCOUNT_NUMBER`;
  `FEDEX_CLIENT_ID`, `FEDEX_CLIENT_SECRET`, `FEDEX_ACCOUNT_NUMBER`.
- Carrier hosts follow `ENVIRONMENT`: when `ENVIRONMENT=dev` (local `wrangler dev
  --env dev` and the dev Worker) all carriers use their test/sandbox hosts (USPS TEM
  `apis-tem.usps.com`, UPS CIE `wwwcie.ups.com`, FedEx sandbox `apis-sandbox.fedex.com`);
  production/any other value uses the production hosts (`apis.usps.com`,
  `onlinetools.ups.com`, `apis.fedex.com`). Use sandbox credentials in dev and live
  credentials in production. FedEx rate calls time out at 15s and retry once on
  transient 429/502/503/504 responses/timeouts (sandbox is often slow/flaky). USPS
  results prefer standard weight-based "Single-piece" rates over flat-rate boxes/envelopes.
- Quote signing uses `SHIPPING_QUOTE_SECRET`, falling back to `ADMIN_SESSION_SECRET`
  then `ADMIN_PASSWORD`; if none is set rates return `quoteToken: null` and checkout
  cannot place an order.

Carriers are called in parallel; a missing/failing carrier returns a message in
`unavailable` while other rates still display. Destination country names are mapped to
ISO-2 codes (unknown country → 400) and US state names to 2-letter codes. Quotes expire
after 30 minutes and are bound to destination postal/country + package weight; the order
endpoint verifies the token and prices shipping server-side.

### Sources pipeline

- `apps/shared/sources.ts` is the **single source of truth** for source ids: it exports
  `SOURCE_IDS`, the `SourceId` type, and `SOURCE_META` (label + regions used by
  `/sources`). The API re-exports it via `src/sources/constants.ts`; the web re-exports
  it via `$lib/constants/sources`. `SourceIdSchema` is derived from `SOURCE_IDS`, and
  `DATASET_LOADERS` is typed `Record<SourceId, …>`, so adding an id without a loader is
  a compile error.
- `src/sources/registry.ts` holds `DATASET_LOADERS` (lazy `import()` per source) and an
  in-isolate `Map` cache of built modules. Adding a source means updating
  `apps/shared/sources.ts` (id + meta), the loader, and adding the dataset file.
- The web dropdown is **seeded from `SOURCE_META`** (so every source is listed even if
  the API is unreachable) and refreshed from `/api/v1/sources`. The Header syncs the
  selected `?source=` into the `bodymapSource` store (client-only, validated against
  `SOURCE_IDS`) so the map reloads.
- `makeSource(dataset)` (in `utils/makeSource.ts`) Zod-validates entities, rejects
  duplicate ids, rejects `region.contains` references to unknown ids, and builds the
  `byId` map. Validation runs once, on first load of that source. Combined sources tag
  each entity with `view` (`front`/`back`/`head`/`subtle`) in the registry;
  `getCollection(region)` filters on it, so bodymap responses and `/sources` regionStats
  are per-view.
- Datasets live in `src/sources/data/front/*.ts`, `data/back/*.ts`, `data/head/*.ts`,
  and `data/subtle/*.ts` and export a `BodymapDataset` (`{ id, label, font?, entities }`).
  Every source has a head dataset (`head/<same-file>.ts`, exporting `headDataset`) with
  the nodes that belonged to the front `head` region's `contains`, and a subtle dataset
  (`subtle/<same-file>.ts`, exporting `subtleDataset`) with all region entities
  (`head`, `diaphragm`, `torso`). Front datasets now contain nodes only. Every source's
  `SOURCE_META.regions` includes `'front'`, `'head'`, `'subtle'`, and (for eight
  sources) `'back'`. The registry loader always combines front + head + subtle and
  includes back when it exists. Entity ids must stay unique across the combined set; the
  moved regions' `contains` still reference their nodes across front/head, which
  validates against the combined dataset.
  The nineteen ids: `sefer_yetzirah`, `hekhalot`, `phaedrus`, `plato_republic`, `homer_odyssey`, `orphic`,
  `dionysian`, `eleusinian`, `egyptian_book_of_the_dead`, `tibetan_book_of_the_dead`,
  `qigong`, `plutarch_isis_osiris`, `neoplatonism`, `mysteries_of_isis`,
  `pythagoreanism_harmony`, `mithraism_mysteries`, `gnosticism_pleroma_kenoma`, `vedic`, `qumran_zodiac`.
- The tag vocabulary (683 distinct `key:value` tags across 366 entities, free-form, rendered as UI pills) is
  documented in **`src/sources/data/front/TAGS.md`** — update it when changing tags.
- **`src/schema/bodymap.ts` is stale** (it still lists source id `'odyssey'`). Do not
  import it; use `src/schema/bodymap.zod.ts`.
- `src/sources/utils/validate.ts` is empty.

### CORS

The allowlist is **environment-dependent** (`src/utils/cors.ts`), driven by the
`ENVIRONMENT` var in `wrangler.toml`:

- production (`[vars] ENVIRONMENT = "production"`): only
  `https://nousacademy.github.io`
- dev (`[env.dev.vars] ENVIRONMENT = "dev"`, and local `wrangler dev --env dev`): adds
  `http://localhost:5173` and `http://127.0.0.1:5173`

An unknown/missing environment falls back to the production list. Unknown origins get no
`Access-Control-Allow-Origin`. `src/index.ts` passes `env.ENVIRONMENT` into `applyCors`.
Note `src/utils/http.ts`'s local `json()` sets `Access-Control-Allow-Origin: *`, but
`applyCors` rewrites it for non-allowlisted origins — do not rely on the permissive
value.

### Config / deploy

- `wrangler.toml`: top-level `name = "bodymap-api"` is **production**; the
  `[env.dev]` block declares **`bodymap-api-dev`**. `main = "src/index.ts"`,
  `compatibility_date = "2026-01-01"`, observability + invocation logs enabled.
- `.github/workflows/deploy-worker-dev.yml` — pushes to **dev** run
  `wrangler deploy --env dev` → `bodymap-api-dev`.
- `.github/workflows/deploy-worker.yml` — pushes to **master** run `wrangler deploy`
  → `bodymap-api` (production).
- Worker URLs:
  - prod: `https://bodymap-api.alex-elkan5-6b9.workers.dev`
  - dev: `https://bodymap-api-dev.alex-elkan5-6b9.workers.dev`
- Both workflows need `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets.
- **Admin secrets:** both workers need `ADMIN_EMAIL` and `ADMIN_PASSWORD` (and optionally
  `ADMIN_SESSION_SECRET`): `npx wrangler secret put ADMIN_EMAIL [--env dev]` and
  `npx wrangler secret put ADMIN_PASSWORD [--env dev]`.
- **Order notifications:** when an order transitions to `paid` (via `/checkout/complete` or the Stripe webhook), the Worker sends a best-effort Resend email to `ORDER_NOTIFY_EMAIL` (falls back to `CONTACT_TO_EMAIL`, default `shuffling-skimpily30@bravealias.com`) with `reply_to` set to the customer's email. Duplicate complete/webhook calls don't send twice because `markOrderPaid` only updates orders not already `paid`.
- **Contact form:** both workers need `RESEND_API_KEY` (`npx wrangler secret put
  RESEND_API_KEY [--env dev]`). Optional `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL`
  override the default recipient and sender; `CONTACT_FROM_EMAIL` must use a Resend-verified
  sender/domain (the default `onboarding@resend.dev` is for Resend account testing).
- **D1 analytics binding:** `wrangler.toml` binds `ANALYTICS_DB` for prod and dev,
  with placeholder `database_id`s. Create the databases once and replace the IDs:
  `npx wrangler d1 create bodymap-analytics` and
  `npx wrangler d1 create bodymap-analytics-dev`; then apply
  `migrations/0001_create_events.sql` with
  `npx wrangler d1 migrations apply ANALYTICS_DB --remote [--env dev]`
  (`--local` for local dev). Deploys do not run migrations; currently 0001–0016
  exist (prod/dev D1 need 0014–0016 applied when deployed; older pending ones too
  when skipping releases).
- The web production build (`PUBLIC_API_BASE`) targets the **prod** worker; local dev
  uses `http://localhost:8787` (`wrangler dev`), which runs the current working copy.

### Commands (from `apps/api`)

```sh
npm ci
npm run dev            # wrangler dev --env dev --port 8787
npm run dev:remote     # runs against Cloudflare's remote runtime
npm run deploy         # wrangler deploy
npx tsc -p tsconfig.json  # typecheck (includes apps/shared)
npm run test:unit      # vitest run tests/unit
npm run test:integration  # hardcoded to the deployed dev worker URL
npm test               # vitest run (ALL tests — needs TEST_BASE_URL, see below)
```

Tests:

- Unit specs cover `makeSource`, `router/sources.ts` (registry mocked) and
  `router/analytics.ts` (D1 mocked).
  **Known pre-existing failure:** `tests/unit/sources.router.spec.ts` mocks the registry
  without `loadSourceById`, which `handleSources` now calls, so all sources are skipped
  and 1 test fails. 10/11 pass.
- Integration specs read `TEST_BASE_URL`. The `test:integration` script hardcodes the
  deployed worker, overriding any env you pass. To test the local worker, run:
  `TEST_BASE_URL=http://localhost:8787 npx vitest run tests/integration`

---

## apps/web — SvelteKit

**Stack:** SvelteKit 2.70, Vite 5.4, Svelte 5.60, TypeScript strict, Prettier +
ESLint. UI primitives come from **bits-ui 2** (headless Svelte 5 components).
Components are written in **legacy Svelte 4 syntax** (`export let`, `$:`, `on:click`,
writable stores); consuming runes-based libraries like bits-ui from legacy components
is supported — keep new components in that style rather than mixing runes.

`vite.config.ts` sets `ssr.noExternal: ['bits-ui']` because bits-ui ships raw `.svelte`
modules; without it SSR fails with `ERR_UNKNOWN_FILE_EXTENSION`. Keep that setting when
importing other `.svelte`-shipping packages.

### Routes

- `/` (`src/routes/+page.svelte`) — the landing page: a full-bleed
  `/img/main/school-of-athens-hall.jpg` background (optimized JPEG, ~426 KB) filling the
  area between the white header and footer. No bodymap runs here; `/human-body` hosts the atlas.
- `/human-body` (`src/routes/human-body/+page.svelte`) — overview hub listing the Front,
  Back, Head, and Subtle views.
- `/human-body/subtle` (`src/routes/human-body/subtle/+page.svelte`) — `<SubtleView>` on
  `/svg/subtle-body.svg`, with `SourceSelect`, `?source=`-driven reload, list view, and
  `InfoModal`. It requests `region=subtle` and renders only the region entities
  (`head`, `diaphragm`, `torso`) over the golden silhouette. The SVG keeps the same
  832×1248 frame and transparent region hit rects at the same positions the front body
  used (head 0–250, diaphragm 250–370, torso 370–1248); those rects were removed from
  `human-body-front.svg`.
- `/human-body/head` (`src/routes/human-body/head/+page.svelte`) — `<HeadView>` on
  `/svg/human-head-anatomy.svg` with the shared `SourceSelect` dropdown and
  `?source=`-driven reload. Head datasets supply the head/face nodes for every source
  (ears, eyes, brows, nostrils, mouth, brain regions, throat); the SVG includes hotspots
  for all 14 head entity ids (`left/right_eye`, `left/right_ear`, `left/right_eyebrow`,
  `left/right_nostril`, `mouth`, `eyes`, `brain`, `left_brain`, `right_brain`, `throat`).
- `/human-body/front` (`src/routes/human-body/front/+page.svelte`) — the front bodymap via `<BodymapView>` +
  `bindBodymapSvg`. There is no `+page.ts`; the old (unused) load was removed so the
  route can be prerendered. The front SVG has a `viewBox` and a transparent canvas
  fill, so it scales on narrow screens (the body figure no longer has a white page
  background).
- `/human-body/back` (`src/routes/human-body/back/+page.svelte`) — `<BodymapView svgPath="/svg/human-body-back.svg"
  region="back" />`, same store-driven reload and dropdown. Caveat:
  `static/svg/human-body-back.svg` is currently a single raster `<image>` with **no
  vector paths or class names**, so it renders but has zero hotspots until it is
  replaced with a vector SVG whose classes match entity ids (like the front asset).
- `/human-body/ront` (`src/routes/human-body/ront/+page.svelte`) and `/ront`
  (`src/routes/ront/+page.svelte`) — noindex client redirects to `/human-body/front`
  preserving query/hash (typo redirects); static `ront/index.html` and
  `human-body/ront/index.html` cover trailing-slash variants. `/articles/threshold-of-identity`
  similarly redirects to `/articles/the-head-region-across-ancient-traditions`.
- `/contact` (`src/routes/contact/+page.svelte`) — prerendered contact page with a
  name/email/title/message form that POSTs to `POST /api/v1/contact` (Worker forwards via
  Resend to `CONTACT_TO_EMAIL`, default `shuffling-skimpily30@bravealias.com`) and shows a
  prominent "Message sent" confirmation state. Linked from the footer only;
  included in the sitemap.
- `/magic/squares` (`src/routes/magic/squares/+page.svelte`; legacy `/magic-squares` is a noindex redirect) — dynamic normal magic
  square for odd/even orders 3–10, generated by `lib/magic/squares.ts` (Delphic/Siamese —
  vertically flipped so 3×3 is the classic Lo Shu 4 9 2 / 3 5 7 / 8 1 6 — doubly even
  complement, Strachey for 6 and 10). The grid size is chosen with a **bits-ui Select**
  (3×3…10×10). Each cell shows its numeral in the selected system — Arabic numerals by
  default, or the Proto-Canaanite or Greek letter value (Unicode has no Proto-Canaanite
  block, so it uses the conventional codepoints with the self-hosted Proto-Sianitic
  WOFF2 in `static/fonts/`).
  The grid renders as one square (no cell borders) tinted by planetary
  correspondence: 3 Saturn black, 4 Jupiter violet, 5 Mars crimson, 6 Sun gold,
  7 Venus green, 8 Mercury a quicksilver silver/gold gradient, 9 Moon silver,
  10 Earth black; light squares switch the bold glyphs to dark ink via `--ms-ink`.
  `lib/magic/letters.ts` provides `numeralForNumber` (composite numerals, e.g. 81 → 𐤐𐤀 /
  ΠΑ); Greek uses the capital Ionian/Milesian 27-letter set. The subtitle repeats the
  selected system for the grid order and magic constant. On this route the header
  swaps its Knowledge-set select for the **Numerals** select (`LetterSelect.svelte`,
  `?letters=arabic|proto-sianitic|greek`, default `arabic`). Greek letters with
  Cratylus data (`GREEK_LETTER_MEANINGS`) and Proto-Canaanite letters with data
  (`PROTO_CANAANITE_LETTER_MEANINGS`) are buttons in the grid; clicking one opens
  `InfoModal` with the `mimema` (sound/quality) and `formRelation` (ontological pole)
  sections kept separate. Proto-Canaanite modals also carry the acrophonic sign,
  Mother/Double/Simple group and elemental correlate. Both maps live in
  `lib/magic/letters.ts`. In the Greek system the magic constant in the subtitle is a button; clicking it
  opens `InfoModal` with the sequence reading from `lib/magic/sequences.ts`
  (`MAGIC_CONSTANT_READINGS`, keyed by constant): articulatory trajectory, sequence
  reading, ontological pole and planetary correspondence. On the Greek 3×3 through 10×10 the order label
  is also a button, opening the matching grid reading (`GAMMA_GRID_READINGS`,
  `DELTA_GRID_READINGS`, `EPSILON_GRID_READINGS`, `DIGAMMA_GRID_READINGS`,
  `ZETA_GRID_READINGS`, `ETA_GRID_READINGS`, `THETA_GRID_READINGS`, `IOTA_GRID_READINGS`):
  one section per numeral (skipping the magic-constant entry) with articulatory,
  structural, ontological, planetary and god/validation lines, followed by an
  "Insights from Plato and Aristotle's Mathematical Riddles" section.
- `/magic/cube` (`src/routes/magic/cube/+page.svelte`) — Magic Cubes tool: select order
  1–6 (`?order=`), generate a normal 3D magic cube via `lib/magic/cubes.ts`, and display
  its six outer faces as an unfolded cube net with odd/even cell shading. Order 2 shows
  a note explaining that no normal magic cube exists. The 3-4-5-6 animated cube
  (`MagicCube.svelte` + `MagicCubeCaption.svelte`) remains embedded under the triangle on
  `/magic`.
- `/store` (`src/routes/store/+page.svelte`) — catalog-only shop driven by the API:
  `onMount` fetches `GET /api/v1/store/products` (loading/error states) and renders
  cards using `components/store/ProductGallery.svelte` (multi-image thumbnails).
  Products are managed in the admin dashboard. Prices use `priceCents` + `formatPrice`
  from `lib/store/api.ts`. The header shows no Knowledge-set select here.
- `/store/[slug]` (`src/routes/store/[slug]/`) — product detail page prerendered at build
  from the store API (`+page.server.ts` `entries()` + server `load`, `prerender = true`).
  Each product gets static HTML with title, meta tags, Open Graph image, and Product
  JSON-LD; products are also listed in the generated sitemap. Shows gallery, price,
  details and `story` sections. Admin product mutations (create/update/delete, image
  upload/default/delete) dispatch the deploy-web workflow automatically
  (`src/store/webDeploy.ts`) so static pages and the sitemap refresh; unknown slugs
  hit the 404 page until a deploy completes.
- `/store/checkout` (`src/routes/store/checkout/+page.svelte`) — single-page prerendered
  checkout with three stacked sections (Contact/address → Shipping → Payment). Reads the
  cart after mount and prefills the form from `sessionStorage` draft
  (`nous_checkout_draft_v1`, `lib/store/checkoutDraft.ts`).
  - **Contact/address** validates (region required) and locks when **Calculate shipping →**
    is clicked (`Edit address` unlocks and clears rates), calling
    `POST /api/v1/store/shipping/rates`. Live USPS/UPS/FedEx options list cheapest first
    with delivery estimates, unavailable note, Refresh/Try again; summary updates total.
  - **Shipping** starts locked (lock icon, no rates requested); after rates load the user
    selects a rate and clicks **Continue to payment →**. That locks both previous sections
    (form inputs/notes disabled, edit hidden, rate radios disabled/refresh hidden, lock
    icons) and unlocks **Payment**.
  - **Payment** is locked until shipping is confirmed. Then `POST /api/v1/store/checkout/session`
    creates the pending order + Stripe Checkout Session and `lib/store/stripe.ts` loads
    `https://js.stripe.com/v3/` and mounts Embedded Checkout via
    `stripe.createEmbeddedCheckoutPage` (fallback `initEmbeddedCheckout`) with the returned
    client secret. `onComplete` destroys the instance and navigates to
    `/store/order-confirmation?session_id=...`; redirect-based flows also return to that
    URL via Stripe's `return_url`. Errors show Try payment again; a retry reuses the same
    pending Checkout Session when it already exists. The floating cart widget is hidden
    on `/store/checkout*`.
- `/store/order-confirmation` (`src/routes/store/order-confirmation/+page.svelte`) —
  prerendered Stripe callback/confirmation page. Reads `session_id` from the query
  string on mount, calls `POST /api/v1/store/checkout/complete`, clears cart + draft on
  success and shows **Payment confirmed** with order number, paid badge/timestamp,
  items, subtotal, shipping method/cost, total, shipping address, notes and contact
  details. Missing session or API error shows a message with Try again (when a session
  id exists) / Back to checkout / Back to store.
- `/admin` (`src/routes/admin/+page.svelte`) — admin sign-in form (email + password →
  `POST /api/v1/admin/login`, token kept in `sessionStorage`, noindex). Not linked in
  the sidebar.
- `/admin/dashboard` (`src/routes/admin/dashboard/+page.svelte`) — client-guarded
  dashboard with Overview (analytics summary cards, events-per-day bar chart, breakdown
  rows, recent events table, 7/30/90/all window), Products (list, create/edit/delete
  form, story/details textareas, sizes & stock rows (label + stock, add/remove; blank
  rows ignored on save), image upload with client-side canvas compression to ≤1200px
  JPEG, remove, and make default — the first image in position order is the storefront
  cover/gallery default) and Orders (KPI cards for revenue, order count, average order
  value, refunds, and orders/sessions conversion; search by customer/order; status and
  date-range filters; sort by date/total; pagination; CSV export; order table; detail
  drawer with items, customer, shipping address, Stripe links and IDs; fulfillment action
  to mark shipped and save tracking number; empty state with storefront checkout link).
  Products supports search/status/sort filters, pagination,
  summary cards (active/draft/archived, total inventory, low stock), per-product
  views/add-to-cart/conversion stats, inline price/sale/status/stock editing, bulk
  status/archive/duplicate actions, product duplication, status badges, and Stripe
  dynamic-checkout status. Orders load only when the Orders tab is selected and have a manual
  Refresh button (no polling).
  401 responses clear the token and return to `/admin`.
- `+layout.ts` — exports `prerender = true` only (no server load); all data fetching is
  client-side against `PUBLIC_API_BASE`.
- **SEO / crawler discovery:** `lib/components/Seo.svelte` + `lib/seo.ts` emit per-page
  title/description/canonical/Open Graph/Twitter tags and JSON-LD (Organization site-wide
  in the layout; WebSite, WebApplication, OnlineStore, Product, CollectionPage, WebPage
  per route via `lib/bodymapSeo.ts`). `/human-body/front` and `/human-body/back` render visible atlas copy +
  knowledge-set links below the map, `/magic/squares` has an About section, the footer
  carries crawlable nav links, and `static/robots.txt` points to `/sitemap.xml`
  (generated at build by `src/routes/sitemap.xml/+server.ts`, including published
  articles and store products); `static/llms.txt` summarizes the site, datasets, and public API for LLM
  crawlers. Checkout and order-confirmation carry `noindex` like admin.
- **Newsletter:** `lib/components/NewsletterSignup.svelte` rendered on the homepage,
  end of articles, and the articles index. It is a native HTML POST form to Buttondown
  (`lib/newsletter.ts`; hidden `embed=1`, `tag=newsletter`/`signup-<source>`, and UTM
  fields; no backend). Privacy policy documents email handling and Buttondown.
- **Article SEO skill:** Whenever adding/editing an article, follow
  `.claude/skills/article-seo/SKILL.md` and run
  `node .claude/skills/article-seo/check-article-seo.mjs apps/web/src/content/articles/<file>.md`.
  The audit enforces required frontmatter, 110–160 char complete meta descriptions,
  no duplicate H1, absolute image paths, 1200×630 `og_image` social previews, internal
  links, related products, and the build/verify steps.
- **Articles (Git-as-CMS):** Markdown files live in `src/content/articles/*.md`
  (`_template.md` documents frontmatter; files starting `_` or `draft: true` are
  skipped). Required frontmatter: `title`, `description`, `date` (`YYYY-MM-DD`);
  optional `updated`, `slug` (defaults to filename minus `YYYY-MM-DD-` prefix),
  `tags` (inline array or comma string), `cover` (static path), `og_image` (1200×630
  social preview path; defaults to cover or the site OG image), `related_product`
  (product slug; renders a related product CTA card at the article end, fetched at build),
  `draft`. `lib/articles.ts`
  parses frontmatter, renders Markdown with `marked` at build time and computes reading
  time. `/articles` lists summaries; `/articles/[slug]` prerenders each via
  `entries()` and shows `BlogPosting` JSON-LD + `.prose` styling. Pushing to `master`
  rebuilds/deploys; no admin/D1 involvement.
- `+layout.svelte` — MUI-style "app bar + drawer" shell: sticky `Header`, main slot,
  original full-width footer, then `Sidebar`. It resets `body { margin: 0 }`, imports
  global `bodymap.css`, and is the only runes-mode component (`$props`, `$effect`): its
  `$effect` mirrors the `?source=` URL param into `bodymapSource` (validated against
  `SOURCE_IDS`, falling back to `DEFAULT_SOURCE` = `sefer_yetzirah`). Effects never run during SSR, so the
  module-singleton store can't leak between requests.
- `Header.svelte` — fixed 56px dark-plum app bar (`rgba(34,20,32,.92)`, blur, gold
  bottom border, solid `#221420` when scrolled) overlaying the page; main content has
  56px top padding except the full-bleed homepage hero. Left: the `/img/main/i-exist.jpg` icon image linking
  to home (no visible wordmark). Desktop right: inline nav links (Front, Back,
  Magic → Squares/Cube, Articles, Store, About) with gold active pill, then header cart button
  (`Cart, N items`). Mobile (<768px): icon + cart + labeled Menu button that toggles
  `mobileSidebarOpen`. The knowledge-set select is rendered by `BodymapView.svelte` above
  the figure (`header/SourceSelect.svelte`, seeded from `SOURCE_META`, refreshed from
  `/api/v1/sources`, filtered by region); `LetterSelect` sits in `/magic/squares` controls.
- `sidebar/Sidebar.svelte` — bits-ui `Dialog` drawer in matching dark plum with a close
  (×) button and Home, Human Body → Front/Back/Head/Subtle, Magic → Squares/Cube, Articles, Store, About, Contact links;
  active link uses the gold pill. Closes on link click, overlay, close, or Escape;
  closing restores focus to `#menu-toggle`. Styling is `sidebar/sidebar.styles.css`
  (plain global CSS; the drawer is portalled, so scoped styles would not match).

### Data flow and the SVG contract

1. `getBodymapCollection(source, region)` (`lib/api/bodymap.ts`) calls
   `${PUBLIC_API_BASE}/api/v1/bodymap`.
2. `buildLookups(collection)` → `{ byId }`.
3. `resetSvg(container)` clears inline styles, removes generated `.hit-target` /
   `.node-label` elements and accessibility attributes, and clones classed SVG elements
   to drop old listeners. `wireSvg(container, byId, { onSelect })` walks every `[class]`
   element and takes the **first class that matches an entity id**. Region rects become
   keyboard-accessible buttons; node circles are hidden and replaced with uniform numbered
   `.node-marker` discs (plum `#221420` fill, gold `#c9a86a` ring, cream number matching the
   list view) plus a transparent 40px-diameter `.hit-target` control with `aria-label`/
   tooltip, focus/hover labels, and Enter/Space activation. `BodymapView`
   also renders visible instructions above the figure and an accessible button list-view
   alternative below it.
4. Click → `selected = entity` → `<InfoModal>`.

**Contract:** SVG class names in `static/svg/human-body-front.svg` must match entity
`id`s from the API. A class that matches no entity is inert; entities with no matching
element never render a hotspot. `region` entities are clickable too (handling of
`contains` is not currently shown in the modal).

### Analytics

`lib/analytics.ts` exposes `escort(event, props)` / `escortBatch(events)`, which POST to
`${PUBLIC_API_BASE}/api/v1/psychopompos` (fire-and-forget, `keepalive`, silent on
failure, no-op during SSR), plus `escortOnExit(event, props)` which uses a text/plain
`sendBeacon` payload for unload events. Events sent today: `pageview` from the layout's
`afterNavigate`, `store_view` on `/store`, `product_view` (slug + numeric price) and
`add_to_cart` (slug + numeric price) on `/store/[slug]`, `cart_abandoned` (path +
cart subtotal in `price`) from `lib/store/cartTracking.ts` on `pagehide` when a cart
modified in that tab is left without a confirmed order, `button_click` (stable
accessible label in `button`) from the delegated document click listener installed by
`initButtonClickTracking()` (admin routes excluded), `node_view` when a visitor selects an
atlas node or region on the SVG or from the list view (`lib/bodymap/tracking.ts`; carries
`path`, `source_id`, `entity_id`, `entity_type`, and `entity_title`), `tradition_select`
when the knowledge-set dropdown changes, `magic_square_view`/`magic_square_order` with
`square_size`, `magic_cube_view`/`magic_cube_order` with `cube_order`, `article_scroll`
at 25/50/75/100% with `scroll_depth`, `newsletter_signup`, `not_found`, and checkout
events (`checkout_view`, `checkout_shipping_rates`, `checkout_payment_start`,
`order_confirmed`), plus `heartbeat` via beacon on `visibilitychange` hidden and
`pagehide` (event-driven, no polling; 5-minute idle cutoff) and per-view `engagement`
events (`view_id`, `open_ms`, `visible_ms`, `active_ms`) flushed on hide/pagehide/SPA
route change. The analytics
client captures UTM source/medium/campaign, first-touch `landing_page` and full external
`referrer_url` in sessionStorage and sets a 90-day first-party `nous_visitor_id` cookie
alongside localStorage. Admin routes themselves do not emit events. The initial pageview
of a full page load also carries `referrer_host` when the visitor arrived from an external
host (from `document.referrer`).

Every event carries two pseudonymous IDs — `visitor_id` (random UUID in `localStorage`,
rotated every 90 days) and `session_id` (random UUID in `sessionStorage`, per tab) —
plus `viewport_width` (`window.innerWidth`, used to group mobile <768px vs desktop in
the dashboard summary).
No PII (email/name/IP) is stored; the Worker records only `request.cf.country`. A
privacy note/consent consideration applies in the EU/UK since this is a client-side
identifier.

Opting out: visiting any page with `?analytics=off` sets the `nous_analytics_opt_out`
cookie (365 days) and localStorage/sessionStorage flag, clears the visitor/session IDs,
and disables `escort()`; `?analytics=on` clears the flag and re-enables tracking. Global
Privacy Control and Do Not Track are also respected. The `?analytics=` param is handled in
the layout's `afterNavigate` (including admin routes) and checked directly in
`isOptedOut()`. The admin dashboard header shows `Analytics in this browser: OFF / ON`
with links to switch between `?analytics=off` and `?analytics=on`. Storage is per origin,
so opting out on the live site does not affect localhost.

Read endpoints `GET /api/v1/psychopompos/events` and `/summary` are public (no auth) and
used by the admin dashboard; add a token check before exposing anything sensitive.

### Shopping cart

`lib/store/cart.ts` holds a `svelte/store` cart persisted to `localStorage`
(`nous_cart_v1`; `initCart()` loads it on mount and subscribes saves). Items snapshot
slug, name, effective price (`salePriceCents ?? priceCents`), cover image, optional
size variant (`variantId`/`variantLabel`) and a stock snapshot, and quantity. Lines are
keyed by `slug` or `slug::variantId`, quantities are capped at the stock snapshot (or 99
when there is no variant), and the cart widget shows the size and available stock. The product detail page has an **Add to cart** button; the cart trigger lives in the
header (with count badge, hidden on `/admin` and `/store/checkout`) and sets `cartOpen`.
`CartWidget.svelte` (rendered in `+layout.svelte`) is dialog-only: it opens a bits-ui
`Dialog` slide-over with quantities, remove, subtotal and a **Checkout** link to
`/store/checkout`.
`clearCart()` empties the cart after payment is confirmed. Checkout is one page:
contact/address form, locked Shipping section under it that unlocks live carrier rates
after validation, and a locked Payment section that mounts Stripe Embedded Checkout
after shipping is confirmed; both previous sections lock while paying. Paid orders
(with selected shipping) are stored in D1 and shown in the admin dashboard's Orders tab.

### Info modal

`src/lib/components/InfoModal.svelte` is the active detail UI, used by both routes and
the Magic Squares page. It takes an `InfoContent` (`title`, `description`, optional
`tags` and `sections` of `{ label, text?, items?: { label, text }[] }`); bodymap
`BodyEntity` values satisfy it structurally. It is built on **bits-ui `Dialog`** (`Dialog.Root/Portal/Overlay/Content/
Title/Description/Close`), which provides the focus trap, Escape/outside-click
dismissal, and body scroll lock. It is portalled to `document.body`, so its CSS uses
`:global(...)` selectors (scoped styles would not match portalled content) with global
keyframes. Reduced-motion safe; the close button receives initial focus.

### API base URL and dev proxy

- `PUBLIC_API_BASE` is imported from `$env/static/public` in `lib/api/bodymap.ts` and
  `header/header.logic.ts`. It is **inlined at build time** and is required — the app
  fails to start/build without it.
- `PUBLIC_BUTTONDOWN_USERNAME` is imported from `$env/static/public` in `lib/newsletter.ts`;
  it sets the Buttondown username used by the embed subscribe form
  (`https://buttondown.com/api/emails/embed-subscribe/<username>`). Set it in
  `apps/web/.env` and `.github/workflows/deploy-web.yml` (currently `nousacademy`).
- `apps/web/.env` (gitignored) currently holds `PUBLIC_API_BASE=http://localhost:8787`.
  In production it must be the worker URL
  (e.g. `https://bodymap-api.alex-elkan5-6b9.workers.dev`).
- `vite.config.ts` proxies same-origin `/api/*` to `http://localhost:8787`; the app's
  own fetches use `PUBLIC_API_BASE`, so the proxy is only a dev convenience.

### Styling

Global CSS: `lib/styles/bodymap.css` (legacy `.bodymap-panel*` classes), plus
component-adjacent CSS files (`header.styles.css`, `bodymapView.styles.css`).
`BodymapView` scales the injected SVG to its container (width 100%, max 832px, auto
height) inside a 12px-padded, centered wrapper, so `/human-body/front` and `/human-body/back` fit phones
without horizontal scrolling. `bindBodymapSvg` adds a viewBox at runtime when a (cached)
SVG lacks one, so scaling still works with stale assets. Note the
SVG pointer-events pattern: `svg * { pointer-events: none }` with hit targets
re-enabled. `InfoModal` uses component-scoped styles.

### Static image standards

`apps/web/static/img/` is split by usage:

- `main/` — site-wide images (logo, homepage background, policy/checkout art).
  Use SVG for vector marks/icons, JPEG/WebP for photos, ~1600–2000px for heroes.
- `preview/` — article preview/social images (`og_image`).
  Use JPEG (or PNG for sharp text) at exactly **1200×630**, ideally < 200 KB.
  Avoid WebP for social previews for crawler compatibility.
- `articles/` — article covers and inline diagrams shown on article pages.
  Prefer WebP for covers/photos, PNG for maps/diagrams with fine text,
  JPEG only as fallback. Keep covers ~1080–1200px wide and inline diagrams
  ~600–1200px; target < 300 KB where practical.

Never put article `og_image` files back in a generic `og/` path; keep references
in frontmatter and components aligned with these folders. The article SEO
checker, `_template.md`, and skill docs assume this layout.

### Commands (from `apps/web`)

```sh
npm ci
npm run dev        # vite dev, http://localhost:5173
npm run build      # static build via adapter-static → apps/web/build/
npm run preview
npm run check      # svelte-check
npm run lint       # prettier --check . && eslint .
npm run format
```

Formatting: tabs, single quotes, no trailing commas, print width 100
(`.prettierrc`). `engine-strict=true` in `.npmrc`.

### Deploying the web app

- Adapter: `@sveltejs/adapter-static` (v3, for Kit 2), output in `apps/web/build/`,
  `fallback: '404.html'`. `+layout.ts` sets `prerender = true`, and
  `svelte.config.js` sets `prerender.entries = ['*']` because `/human-body/front` and `/human-body/back` are
  not linked from prerendered HTML.
- Workflow: `.github/workflows/deploy-web.yml` builds and deploys to GitHub Pages on
  pushes to **master** (or manual `workflow_dispatch`). The repo's Pages site is set to
  `build_type: workflow`; the old legacy `master` branch build is no longer used.
- Build-time env: `PUBLIC_API_BASE` is set in the workflow to the **production** worker
  (`https://bodymap-api.alex-elkan5-6b9.workers.dev`); the dev worker
  (`https://bodymap-api-dev.alex-elkan5-6b9.workers.dev`) is for testing web builds
  against unreleased API code. It is inlined into the bundle, so changing the API host
  needs a rebuild. CORS in `apps/api/src/utils/cors.ts` must allow the Pages origin
  (`https://nousacademy.github.io`) — already listed.
- Prerender constraint: do **not** read `url.searchParams` during SSR. The app is a
  client-side shell, so URL-dependent state (the selected source) is read only when
  `browser` is true (see `header/SourceSelect.svelte`); the layout's `$effect` also runs
  client-side only.
- Pages routing: `/human-body/front` and `/human-body/back` resolve to their static HTML files; legacy `/front` and `/back` are noindex redirect pages to the new routes; unknown
  paths get `404.html`.

---

## Running the full stack locally

Terminal 1 — API:

```sh
cd apps/api
npm ci
npm run dev                     # http://localhost:8787
```

Terminal 2 — web:

```sh
cd apps/web
npm ci
# .env is gitignored; create it if missing:
printf 'PUBLIC_API_BASE=http://localhost:8787\nPUBLIC_BUTTONDOWN_USERNAME=nousacademy\n' > .env
npm run dev                     # http://localhost:5173
```

Verify: `curl localhost:8787/api/health` → `{"ok":true}`; open `http://localhost:5173`,
pick a node, and the info modal should open. If npm 11 prints "install scripts not yet
covered by allowScripts", the native binaries (esbuild, workerd) are still present and
working.

---

## Gotchas / known issues

- **Stale duplicate schema** in `apps/api/src/schema/bodymap.ts` (`'odyssey'`).
- **Route name is `entities`** (plural) despite an old integration test hitting
  `/api/v1/bodymap/entity/liver`; the handler 404s for that path once `source` is
  supplied.
- **Stale editor diagnostics after adding a source.** The API types derive from
  `apps/shared/sources.ts`, which sits outside `apps/api`; VS Code's TS server may keep
  the old union and report the new dataset's `id` as not assignable. `npx tsc -p
  apps/api/tsconfig.json` will be clean. Fix: restart the TS server, or
  `touch apps/api/tsconfig.json` to force a project reload.
- **`apps/api/.wrangler/`** is generated by `wrangler dev` (ignored by
  `apps/api/.gitignore`); don't commit it.
- **CORS is origin-allowlisted per environment**; production only allows
  `https://nousacademy.github.io`, dev adds the local Svelte ports. Serving the web app
  from another origin requires editing `apps/api/src/utils/cors.ts`.
- `apps/web` has no tests; `apps/api` has the one known failing unit test described above.

## Change recipes

**Add a dataset source**
1. Create `apps/api/src/sources/data/front/<id>.ts` (or `data/back/<id>.ts` / `data/head/<id>.ts`) exporting
   a `BodymapDataset`; import shared types from `../types`.
2. Add the id to `SOURCE_IDS` and its label/regions (`'front'`, `'back'`, `'head'`, or a
   combination) to `SOURCE_META` in **`apps/shared/sources.ts`** (the single source of truth — the
   API's `SourceId` and `SourceIdSchema` and the web's dropdown/type all derive from
   it; the dropdown only lists sources whose regions include the current view).
3. Add its lazy loader to `DATASET_LOADERS` in `sources/registry.ts`. Typing is
   `Record<SourceId, …>`, so TS fails until every id has a loader.
4. No app-specific web change is needed: the dropdown is seeded from the shared
   `SOURCE_META` and refreshed from `/api/v1/sources`. Just ensure the SVG contains
   elements whose class names match entity ids, or no hotspots appear. If a source
   currently has front-dataset nodes inside its `head` region, those nodes belong in
   `data/head/<file>.ts` (head-only), while the `head` region entity stays in front.

**Add an API route**
1. Dispatch it in `src/index.ts` (GET only, unless you extend the method check).
2. Implement in `src/router/*.ts` using `http.ts` helpers and the uniform error codes.
3. Add unit coverage and, for HTTP behaviour, an integration spec.

**Add/edit entities**
Keep ids unique across the dataset, keep `region.contains` pointing at real ids, and
prefer tags of the form `key:value` (`value:3`, `letter:shin`, `planet:jupiter`) — the UI
renders them as pills. See `src/sources/data/front/TAGS.md` for the existing vocabulary before
introducing new namespaces.
