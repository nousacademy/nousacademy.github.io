ALTER TABLE events ADD COLUMN view_id TEXT;
ALTER TABLE events ADD COLUMN open_ms INTEGER;
ALTER TABLE events ADD COLUMN visible_ms INTEGER;
ALTER TABLE events ADD COLUMN active_ms INTEGER;

-- One engagement row per route view. SQLite allows multiple NULLs in a unique
-- index, so non-engagement events (view_id NULL) are unaffected.
CREATE UNIQUE INDEX IF NOT EXISTS idx_events_view_id ON events (view_id);
CREATE INDEX IF NOT EXISTS idx_events_engagement_path ON events (event, path);
