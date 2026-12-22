import { apiError } from '../utils/errors';
import { TrackPayloadSchema, type TrackEvent } from '../schema/analytics.zod';
import type { D1Database } from '../types/d1';
import { invalidParam, json } from '../utils/http';

export type AnalyticsEnv = { ANALYTICS_DB?: D1Database };

type RequestWithCf = Request & { cf?: { country?: string } };

type EventRow = {
  id: number;
  ts: string;
  event: string;
  path: string | null;
  product_slug: string | null;
  price: number | null;
  referrer_host: string | null;
  country: string | null;
  visitor_id: string | null;
  session_id: string | null;
  button: string | null;
  viewport_width: number | null;
  source_id: string | null;
  entity_id: string | null;
  entity_type: string | null;
  entity_title: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  landing_page: string | null;
  referrer_url: string | null;
  square_size: number | null;
  cube_order: number | null;
  scroll_depth: number | null;
};

const INSERT_SQL =
  'INSERT INTO events (ts, event, path, product_slug, price, referrer_host, country, visitor_id, session_id, button, viewport_width, source_id, entity_id, entity_type, entity_title, utm_source, utm_medium, utm_campaign, landing_page, referrer_url, square_size, cube_order, scroll_depth) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

const EVENT_NAME_RE = /^[a-z0-9_.-]+$/;
const ID_RE = /^[A-Za-z0-9_-]+$/;

function unavailable(): Response {
  return json(
    apiError('service_unavailable', 'Analytics storage is not configured'),
    503
  );
}

function parseIntegerParam(
  url: URL,
  name: string,
  opts: { min: number; max: number; fallback: number }
): number | Response {
  const raw = url.searchParams.get(name);
  if (raw === null || raw === '') return opts.fallback;
  if (!/^\d+$/.test(raw)) return invalidParam(name, raw, [`${opts.min}..${opts.max}`]);
  const value = Number(raw);
  if (!Number.isInteger(value) || value < opts.min || value > opts.max) {
    return invalidParam(name, raw, [`${opts.min}..${opts.max}`]);
  }
  return value;
}

function parseOptionalText(
  url: URL,
  name: string,
  maxLength: number,
  pattern?: RegExp
): string | undefined | Response {
  const raw = url.searchParams.get(name);
  if (raw === null || raw === '') return undefined;
  if (raw.length > maxLength || (pattern && !pattern.test(raw))) {
    return invalidParam(name, raw, [`up to ${maxLength} chars`]);
  }
  return raw;
}

function parseSince(url: URL): string | undefined | Response {
  const raw = url.searchParams.get('since');
  if (raw === null || raw === '') return undefined;
  const ms = Date.parse(raw);
  if (Number.isNaN(ms)) return invalidParam('since', raw, ['ISO 8601 timestamp']);
  return new Date(ms).toISOString();
}

function buildFilter(conditions: string[], params: unknown[]): { where: string; params: unknown[] } {
  return {
    where: conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '',
    params
  };
}

/**
 * POST /api/v1/psychopompos — escort analytics events into D1.
 *
 * Accepts one event object or `{ events: [...] }` (up to 20). If no D1
 * binding is configured the event is accepted and dropped so the site never
 * retries; analytics must never break the page.
 */
export async function handleTrack(request: Request, env: AnalyticsEnv): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidParam('body', null, ['valid JSON']);
  }

  const parsed = TrackPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(issue?.path.join('.') || 'body', issue?.message ?? 'invalid payload');
  }

  const events: TrackEvent[] = 'events' in parsed.data ? parsed.data.events : [parsed.data];
  const country = (request as RequestWithCf).cf?.country ?? null;

  if (!env.ANALYTICS_DB) {
    console.log('psychopompos: no ANALYTICS_DB binding; dropped', events.length);
    return json({ ok: true, stored: 0 }, 202);
  }

  const ts = new Date().toISOString();
  const stmt = env.ANALYTICS_DB.prepare(INSERT_SQL);
  const statements = events.map((event) =>
    stmt.bind(
      ts,
      event.event,
      event.path ?? null,
      event.product_slug ?? null,
      event.price ?? null,
      event.referrer_host ?? null,
      country,
      event.visitor_id ?? null,
      event.session_id ?? null,
      event.button ?? null,
      event.viewport_width ?? null,
      event.source_id ?? null,
      event.entity_id ?? null,
      event.entity_type ?? null,
      event.entity_title ?? null,
      event.utm_source ?? null,
      event.utm_medium ?? null,
      event.utm_campaign ?? null,
      event.landing_page ?? null,
      event.referrer_url ?? null,
      event.square_size ?? null,
      event.cube_order ?? null,
      event.scroll_depth ?? null
    )
  );

  if (statements.length === 1) {
    await statements[0].run();
  } else {
    await env.ANALYTICS_DB.batch(statements);
  }

  return json({ ok: true, stored: statements.length }, 202);
}

/**
 * GET /api/v1/psychopompos/events
 *
 * Optional filters: event, product_slug, source_id, entity_id, since (ISO 8601).
 * Pagination: limit (1..500, default 100), offset (>= 0, default 0).
 * Newest first.
 */
export async function handleEvents(url: URL, env: AnalyticsEnv): Promise<Response> {
  const limitOrErr = parseIntegerParam(url, 'limit', { min: 1, max: 500, fallback: 100 });
  if (limitOrErr instanceof Response) return limitOrErr;
  const offsetOrErr = parseIntegerParam(url, 'offset', {
    min: 0,
    max: 1_000_000,
    fallback: 0
  });
  if (offsetOrErr instanceof Response) return offsetOrErr;
  const eventOrErr = parseOptionalText(url, 'event', 64, EVENT_NAME_RE);
  if (eventOrErr instanceof Response) return eventOrErr;
  const slugOrErr = parseOptionalText(url, 'product_slug', 128);
  if (slugOrErr instanceof Response) return slugOrErr;
  const visitorOrErr = parseOptionalText(url, 'visitor_id', 64, ID_RE);
  if (visitorOrErr instanceof Response) return visitorOrErr;
  const visitorPrefixOrErr = parseOptionalText(url, 'visitor_prefix', 64, ID_RE);
  if (visitorPrefixOrErr instanceof Response) return visitorPrefixOrErr;
  const sessionOrErr = parseOptionalText(url, 'session_id', 64, ID_RE);
  if (sessionOrErr instanceof Response) return sessionOrErr;
  const sourceOrErr = parseOptionalText(url, 'source_id', 64, ID_RE);
  if (sourceOrErr instanceof Response) return sourceOrErr;
  const entityOrErr = parseOptionalText(url, 'entity_id', 128, ID_RE);
  if (entityOrErr instanceof Response) return entityOrErr;
  const sinceOrErr = parseSince(url);
  if (sinceOrErr instanceof Response) return sinceOrErr;

  const db = env.ANALYTICS_DB;
  if (!db) return unavailable();

  const conditions: string[] = [];
  const params: unknown[] = [];
  if (eventOrErr) {
    conditions.push('event = ?');
    params.push(eventOrErr);
  }
  if (slugOrErr) {
    conditions.push('product_slug = ?');
    params.push(slugOrErr);
  }
  if (visitorOrErr) {
    conditions.push('visitor_id = ?');
    params.push(visitorOrErr);
  }
  if (visitorPrefixOrErr) {
    conditions.push('visitor_id LIKE ?');
    params.push(`${visitorPrefixOrErr}%`);
  }
  if (sessionOrErr) {
    conditions.push('session_id = ?');
    params.push(sessionOrErr);
  }
  if (sourceOrErr) {
    conditions.push('source_id = ?');
    params.push(sourceOrErr);
  }
  if (entityOrErr) {
    conditions.push('entity_id = ?');
    params.push(entityOrErr);
  }
  if (sinceOrErr) {
    conditions.push('ts >= ?');
    params.push(sinceOrErr);
  }
  const { where, params: filterParams } = buildFilter(conditions, params);

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS count FROM events${where}`)
    .bind(...filterParams)
    .first<{ count: number }>();
  const total = Number(countRow?.count ?? 0);

  const rows = await db
    .prepare(
      `SELECT id, ts, event, path, product_slug, price, referrer_host, country, visitor_id, session_id, button, viewport_width, source_id, entity_id, entity_type, entity_title, utm_source, utm_medium, utm_campaign, landing_page, referrer_url, square_size, cube_order, scroll_depth FROM events${where} ORDER BY id DESC LIMIT ? OFFSET ?`
    )
    .bind(...filterParams, limitOrErr, offsetOrErr)
    .all<EventRow>();

  return json({
    events: rows.results ?? [],
    total,
    limit: limitOrErr,
    offset: offsetOrErr
  });
}

/**
 * GET /api/v1/psychopompos/summary
 *
 * Optional `days` (1..365) limits the window to the last N days.
 * Returns counts overall and grouped by event, product, path, country and day.
 */
export async function handleSummary(url: URL, env: AnalyticsEnv): Promise<Response> {
  let days: number | undefined;
  const daysRaw = url.searchParams.get('days');
  if (daysRaw !== null && daysRaw !== '') {
    const parsed = parseIntegerParam(url, 'days', { min: 1, max: 365, fallback: 0 });
    if (parsed instanceof Response) return parsed;
    days = parsed;
  }

  const db = env.ANALYTICS_DB;
  if (!db) return unavailable();

  const since = days ? new Date(Date.now() - days * 86_400_000).toISOString() : undefined;
  const baseParams = since ? [since] : [];
  const baseWhere = since ? ' WHERE ts >= ?' : '';

  const totalRow = await db
    .prepare(`SELECT COUNT(*) AS count FROM events${baseWhere}`)
    .bind(...baseParams)
    .first<{ count: number }>();

  const byEvent = await db
    .prepare(
      `SELECT event, COUNT(*) AS count FROM events${baseWhere} GROUP BY event ORDER BY count DESC, event ASC`
    )
    .bind(...baseParams)
    .all<{ event: string; count: number }>();

  const productWhere = since
    ? ' WHERE ts >= ? AND product_slug IS NOT NULL'
    : ' WHERE product_slug IS NOT NULL';
  const byProduct = await db
    .prepare(
      `SELECT product_slug, COUNT(*) AS count FROM events${productWhere} GROUP BY product_slug ORDER BY count DESC, product_slug ASC`
    )
    .bind(...baseParams)
    .all<{ product_slug: string; count: number }>();

  const pathWhere = since ? ' WHERE ts >= ? AND path IS NOT NULL' : ' WHERE path IS NOT NULL';
  const byPath = await db
    .prepare(
      `SELECT path, COUNT(*) AS count FROM events${pathWhere} GROUP BY path ORDER BY count DESC, path ASC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{ path: string; count: number }>();

  const byCountry = await db
    .prepare(
      `SELECT country, COUNT(*) AS count FROM events${baseWhere} GROUP BY country ORDER BY count DESC`
    )
    .bind(...baseParams)
    .all<{ country: string | null; count: number }>();

  const referrerWhere = since
    ? ' WHERE ts >= ? AND referrer_host IS NOT NULL'
    : ' WHERE referrer_host IS NOT NULL';
  const byReferrer = await db
    .prepare(
      `SELECT referrer_host, COUNT(*) AS count FROM events${referrerWhere} GROUP BY referrer_host ORDER BY count DESC, referrer_host ASC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{ referrer_host: string; count: number }>();

  const buttonWhere = since
    ? " WHERE ts >= ? AND event = 'button_click' AND button IS NOT NULL"
    : " WHERE event = 'button_click' AND button IS NOT NULL";
  const byButton = await db
    .prepare(
      `SELECT button, COUNT(*) AS count FROM events${buttonWhere} GROUP BY button ORDER BY count DESC, button ASC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{ button: string; count: number }>();

  const entityWhere = since
    ? " WHERE ts >= ? AND event = 'node_view' AND entity_id IS NOT NULL"
    : " WHERE event = 'node_view' AND entity_id IS NOT NULL";
  const byEntity = await db
    .prepare(
      `SELECT source_id, entity_id, entity_type, MAX(entity_title) AS entity_title, COUNT(*) AS count FROM events${entityWhere} GROUP BY source_id, entity_id, entity_type ORDER BY count DESC, entity_id ASC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{
      source_id: string | null;
      entity_id: string;
      entity_type: string | null;
      entity_title: string | null;
      count: number;
    }>();

  const utmWhere = since
    ? " WHERE ts >= ? AND event = 'pageview' AND (utm_source IS NOT NULL OR utm_medium IS NOT NULL OR utm_campaign IS NOT NULL)"
    : " WHERE event = 'pageview' AND (utm_source IS NOT NULL OR utm_medium IS NOT NULL OR utm_campaign IS NOT NULL)";
  const byUtm = await db
    .prepare(
      `SELECT utm_source, utm_medium, utm_campaign, COUNT(*) AS count FROM events${utmWhere} GROUP BY utm_source, utm_medium, utm_campaign ORDER BY count DESC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{
      utm_source: string | null;
      utm_medium: string | null;
      utm_campaign: string | null;
      count: number;
    }>();

  const landingWhere = since
    ? " WHERE ts >= ? AND event = 'pageview' AND landing_page IS NOT NULL"
    : " WHERE event = 'pageview' AND landing_page IS NOT NULL";
  const byLanding = await db
    .prepare(
      `SELECT landing_page, COUNT(*) AS count FROM events${landingWhere} GROUP BY landing_page ORDER BY count DESC, landing_page ASC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{ landing_page: string; count: number }>();

  const byDevice = await db
    .prepare(
      `SELECT CASE WHEN viewport_width IS NULL THEN 'unknown' WHEN viewport_width < 768 THEN 'mobile' ELSE 'desktop' END AS device, COUNT(*) AS count FROM events${baseWhere} GROUP BY device ORDER BY count DESC, device ASC`
    )
    .bind(...baseParams)
    .all<{ device: string; count: number }>();

  const viewportWhere = since
    ? ' WHERE ts >= ? AND viewport_width IS NOT NULL'
    : ' WHERE viewport_width IS NOT NULL';
  const byViewport = await db
    .prepare(
      `SELECT viewport_width AS width, COUNT(*) AS count FROM events${viewportWhere} GROUP BY viewport_width ORDER BY count DESC, viewport_width ASC LIMIT 50`
    )
    .bind(...baseParams)
    .all<{ width: number; count: number }>();

  const byDay = await db
    .prepare(
      `SELECT substr(ts, 1, 10) AS day, COUNT(*) AS count FROM events${baseWhere} GROUP BY day ORDER BY day ASC`
    )
    .bind(...baseParams)
    .all<{ day: string; count: number }>();

  const visitorWhere = since
    ? ' WHERE ts >= ? AND visitor_id IS NOT NULL'
    : ' WHERE visitor_id IS NOT NULL';
  const uniqueVisitorRow = await db
    .prepare(`SELECT COUNT(DISTINCT visitor_id) AS count FROM events${visitorWhere}`)
    .bind(...baseParams)
    .first<{ count: number }>();

  const sessionWhere = since
    ? ' WHERE ts >= ? AND session_id IS NOT NULL'
    : ' WHERE session_id IS NOT NULL';
  const sessionRow = await db
    .prepare(`SELECT COUNT(DISTINCT session_id) AS count FROM events${sessionWhere}`)
    .bind(...baseParams)
    .first<{ count: number }>();

  const sessionStatsWhere = since
    ? ' WHERE ts >= ? AND session_id IS NOT NULL'
    : ' WHERE session_id IS NOT NULL';
  const sessionStatsRow = await db
    .prepare(
      `SELECT AVG(duration_ms) AS avg_duration_ms, AVG(pageviews) AS avg_pages_per_session FROM (SELECT session_id, (julianday(MAX(ts)) - julianday(MIN(ts))) * 86400000 AS duration_ms, SUM(CASE WHEN event = 'pageview' THEN 1 ELSE 0 END) AS pageviews FROM events${sessionStatsWhere} GROUP BY session_id)`
    )
    .bind(...baseParams)
    .first<{ avg_duration_ms: number | null; avg_pages_per_session: number | null }>();

  let newVisitors = Number(uniqueVisitorRow?.count ?? 0);
  let returningVisitors = 0;
  if (since) {
    const newRow = await db
      .prepare(
        'SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE visitor_id IS NOT NULL GROUP BY visitor_id HAVING MIN(ts) >= ?)'
      )
      .bind(since)
      .first<{ count: number }>();
    const returningRow = await db
      .prepare(
        'SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE visitor_id IS NOT NULL GROUP BY visitor_id HAVING MIN(ts) < ? AND MAX(ts) >= ?)'
      )
      .bind(since, since)
      .first<{ count: number }>();
    newVisitors = Number(newRow?.count ?? 0);
    returningVisitors = Number(returningRow?.count ?? 0);
  }

  return json({
    total: Number(totalRow?.count ?? 0),
    days: days ?? null,
    uniqueVisitors: Number(uniqueVisitorRow?.count ?? 0),
    sessions: Number(sessionRow?.count ?? 0),
    avgSessionDurationMs: Number(sessionStatsRow?.avg_duration_ms ?? 0),
    avgPagesPerSession: Number(sessionStatsRow?.avg_pages_per_session ?? 0),
    newVsReturning: { new: newVisitors, returning: returningVisitors },
    byEvent: byEvent.results ?? [],
    byProduct: byProduct.results ?? [],
    byPath: byPath.results ?? [],
    byCountry: byCountry.results ?? [],
    byReferrer: byReferrer.results ?? [],
    byButton: byButton.results ?? [],
    byEntity: byEntity.results ?? [],
    byUtm: byUtm.results ?? [],
    byLanding: byLanding.results ?? [],
    byDevice: byDevice.results ?? [],
    byViewport: byViewport.results ?? [],
    byDay: byDay.results ?? []
  });
}
