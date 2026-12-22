ALTER TABLE events ADD COLUMN utm_source TEXT;
ALTER TABLE events ADD COLUMN utm_medium TEXT;
ALTER TABLE events ADD COLUMN utm_campaign TEXT;
ALTER TABLE events ADD COLUMN landing_page TEXT;
ALTER TABLE events ADD COLUMN referrer_url TEXT;
ALTER TABLE events ADD COLUMN square_size INTEGER;
ALTER TABLE events ADD COLUMN cube_order INTEGER;
ALTER TABLE events ADD COLUMN scroll_depth INTEGER;

CREATE INDEX IF NOT EXISTS idx_events_utm_source ON events (utm_source);
CREATE INDEX IF NOT EXISTS idx_events_landing_page ON events (landing_page);
