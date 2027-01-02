CREATE TABLE IF NOT EXISTS thema_sigils (
  id TEXT PRIMARY KEY,
  png_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_thema_sigils_created_at ON thema_sigils (created_at);
