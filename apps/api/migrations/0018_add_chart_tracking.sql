ALTER TABLE events ADD COLUMN email TEXT;
ALTER TABLE events ADD COLUMN chart_type TEXT;
ALTER TABLE events ADD COLUMN chart_summary TEXT;
ALTER TABLE events ADD COLUMN birth_date TEXT;
ALTER TABLE events ADD COLUMN birth_time TEXT;
ALTER TABLE events ADD COLUMN birth_place TEXT;
ALTER TABLE events ADD COLUMN birth_lat REAL;
ALTER TABLE events ADD COLUMN birth_lon REAL;
ALTER TABLE events ADD COLUMN birth_tz TEXT;

CREATE INDEX IF NOT EXISTS idx_events_email ON events (email);
