ALTER TABLE events ADD COLUMN button TEXT;
ALTER TABLE events ADD COLUMN viewport_width INTEGER;

CREATE INDEX IF NOT EXISTS idx_events_button ON events (button);
