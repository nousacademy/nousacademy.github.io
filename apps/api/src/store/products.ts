import type { D1Database } from '../types/d1';
import type { ProductCreateInput, ProductUpdateInput } from '../schema/store.zod';

type ProductRow = {
  slug: string;
  name: string;
  price_cents: number;
  sale_price_cents: number | null;
  lead: string;
  details_json: string;
  story_json: string;
  status: string | null;
  created_at: string;
  updated_at: string;
};

type ImageRow = {
  id: string;
  product_slug: string;
  position: number;
  alt: string;
  static_path: string | null;
};

type VariantRow = {
  id: string;
  product_slug: string;
  label: string;
  stock: number;
  position: number;
};

export type ProductVariantJson = { id: string; label: string; stock: number };

export type ProductImageJson = { id: string; url: string; alt: string };

export type ProductJson = {
  slug: string;
  name: string;
  priceCents: number;
  salePriceCents: number | null;
  lead: string;
  details: { label: string; value: string }[];
  story: { heading: string; paragraphs: string[] }[];
  images: ProductImageJson[];
  variants: ProductVariantJson[];
  status: string;
  createdAt: string;
  updatedAt: string;
};

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function imageToJson(row: ImageRow): ProductImageJson {
  return {
    id: row.id,
    url: row.static_path ?? `/api/v1/store/images/${row.id}`,
    alt: row.alt
  };
}

function toProduct(
  row: ProductRow,
  images: ImageRow[],
  variants: VariantRow[]
): ProductJson {
  return {
    slug: row.slug,
    name: row.name,
    priceCents: row.price_cents,
    salePriceCents: row.sale_price_cents ?? null,
    lead: row.lead,
    details: parseJson(row.details_json, []),
    story: parseJson(row.story_json, []),
    images: images.map(imageToJson),
    variants: variants.map((variant) => ({
      id: variant.id,
      label: variant.label,
      stock: variant.stock
    })),
    status: row.status ?? 'active',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function listProducts(
  db: D1Database,
  options: { includeInactive?: boolean } = {}
): Promise<ProductJson[]> {
  const where = options.includeInactive ? '' : " WHERE COALESCE(status, 'active') = 'active'";
  const rows =
    (await db
      .prepare(`SELECT * FROM products${where} ORDER BY created_at ASC, slug ASC`)
      .all<ProductRow>()).results ?? [];
  const images =
    (
      await db
        .prepare(
          'SELECT id, product_slug, position, alt, static_path FROM store_images ORDER BY product_slug, position ASC, created_at ASC'
        )
        .all<ImageRow>()
    ).results ?? [];

  const variants =
    (
      await db
        .prepare(
          'SELECT id, product_slug, label, stock, position FROM product_variants ORDER BY product_slug, position ASC, created_at ASC'
        )
        .all<VariantRow>()
    ).results ?? [];

  const bySlug = new Map<string, ImageRow[]>();
  for (const image of images) {
    const list = bySlug.get(image.product_slug) ?? [];
    list.push(image);
    bySlug.set(image.product_slug, list);
  }
  const variantsBySlug = new Map<string, VariantRow[]>();
  for (const variant of variants) {
    const list = variantsBySlug.get(variant.product_slug) ?? [];
    list.push(variant);
    variantsBySlug.set(variant.product_slug, list);
  }
  return rows.map((row) =>
    toProduct(row, bySlug.get(row.slug) ?? [], variantsBySlug.get(row.slug) ?? [])
  );
}

export async function getProduct(db: D1Database, slug: string): Promise<ProductJson | null> {
  const row = await db
    .prepare('SELECT * FROM products WHERE slug = ?')
    .bind(slug)
    .first<ProductRow>();
  if (!row) return null;
  const images =
    (
      await db
        .prepare(
          'SELECT id, product_slug, position, alt, static_path FROM store_images WHERE product_slug = ? ORDER BY position ASC, created_at ASC'
        )
        .bind(slug)
        .all<ImageRow>()
    ).results ?? [];
  const variants =
    (
      await db
        .prepare(
          'SELECT id, product_slug, label, stock, position FROM product_variants WHERE product_slug = ? ORDER BY position ASC, created_at ASC, id ASC'
        )
        .bind(slug)
        .all<VariantRow>()
    ).results ?? [];
  return toProduct(row, images, variants);
}

export async function productExists(db: D1Database, slug: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT 1 AS ok FROM products WHERE slug = ?')
    .bind(slug)
    .first<{ ok: number }>();
  return !!row;
}

type VariantInput = { id?: string; label: string; stock: number };

async function syncVariants(
  db: D1Database,
  slug: string,
  variants: VariantInput[]
): Promise<void> {
  const existing =
    (
      await db
        .prepare('SELECT id FROM product_variants WHERE product_slug = ?')
        .bind(slug)
        .all<{ id: string }>()
    ).results ?? [];
  const existingIds = new Set(existing.map((row) => row.id));
  const keep = new Set<string>();
  const now = new Date().toISOString();
  for (let index = 0; index < variants.length; index++) {
    const variant = variants[index];
    if (variant.id && existingIds.has(variant.id)) {
      keep.add(variant.id);
      await db
        .prepare(
          'UPDATE product_variants SET label = ?, stock = ?, position = ? WHERE id = ? AND product_slug = ?'
        )
        .bind(variant.label, variant.stock, index, variant.id, slug)
        .run();
    } else {
      const id = crypto.randomUUID();
      keep.add(id);
      await db
        .prepare(
          'INSERT INTO product_variants (id, product_slug, label, stock, position, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .bind(id, slug, variant.label, variant.stock, index, now)
        .run();
    }
  }
  for (const id of existingIds) {
    if (!keep.has(id)) {
      await db.prepare('DELETE FROM product_variants WHERE id = ?').bind(id).run();
    }
  }
}

export async function createProduct(
  db: D1Database,
  input: ProductCreateInput
): Promise<ProductJson | null> {
  if (await productExists(db, input.slug)) return null;
  const now = new Date().toISOString();
  await db
    .prepare(
      'INSERT INTO products (slug, name, price_cents, sale_price_cents, lead, details_json, story_json, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .bind(
      input.slug,
      input.name,
      input.priceCents,
      input.salePriceCents ?? null,
      input.lead,
      JSON.stringify(input.details),
      JSON.stringify(input.story),
      input.status,
      now,
      now
    )
    .run();
  await syncVariants(db, input.slug, input.variants);
  return getProduct(db, input.slug);
}

export async function updateProduct(
  db: D1Database,
  slug: string,
  input: ProductUpdateInput
): Promise<ProductJson | null> {
  if (!(await productExists(db, slug))) return null;
  const now = new Date().toISOString();
  await db
    .prepare(
      'UPDATE products SET name = ?, price_cents = ?, sale_price_cents = ?, lead = ?, details_json = ?, story_json = ?, status = ?, updated_at = ? WHERE slug = ?'
    )
    .bind(
      input.name,
      input.priceCents,
      input.salePriceCents ?? null,
      input.lead,
      JSON.stringify(input.details),
      JSON.stringify(input.story),
      input.status,
      now,
      slug
    )
    .run();
  await syncVariants(db, slug, input.variants);
  return getProduct(db, slug);
}

export async function duplicateProduct(db: D1Database, slug: string): Promise<ProductJson | null> {
  const original = await getProduct(db, slug);
  if (!original) return null;
  let candidate = `${slug}-copy`;
  let suffix = 2;
  while (await productExists(db, candidate)) {
    candidate = `${slug}-copy-${suffix++}`;
  }
  const now = new Date().toISOString();
  await db
    .prepare(
      'INSERT INTO products (slug, name, price_cents, sale_price_cents, lead, details_json, story_json, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .bind(
      candidate,
      `${original.name} (Copy)`.slice(0, 140),
      original.priceCents,
      original.salePriceCents,
      original.lead,
      JSON.stringify(original.details),
      JSON.stringify(original.story),
      'draft',
      now,
      now
    )
    .run();
  for (let index = 0; index < original.variants.length; index++) {
    const variant = original.variants[index];
    await db
      .prepare(
        'INSERT INTO product_variants (id, product_slug, label, stock, position, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .bind(crypto.randomUUID(), candidate, variant.label, variant.stock, index, now)
      .run();
  }
  const images =
    (
      await db
        .prepare(
          'SELECT id, product_slug, position, alt, static_path, content_type, data_base64 FROM store_images WHERE product_slug = ? ORDER BY position ASC, created_at ASC'
        )
        .bind(slug)
        .all<{
          id: string;
          position: number;
          alt: string;
          static_path: string | null;
          content_type: string | null;
          data_base64: string | null;
        }>()
    ).results ?? [];
  for (const image of images) {
    await db
      .prepare(
        'INSERT INTO store_images (id, product_slug, position, alt, static_path, content_type, data_base64, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .bind(
        crypto.randomUUID(),
        candidate,
        image.position,
        image.alt,
        image.static_path,
        image.content_type,
        image.data_base64,
        now
      )
      .run();
  }
  return getProduct(db, candidate);
}

export type ProductStats = {
  views: number;
  addToCarts: number;
  orders: number;
};

export async function listProductStats(
  db: D1Database
): Promise<Record<string, ProductStats>> {
  const eventRows =
    (
      await db
        .prepare(
          "SELECT product_slug, SUM(CASE WHEN event = 'product_view' THEN 1 ELSE 0 END) AS views, SUM(CASE WHEN event = 'add_to_cart' THEN 1 ELSE 0 END) AS add_to_carts FROM events WHERE product_slug IS NOT NULL GROUP BY product_slug"
        )
        .all<{ product_slug: string; views: number | null; add_to_carts: number | null }>()
    ).results ?? [];
  const orderRows =
    (
      await db
        .prepare(
          "SELECT oi.product_slug AS product_slug, COUNT(DISTINCT oi.order_id) AS orders FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'paid' GROUP BY oi.product_slug"
        )
        .all<{ product_slug: string; orders: number | null }>()
    ).results ?? [];
  const stats: Record<string, ProductStats> = {};
  const ensure = (slug: string) => {
    if (!stats[slug]) stats[slug] = { views: 0, addToCarts: 0, orders: 0 };
    return stats[slug];
  };
  for (const row of eventRows) {
    const entry = ensure(row.product_slug);
    entry.views = Number(row.views ?? 0);
    entry.addToCarts = Number(row.add_to_carts ?? 0);
  }
  for (const row of orderRows) {
    ensure(row.product_slug).orders = Number(row.orders ?? 0);
  }
  return stats;
}

export async function deleteProduct(db: D1Database, slug: string): Promise<boolean> {
  if (!(await productExists(db, slug))) return false;
  await db.prepare('DELETE FROM store_images WHERE product_slug = ?').bind(slug).run();
  await db.prepare('DELETE FROM product_variants WHERE product_slug = ?').bind(slug).run();
  await db.prepare('DELETE FROM products WHERE slug = ?').bind(slug).run();
  return true;
}

export async function addProductImage(
  db: D1Database,
  slug: string,
  input: { id: string; alt: string; contentType: string; dataBase64: string }
): Promise<ProductImageJson | null> {
  if (!(await productExists(db, slug))) return null;
  const posRow = await db
    .prepare('SELECT COALESCE(MAX(position) + 1, 0) AS next FROM store_images WHERE product_slug = ?')
    .bind(slug)
    .first<{ next: number }>();
  const position = Number(posRow?.next ?? 0);
  const now = new Date().toISOString();
  await db
    .prepare(
      'INSERT INTO store_images (id, product_slug, position, alt, content_type, data_base64, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .bind(input.id, slug, position, input.alt, input.contentType, input.dataBase64, now)
    .run();
  return { id: input.id, url: `/api/v1/store/images/${input.id}`, alt: input.alt };
}

export async function deleteImage(db: D1Database, id: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT id FROM store_images WHERE id = ?')
    .bind(id)
    .first<{ id: string }>();
  if (!row) return false;
  await db.prepare('DELETE FROM store_images WHERE id = ?').bind(id).run();
  return true;
}

export type ProductImageRow = {
  id: string;
  content_type: string | null;
  data_base64: string | null;
  static_path: string | null;
};

export async function getProductImage(
  db: D1Database,
  id: string
): Promise<ProductImageRow | null> {
  return db
    .prepare('SELECT id, content_type, data_base64, static_path FROM store_images WHERE id = ?')
    .bind(id)
    .first<ProductImageRow>();
}

/** Make an image the product's default (first) by re-ordering positions. */
export async function setDefaultImage(
  db: D1Database,
  slug: string,
  imageId: string
): Promise<boolean> {
  const images =
    (
      await db
        .prepare(
          'SELECT id FROM store_images WHERE product_slug = ? ORDER BY position ASC, created_at ASC, id ASC'
        )
        .bind(slug)
        .all<{ id: string }>()
    ).results ?? [];
  if (!images.some((image) => image.id === imageId)) return false;
  const ordered = [imageId, ...images.map((image) => image.id).filter((id) => id !== imageId)];
  const stmt = db.prepare('UPDATE store_images SET position = ? WHERE id = ? AND product_slug = ?');
  await db.batch(ordered.map((id, index) => stmt.bind(index, id, slug)));
  return true;
}
