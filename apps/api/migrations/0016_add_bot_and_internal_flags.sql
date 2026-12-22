ALTER TABLE events ADD COLUMN is_bot INTEGER NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN is_internal INTEGER NOT NULL DEFAULT 0;

-- Backfill obvious legacy automation bursts: clusters of 3+ single-event,
-- direct homepage visits from distinct sessions within 10 minutes.
UPDATE events
SET is_bot = 1
WHERE event = 'pageview'
  AND path = '/'
  AND referrer_host IS NULL
  AND session_id IN (
    SELECT session_id FROM events GROUP BY session_id HAVING COUNT(*) = 1
  )
  AND (
    SELECT COUNT(DISTINCT e2.session_id)
    FROM events e2
    WHERE e2.event = 'pageview'
      AND e2.path = '/'
      AND e2.referrer_host IS NULL
      AND e2.session_id IN (
        SELECT session_id FROM events GROUP BY session_id HAVING COUNT(*) = 1
      )
      AND ABS(julianday(e2.ts) - julianday(events.ts)) * 86400 <= 600
  ) >= 3;

CREATE INDEX IF NOT EXISTS idx_events_is_bot ON events (is_bot);
CREATE INDEX IF NOT EXISTS idx_events_is_internal ON events (is_internal);
