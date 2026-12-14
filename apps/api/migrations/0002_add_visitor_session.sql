ALTER TABLE events ADD COLUMN visitor_id TEXT;
ALTER TABLE events ADD COLUMN session_id TEXT;

CREATE INDEX IF NOT EXISTS idx_events_visitor ON events (visitor_id);
CREATE INDEX IF NOT EXISTS idx_events_session ON events (session_id);
