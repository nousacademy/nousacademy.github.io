---
name: article-seo
description: Audit Nous Academy articles for SEO, social previews, structure, and commerce links. Use whenever an article is added or edited in apps/web/src/content/articles.
---

# Article SEO checks

Run these checks whenever adding or editing an article in `apps/web/src/content/articles/`.

## 1. Run the automated audit

```sh
node .claude/skills/article-seo/check-article-seo.mjs apps/web/src/content/articles/<file>.md
```

Fix every error before publishing. Address warnings unless there is a deliberate reason.

The audit checks:
- required frontmatter (`title`, `description`, `date`), slug validity
- meta description length (110–160 chars) and complete-sentence shape
- no `#` H1 in the Markdown body (the article page renders the title as H1)
- Markdown image paths are absolute and local images exist
- `cover` / `og_image` existence and **1200×630** OG image dimensions
- obvious internal-link and related-product requirements

## 2. Frontmatter checklist

```yaml
---
title: "Complete article title"
description: "Complete 110–160 character sentence; not cut off mid-sentence."
date: 2026-12-20
tags: [symbolic-anatomy, ...]
cover: /img/articles/example.jpg
og_image: /img/preview/example.jpg       # required if cover isn't 1200×630
related_product: product-slug       # optional; adds the store CTA card
---
```

- Use an absolute static path (`/img/...`) for every image; never relative paths.
- `cover` is the in-page display image; `og_image` is the 1200×630 social preview.
- If the cover is square, portrait, or oversized, create a **1200×630** `og_image`
  in `apps/web/static/img/preview/` and reference it from frontmatter.
- If the article explains a product in the store, set `related_product` to its slug
  so the article-end product CTA is rendered at build time.
- Keep the meta description as a complete sentence, ideally 120–155 characters.

## 3. Content and SEO structure

- Do **not** add a `# H1` in the Markdown body; the page renders the title as the only H1.
- Use `##` / `###` for sections and keep a logical heading hierarchy.
- Include at least one relevant internal link (`/human-body`, `/human-body/front`,
  `/human-body/back`, `/human-body/head`, `/human-body/subtle`, `/magic/squares`,
  `/articles`, `/store`) and cite sources where appropriate.
- Ensure images have descriptive alt text and exist under `apps/web/static/`.
- `SITE_UPDATED` is injected from the Vite build date and flows automatically into
  the homepage freshness label, JSON-LD/ARD, sitemap, RSS, `llms.txt`, and
  `llms-full.txt`; no manual date bump is needed.

## 4. Build and verify

```sh
cd apps/web
npm run check
npm run build
```

Then confirm the built article page (`build/articles/<slug>.html`) has:
- a `<title>`, meta description, canonical URL, and `og:image` pointing to a
  1200×630 image
- `BlogPosting` JSON-LD
- exactly one `<h1>`
- a `/sitemap.xml` entry, an `/rss.xml` item, and content in `/llms-full.txt`
  (these are generated automatically at build; verify them if publishing fails)
- if `related_product` is set, a related-product CTA linking to `/store/<slug>`
