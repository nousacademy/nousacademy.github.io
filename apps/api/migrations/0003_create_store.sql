CREATE TABLE IF NOT EXISTS products (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  lead TEXT NOT NULL DEFAULT '',
  details_json TEXT NOT NULL DEFAULT '[]',
  story_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS store_images (
  id TEXT PRIMARY KEY,
  product_slug TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  alt TEXT NOT NULL DEFAULT '',
  static_path TEXT,
  content_type TEXT,
  data_base64 TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_store_images_product ON store_images (product_slug, position);
