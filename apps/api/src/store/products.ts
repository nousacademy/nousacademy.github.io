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

function toProduct(row: ProductRow, images: ImageRow[]): ProductJson {
  return {
    slug: row.slug,
    name: row.name,
    priceCents: row.price_cents,
    salePriceCents: row.sale_price_cents ?? null,
    lead: row.lead,
    details: parseJson(row.details_json, []),
    story: parseJson(row.story_json, []),
    images: images.map(imageToJson),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function listProducts(db: D1Database): Promise<ProductJson[]> {
  const rows =
    (await db.prepare('SELECT * FROM products ORDER BY created_at ASC, slug ASC').all<ProductRow>())
      .results ?? [];
  const images =
    (
      await db
        .prepare(
          'SELECT id, product_slug, position, alt, static_path FROM store_images ORDER BY product_slug, position ASC, created_at ASC'
        )
        .all<ImageRow>()
    ).results ?? [];

  const bySlug = new Map<string, ImageRow[]>();
  for (const image of images) {
    const list = bySlug.get(image.product_slug) ?? [];
    list.push(image);
    bySlug.set(image.product_slug, list);
  }
  return rows.map((row) => toProduct(row, bySlug.get(row.slug) ?? []));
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
  return toProduct(row, images);
}

export async function productExists(db: D1Database, slug: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT 1 AS ok FROM products WHERE slug = ?')
    .bind(slug)
    .first<{ ok: number }>();
  return !!row;
}

export async function createProduct(
  db: D1Database,
  input: ProductCreateInput
): Promise<ProductJson | null> {
  if (await productExists(db, input.slug)) return null;
  const now = new Date().toISOString();
  await db
    .prepare(
      'INSERT INTO products (slug, name, price_cents, sale_price_cents, lead, details_json, story_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .bind(
      input.slug,
      input.name,
      input.priceCents,
      input.salePriceCents ?? null,
      input.lead,
      JSON.stringify(input.details),
      JSON.stringify(input.story),
      now,
      now
    )
    .run();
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
      'UPDATE products SET name = ?, price_cents = ?, sale_price_cents = ?, lead = ?, details_json = ?, story_json = ?, updated_at = ? WHERE slug = ?'
    )
    .bind(
      input.name,
      input.priceCents,
      input.salePriceCents ?? null,
      input.lead,
      JSON.stringify(input.details),
      JSON.stringify(input.story),
      now,
      slug
    )
    .run();
  return getProduct(db, slug);
}

export async function deleteProduct(db: D1Database, slug: string): Promise<boolean> {
  if (!(await productExists(db, slug))) return false;
  await db.prepare('DELETE FROM store_images WHERE product_slug = ?').bind(slug).run();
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
