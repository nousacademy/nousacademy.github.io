import { apiError } from "../utils/errors";
import { TrackPayloadSchema, type TrackEvent } from "../schema/analytics.zod";
import type { D1Database } from "../types/d1";
import { invalidParam, json } from "../utils/http";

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
  is_bot: number | null;
  is_internal: number | null;
  view_id: string | null;
  open_ms: number | null;
  visible_ms: number | null;
  active_ms: number | null;
};

const INSERT_SQL =
  "INSERT INTO events (ts, event, path, product_slug, price, referrer_host, country, visitor_id, session_id, button, viewport_width, source_id, entity_id, entity_type, entity_title, utm_source, utm_medium, utm_campaign, landing_page, referrer_url, square_size, cube_order, scroll_depth, is_bot, is_internal, view_id, open_ms, visible_ms, active_ms, email, chart_type, chart_summary, birth_date, birth_time, birth_place, birth_lat, birth_lon, birth_tz) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(view_id) DO UPDATE SET ts = excluded.ts, path = excluded.path, visitor_id = excluded.visitor_id, session_id = excluded.session_id, viewport_width = excluded.viewport_width, country = excluded.country, referrer_host = excluded.referrer_host, referrer_url = excluded.referrer_url, open_ms = excluded.open_ms, visible_ms = excluded.visible_ms, active_ms = excluded.active_ms, is_bot = excluded.is_bot, is_internal = excluded.is_internal";

const EVENT_NAME_RE = /^[a-z0-9_.-]+$/;
const ID_RE = /^[A-Za-z0-9_-]+$/;

// Server-side user-agent bot filter: known crawlers/previewers and headless
// automation. Missing UAs (curl/scripts) are treated as automated traffic.
const BOT_UA_RE =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|twitter|linkedin|pinterest|headlesschrome|playwright|puppeteer|phantomjs|lighthouse|pagespeed|python-requests|python-urllib|curl\/|wget\/|go-http-client|okhttp|node-fetch|axios\//i;

function isBotUserAgent(userAgent: string | null): boolean {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_UA_RE.test(userAgent);
}

function unavailable(): Response {
  return json(
    apiError("service_unavailable", "Analytics storage is not configured"),
    503,
  );
}

function parseIntegerParam(
  url: URL,
  name: string,
  opts: { min: number; max: number; fallback: number },
): number | Response {
  const raw = url.searchParams.get(name);
  if (raw === null || raw === "") return opts.fallback;
  if (!/^\d+$/.test(raw))
    return invalidParam(name, raw, [`${opts.min}..${opts.max}`]);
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
  pattern?: RegExp,
): string | undefined | Response {
  const raw = url.searchParams.get(name);
  if (raw === null || raw === "") return undefined;
  if (raw.length > maxLength || (pattern && !pattern.test(raw))) {
    return invalidParam(name, raw, [`up to ${maxLength} chars`]);
  }
  return raw;
}

function parseSince(url: URL): string | undefined | Response {
  const raw = url.searchParams.get("since");
  if (raw === null || raw === "") return undefined;
  const ms = Date.parse(raw);
  if (Number.isNaN(ms))
    return invalidParam("since", raw, ["ISO 8601 timestamp"]);
  return new Date(ms).toISOString();
}

function buildFilter(
  conditions: string[],
  params: unknown[],
): { where: string; params: unknown[] } {
  return {
    where: conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

/**
 * POST /api/v1/psychopompos — escort analytics events into D1.
 *
 * Accepts one event object or `{ events: [...] }` (up to 20). If no D1
 * binding is configured the event is accepted and dropped so the site never
 * retries; analytics must never break the page.
 */
export async function handleTrack(
  request: Request,
  env: AnalyticsEnv,
): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidParam("body", null, ["valid JSON"]);
  }

  const parsed = TrackPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(
      issue?.path.join(".") || "body",
      issue?.message ?? "invalid payload",
    );
  }

  const events: TrackEvent[] =
    "events" in parsed.data ? parsed.data.events : [parsed.data];
  const country = (request as RequestWithCf).cf?.country ?? null;
  const isBot = isBotUserAgent(request.headers.get("User-Agent")) ? 1 : 0;

  if (!env.ANALYTICS_DB) {
    console.log(
      "psychopompos: no ANALYTICS_DB binding; dropped",
      events.length,
    );
    return json({ ok: true, stored: 0 }, 202);
  }

  const ts = new Date().toISOString();
  const stmt = env.ANALYTICS_DB.prepare(INSERT_SQL);
  const statements = events.map((event) => {
    const isEngagement = event.event === "engagement";
    const isChart = event.event === "chart_tracked";
    return stmt.bind(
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
      event.scroll_depth ?? null,
      isBot,
      event.internal ? 1 : 0,
      isEngagement ? (event.view_id ?? null) : null,
      isEngagement ? (event.open_ms ?? null) : null,
      isEngagement ? (event.visible_ms ?? null) : null,
      isEngagement ? (event.active_ms ?? null) : null,
      isChart ? (event.email ?? null) : null,
      isChart ? (event.chart_type ?? null) : null,
      isChart ? (event.chart_summary ?? null) : null,
      isChart ? (event.birth_date ?? null) : null,
      isChart ? (event.birth_time ?? null) : null,
      isChart ? (event.birth_place ?? null) : null,
      isChart && typeof event.birth_lat === "number" ? event.birth_lat : null,
      isChart && typeof event.birth_lon === "number" ? event.birth_lon : null,
      isChart ? (event.birth_tz ?? null) : null,
    );
  });

  if (statements.length === 1) {
    await statements[0].run();
  } else {
    await env.ANALYTICS_DB.batch(statements);
  }

  return json({ ok: true, stored: statements.length }, 202);
}

function parseTimeParam(
  url: URL,
  names: string[],
): string | undefined | Response {
  for (const name of names) {
    const raw = url.searchParams.get(name);
    if (raw === null || raw === "") continue;
    const ms = Date.parse(raw);
    if (Number.isNaN(ms))
      return invalidParam(name, raw, ["ISO 8601 timestamp"]);
    return new Date(ms).toISOString();
  }
  return undefined;
}

function parseDeviceParam(
  url: URL,
): "mobile" | "desktop" | "unknown" | undefined | Response {
  const raw = url.searchParams.get("device");
  if (!raw) return undefined;
  if (raw === "mobile" || raw === "desktop" || raw === "unknown") return raw;
  return invalidParam("device", raw, ["mobile", "desktop", "unknown"]);
}

function parseBooleanFlag(url: URL, name: string): boolean {
  const raw = url.searchParams.get(name);
  return raw === "1" || raw === "true";
}

function parseTzOffset(url: URL): number | Response {
  const raw = url.searchParams.get("tz_offset");
  if (raw === null || raw === "") return 0;
  if (!/^-?\d+$/.test(raw))
    return invalidParam("tz_offset", raw, ["-840..840"]);
  const value = Number(raw);
  if (!Number.isInteger(value) || value < -840 || value > 840) {
    return invalidParam("tz_offset", raw, ["-840..840"]);
  }
  return value;
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return Math.round(sorted[mid]);
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function aggregatePathEngagement(
  rows: Array<{
    path: string | null;
    open_ms: number | null;
    visible_ms: number | null;
    active_ms: number | null;
  }>,
): Array<{
  path: string;
  views: number;
  medianOpenMs: number;
  medianVisibleMs: number;
  medianActiveMs: number;
}> {
  const byPath = new Map<
    string,
    { open: number[]; visible: number[]; active: number[] }
  >();
  for (const row of rows) {
    if (!row.path) continue;
    if (row.visible_ms === null || row.active_ms === null) continue;
    let entry = byPath.get(row.path);
    if (!entry) {
      entry = { open: [], visible: [], active: [] };
      byPath.set(row.path, entry);
    }
    if (row.open_ms !== null) entry.open.push(Number(row.open_ms));
    entry.visible.push(Number(row.visible_ms));
    entry.active.push(Number(row.active_ms));
  }
  return [...byPath.entries()]
    .map(([path, entry]) => ({
      path,
      views: entry.visible.length,
      medianOpenMs: median(entry.open),
      medianVisibleMs: median(entry.visible),
      medianActiveMs: median(entry.active),
    }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
    .slice(0, 100);
}

/**
 * GET /api/v1/psychopompos/events
 *
 * Optional filters: event, product_slug, source_id, entity_id, from/since,
 * to/until, path, referrer (hostname or "direct"), device, exclude_admin,
 * q (search), event. Pagination via limit/offset; sort=asc|desc.
 */
export async function handleEvents(
  url: URL,
  env: AnalyticsEnv,
): Promise<Response> {
  const limitOrErr = parseIntegerParam(url, "limit", {
    min: 1,
    max: 500,
    fallback: 100,
  });
  if (limitOrErr instanceof Response) return limitOrErr;
  const offsetOrErr = parseIntegerParam(url, "offset", {
    min: 0,
    max: 1_000_000,
    fallback: 0,
  });
  if (offsetOrErr instanceof Response) return offsetOrErr;
  const eventOrErr = parseOptionalText(url, "event", 64, EVENT_NAME_RE);
  if (eventOrErr instanceof Response) return eventOrErr;
  const slugOrErr = parseOptionalText(url, "product_slug", 128);
  if (slugOrErr instanceof Response) return slugOrErr;
  const visitorOrErr = parseOptionalText(url, "visitor_id", 64, ID_RE);
  if (visitorOrErr instanceof Response) return visitorOrErr;
  const visitorPrefixOrErr = parseOptionalText(
    url,
    "visitor_prefix",
    64,
    ID_RE,
  );
  if (visitorPrefixOrErr instanceof Response) return visitorPrefixOrErr;
  const sessionOrErr = parseOptionalText(url, "session_id", 64, ID_RE);
  if (sessionOrErr instanceof Response) return sessionOrErr;
  const sourceOrErr = parseOptionalText(url, "source_id", 64, ID_RE);
  if (sourceOrErr instanceof Response) return sourceOrErr;
  const entityOrErr = parseOptionalText(url, "entity_id", 128, ID_RE);
  if (entityOrErr instanceof Response) return entityOrErr;
  const pathOrErr = parseOptionalText(url, "path", 512);
  if (pathOrErr instanceof Response) return pathOrErr;
  const referrerOrErr = parseOptionalText(url, "referrer", 255);
  if (referrerOrErr instanceof Response) return referrerOrErr;
  const deviceOrErr = parseDeviceParam(url);
  if (deviceOrErr instanceof Response) return deviceOrErr;
  const searchOrErr = parseOptionalText(url, "q", 256);
  if (searchOrErr instanceof Response) return searchOrErr;
  const fromOrErr = parseTimeParam(url, ["from", "since"]);
  if (fromOrErr instanceof Response) return fromOrErr;
  const toOrErr = parseTimeParam(url, ["to", "until"]);
  if (toOrErr instanceof Response) return toOrErr;
  const sortRaw = (url.searchParams.get("sort") ?? "").toLowerCase();
  if (sortRaw && sortRaw !== "asc" && sortRaw !== "desc") {
    return invalidParam("sort", sortRaw, ["asc", "desc"]);
  }
  const sort = sortRaw === "asc" ? "ASC" : "DESC";
  const excludeAdmin = parseBooleanFlag(url, "exclude_admin");
  const excludeBots = parseBooleanFlag(url, "exclude_bots");
  const includeHeartbeat = parseBooleanFlag(url, "include_heartbeat");

  const db = env.ANALYTICS_DB;
  if (!db) return unavailable();

  const conditions: string[] = [];
  const params: unknown[] = [];
  if (eventOrErr) {
    conditions.push("event = ?");
    params.push(eventOrErr);
  }
  if (slugOrErr) {
    conditions.push("product_slug = ?");
    params.push(slugOrErr);
  }
  if (visitorOrErr) {
    conditions.push("visitor_id = ?");
    params.push(visitorOrErr);
  }
  if (visitorPrefixOrErr) {
    conditions.push("visitor_id LIKE ?");
    params.push(`${visitorPrefixOrErr}%`);
  }
  if (sessionOrErr) {
    conditions.push("session_id = ?");
    params.push(sessionOrErr);
  }
  if (sourceOrErr) {
    conditions.push("source_id = ?");
    params.push(sourceOrErr);
  }
  if (entityOrErr) {
    conditions.push("entity_id = ?");
    params.push(entityOrErr);
  }
  if (fromOrErr) {
    conditions.push("ts >= ?");
    params.push(fromOrErr);
  }
  if (toOrErr) {
    conditions.push("ts < ?");
    params.push(toOrErr);
  }
  if (pathOrErr) {
    conditions.push("path = ?");
    params.push(pathOrErr);
  }
  if (referrerOrErr) {
    if (referrerOrErr === "direct") {
      conditions.push("referrer_host IS NULL");
    } else {
      conditions.push("referrer_host = ?");
      params.push(referrerOrErr);
    }
  }
  if (deviceOrErr === "unknown") {
    conditions.push("viewport_width IS NULL");
  } else if (deviceOrErr === "mobile") {
    conditions.push("viewport_width IS NOT NULL AND viewport_width < 768");
  } else if (deviceOrErr === "desktop") {
    conditions.push("viewport_width IS NOT NULL AND viewport_width >= 768");
  }
  if (excludeAdmin) {
    conditions.push(
      "COALESCE(path, '') NOT LIKE '/admin%' AND is_internal = 0",
    );
  }
  if (excludeBots) {
    conditions.push("is_bot = 0");
  }
  if (!eventOrErr && !includeHeartbeat) {
    conditions.push("event != 'heartbeat'");
  }
  if (searchOrErr) {
    const like = `%${escapeLike(searchOrErr)}%`;
    conditions.push(
      "(event LIKE ? ESCAPE '\\' OR path LIKE ? ESCAPE '\\' OR product_slug LIKE ? ESCAPE '\\' OR button LIKE ? ESCAPE '\\' OR source_id LIKE ? ESCAPE '\\' OR entity_id LIKE ? ESCAPE '\\' OR entity_title LIKE ? ESCAPE '\\' OR visitor_id LIKE ? ESCAPE '\\' OR session_id LIKE ? ESCAPE '\\')",
    );
    params.push(like, like, like, like, like, like, like, like, like);
  }
  const { where, params: filterParams } = buildFilter(conditions, params);

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS count FROM events${where}`)
    .bind(...filterParams)
    .first<{ count: number }>();
  const total = Number(countRow?.count ?? 0);

  const rows = await db
    .prepare(
      `SELECT id, ts, event, path, product_slug, price, referrer_host, country, visitor_id, session_id, button, viewport_width, source_id, entity_id, entity_type, entity_title, utm_source, utm_medium, utm_campaign, landing_page, referrer_url, square_size, cube_order, scroll_depth, is_bot, is_internal, view_id, open_ms, visible_ms, active_ms FROM events${where} ORDER BY id ${sort} LIMIT ? OFFSET ?`,
    )
    .bind(...filterParams, limitOrErr, offsetOrErr)
    .all<EventRow>();

  return json({
    events: rows.results ?? [],
    total,
    limit: limitOrErr,
    offset: offsetOrErr,
  });
}

/**
 * GET /api/v1/psychopompos/summary
 *
 * Supports `days` or custom `from`/`to` (ISO timestamps, `to` exclusive),
 * plus segment filters: path, referrer (hostname or "direct"), device,
 * exclude_admin=1. Returns KPIs, engagement, funnel, and breakdowns.
 */
export async function handleSummary(
  url: URL,
  env: AnalyticsEnv,
): Promise<Response> {
  let days: number | undefined;
  const daysRaw = url.searchParams.get("days");
  if (daysRaw !== null && daysRaw !== "") {
    const parsed = parseIntegerParam(url, "days", {
      min: 1,
      max: 365,
      fallback: 0,
    });
    if (parsed instanceof Response) return parsed;
    days = parsed;
  }

  const fromOrErr = parseTimeParam(url, ["from"]);
  if (fromOrErr instanceof Response) return fromOrErr;
  const toOrErr = parseTimeParam(url, ["to"]);
  if (toOrErr instanceof Response) return toOrErr;
  let from = fromOrErr;
  if (!from && days)
    from = new Date(Date.now() - days * 86_400_000).toISOString();
  const to = toOrErr;

  const pathOrErr = parseOptionalText(url, "path", 512);
  if (pathOrErr instanceof Response) return pathOrErr;
  const referrerOrErr = parseOptionalText(url, "referrer", 255);
  if (referrerOrErr instanceof Response) return referrerOrErr;
  const deviceOrErr = parseDeviceParam(url);
  if (deviceOrErr instanceof Response) return deviceOrErr;
  const excludeAdmin = parseBooleanFlag(url, "exclude_admin");
  const excludeBots = parseBooleanFlag(url, "exclude_bots");
  const tzOffsetOrErr = parseTzOffset(url);
  if (tzOffsetOrErr instanceof Response) return tzOffsetOrErr;
  const tzOffset = tzOffsetOrErr;

  const db = env.ANALYTICS_DB;
  if (!db) return unavailable();

  const baseConditions: string[] = [];
  const baseParams: unknown[] = [];
  if (from) {
    baseConditions.push("ts >= ?");
    baseParams.push(from);
  }
  if (to) {
    baseConditions.push("ts < ?");
    baseParams.push(to);
  }
  if (pathOrErr) {
    baseConditions.push("path = ?");
    baseParams.push(pathOrErr);
  }
  if (referrerOrErr) {
    if (referrerOrErr === "direct") {
      baseConditions.push("referrer_host IS NULL");
    } else {
      baseConditions.push("referrer_host = ?");
      baseParams.push(referrerOrErr);
    }
  }
  if (deviceOrErr === "unknown") {
    baseConditions.push("viewport_width IS NULL");
  } else if (deviceOrErr === "mobile") {
    baseConditions.push("viewport_width IS NOT NULL AND viewport_width < 768");
  } else if (deviceOrErr === "desktop") {
    baseConditions.push("viewport_width IS NOT NULL AND viewport_width >= 768");
  }
  if (excludeAdmin) {
    baseConditions.push(
      "COALESCE(path, '') NOT LIKE '/admin%' AND is_internal = 0",
    );
  }
  if (excludeBots) {
    baseConditions.push("is_bot = 0");
  }
  const whereFor = (extra: string[] = []) =>
    buildFilter([...baseConditions, ...extra], [...baseParams]);
  // Heartbeats extend session duration but are not user-facing events; exclude
  // them from event totals, trends, and breakdowns.
  const viewWhereFor = (extra: string[] = []) =>
    whereFor(["event != 'heartbeat'", ...extra]);

  const totalFilter = viewWhereFor();
  const totalRow = await db
    .prepare(`SELECT COUNT(*) AS count FROM events${totalFilter.where}`)
    .bind(...totalFilter.params)
    .first<{ count: number }>();

  const byEventFilter = viewWhereFor();
  const byEvent = await db
    .prepare(
      `SELECT event, COUNT(*) AS count FROM events${byEventFilter.where} GROUP BY event ORDER BY count DESC, event ASC`,
    )
    .bind(...byEventFilter.params)
    .all<{ event: string; count: number }>();

  const productFilter = viewWhereFor(["product_slug IS NOT NULL"]);
  const byProduct = await db
    .prepare(
      `SELECT product_slug, COUNT(*) AS count FROM events${productFilter.where} GROUP BY product_slug ORDER BY count DESC, product_slug ASC`,
    )
    .bind(...productFilter.params)
    .all<{ product_slug: string; count: number }>();

  const pathFilter = viewWhereFor(["event = 'pageview'", "path IS NOT NULL"]);
  const byPath = await db
    .prepare(
      `SELECT path, COUNT(*) AS count FROM events${pathFilter.where} GROUP BY path ORDER BY count DESC, path ASC LIMIT 50`,
    )
    .bind(...pathFilter.params)
    .all<{ path: string; count: number }>();

  const countryFilter = viewWhereFor();
  const byCountry = await db
    .prepare(
      `SELECT country, COUNT(*) AS count FROM events${countryFilter.where} GROUP BY country ORDER BY count DESC`,
    )
    .bind(...countryFilter.params)
    .all<{ country: string | null; count: number }>();

  const referrerFilter = viewWhereFor(["event = 'pageview'"]);
  const byReferrer = await db
    .prepare(
      `SELECT referrer_host, COUNT(*) AS count FROM events${referrerFilter.where} GROUP BY referrer_host ORDER BY count DESC, referrer_host ASC LIMIT 50`,
    )
    .bind(...referrerFilter.params)
    .all<{ referrer_host: string | null; count: number }>();

  const buttonFilter = viewWhereFor([
    "event = 'button_click'",
    "button IS NOT NULL",
  ]);
  const byButton = await db
    .prepare(
      `SELECT button, COUNT(*) AS count FROM events${buttonFilter.where} GROUP BY button ORDER BY count DESC, button ASC LIMIT 50`,
    )
    .bind(...buttonFilter.params)
    .all<{ button: string; count: number }>();

  const entityFilter = viewWhereFor([
    "event = 'node_view'",
    "entity_id IS NOT NULL",
  ]);
  const byEntity = await db
    .prepare(
      `SELECT source_id, entity_id, entity_type, MAX(entity_title) AS entity_title, COUNT(*) AS count FROM events${entityFilter.where} GROUP BY source_id, entity_id, entity_type ORDER BY count DESC, entity_id ASC LIMIT 50`,
    )
    .bind(...entityFilter.params)
    .all<{
      source_id: string | null;
      entity_id: string;
      entity_type: string | null;
      entity_title: string | null;
      count: number;
    }>();

  const utmFilter = viewWhereFor([
    "event = 'pageview'",
    "(utm_source IS NOT NULL OR utm_medium IS NOT NULL OR utm_campaign IS NOT NULL)",
  ]);
  const byUtm = await db
    .prepare(
      `SELECT utm_source, utm_medium, utm_campaign, COUNT(*) AS count FROM events${utmFilter.where} GROUP BY utm_source, utm_medium, utm_campaign ORDER BY count DESC LIMIT 50`,
    )
    .bind(...utmFilter.params)
    .all<{
      utm_source: string | null;
      utm_medium: string | null;
      utm_campaign: string | null;
      count: number;
    }>();

  const landingFilter = viewWhereFor(["event = 'pageview'"]);
  const byLanding = await db
    .prepare(
      `SELECT landing_page, COUNT(*) AS count FROM events${landingFilter.where} GROUP BY landing_page ORDER BY count DESC, landing_page ASC LIMIT 50`,
    )
    .bind(...landingFilter.params)
    .all<{ landing_page: string | null; count: number }>();

  const scrollFilter = viewWhereFor([
    "event = 'article_scroll'",
    "scroll_depth IS NOT NULL",
  ]);
  const byScrollDepth = await db
    .prepare(
      `SELECT scroll_depth AS depth, COUNT(*) AS count FROM events${scrollFilter.where} GROUP BY scroll_depth ORDER BY scroll_depth ASC`,
    )
    .bind(...scrollFilter.params)
    .all<{ depth: number; count: number }>();

  const exitFilter = viewWhereFor([
    "event = 'pageview'",
    "session_id IS NOT NULL",
    "path IS NOT NULL",
  ]);
  const byExit = await db
    .prepare(
      `SELECT path, COUNT(*) AS count FROM (SELECT path, ROW_NUMBER() OVER (PARTITION BY session_id ORDER BY id DESC) AS rn FROM events${exitFilter.where}) WHERE rn = 1 GROUP BY path ORDER BY count DESC, path ASC LIMIT 50`,
    )
    .bind(...exitFilter.params)
    .all<{ path: string; count: number }>();

  const deviceFilter = viewWhereFor(["event = 'pageview'"]);
  const byDevice = await db
    .prepare(
      `SELECT CASE WHEN viewport_width IS NULL THEN 'unknown' WHEN viewport_width < 768 THEN 'mobile' ELSE 'desktop' END AS device, COUNT(*) AS count FROM events${deviceFilter.where} GROUP BY device ORDER BY count DESC, device ASC`,
    )
    .bind(...deviceFilter.params)
    .all<{ device: string; count: number }>();

  const viewportFilter = viewWhereFor([
    "event = 'pageview'",
    "viewport_width IS NOT NULL",
  ]);
  const byViewport = await db
    .prepare(
      `SELECT viewport_width AS width, COUNT(*) AS count FROM events${viewportFilter.where} GROUP BY viewport_width ORDER BY count DESC, viewport_width ASC LIMIT 50`,
    )
    .bind(...viewportFilter.params)
    .all<{ width: number; count: number }>();

  const engagementFilter = whereFor([
    "event = 'engagement'",
    "path IS NOT NULL",
    "visible_ms IS NOT NULL",
    "active_ms IS NOT NULL",
  ]);
  const engagementRows = await db
    .prepare(
      `SELECT path, open_ms, visible_ms, active_ms FROM events${engagementFilter.where}`,
    )
    .bind(...engagementFilter.params)
    .all<{
      path: string | null;
      open_ms: number | null;
      visible_ms: number | null;
      active_ms: number | null;
    }>();
  const byPathEngagement = aggregatePathEngagement(
    engagementRows.results ?? [],
  );

  // Group days in the viewer's local timezone (JS getTimezoneOffset minutes).
  const tzModifier = `${-tzOffset} minutes`;
  const dayFilter = viewWhereFor();
  const byDay = await db
    .prepare(
      `SELECT substr(datetime(ts, ?), 1, 10) AS day, COUNT(*) AS count, SUM(CASE WHEN event = 'pageview' THEN 1 ELSE 0 END) AS pageviews, COUNT(DISTINCT visitor_id) AS visitors, COUNT(DISTINCT session_id) AS sessions FROM events${dayFilter.where} GROUP BY day ORDER BY day ASC`,
    )
    .bind(tzModifier, ...dayFilter.params)
    .all<{
      day: string;
      count: number;
      pageviews: number;
      visitors: number;
      sessions: number;
    }>();

  const visitorFilter = whereFor(["visitor_id IS NOT NULL"]);
  const uniqueVisitorRow = await db
    .prepare(
      `SELECT COUNT(DISTINCT visitor_id) AS count FROM events${visitorFilter.where}`,
    )
    .bind(...visitorFilter.params)
    .first<{ count: number }>();

  const sessionFilter = whereFor(["session_id IS NOT NULL"]);
  const sessionRow = await db
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS count FROM events${sessionFilter.where}`,
    )
    .bind(...sessionFilter.params)
    .first<{ count: number }>();

  const sessionStatsFilter = whereFor(["session_id IS NOT NULL"]);
  const sessionStatsRow = await db
    .prepare(
      `SELECT AVG(duration_ms) AS avg_duration_ms, AVG(pageviews) AS avg_pages_per_session, SUM(CASE WHEN pageviews <= 1 AND duration_ms < 10000 THEN 1 ELSE 0 END) AS bounce_sessions, COUNT(*) AS session_count FROM (SELECT session_id, (julianday(MAX(ts)) - julianday(MIN(ts))) * 86400000 AS duration_ms, SUM(CASE WHEN event = 'pageview' THEN 1 ELSE 0 END) AS pageviews FROM events${sessionStatsFilter.where} GROUP BY session_id)`,
    )
    .bind(...sessionStatsFilter.params)
    .first<{
      avg_duration_ms: number | null;
      avg_pages_per_session: number | null;
      bounce_sessions: number | null;
      session_count: number | null;
    }>();

  const uniqueVisitors = Number(uniqueVisitorRow?.count ?? 0);
  const sessionCount = Number(sessionRow?.count ?? 0);
  const bounceSessions = Number(sessionStatsRow?.bounce_sessions ?? 0);
  const bounceRate = Number(sessionStatsRow?.session_count ?? 0)
    ? (bounceSessions / Number(sessionStatsRow?.session_count ?? 1)) * 100
    : 0;

  let newVisitors = uniqueVisitors;
  let returningVisitors = 0;
  const visitorBaseWhere = [
    "visitor_id IS NOT NULL",
    ...(excludeBots ? ["is_bot = 0"] : []),
    ...(excludeAdmin ? ["is_internal = 0"] : []),
  ].join(" AND ");
  if (from) {
    const newSql = to
      ? `SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE ${visitorBaseWhere} GROUP BY visitor_id HAVING MIN(ts) >= ? AND MIN(ts) < ?)`
      : `SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE ${visitorBaseWhere} GROUP BY visitor_id HAVING MIN(ts) >= ?)`;
    const newParams = to ? [from, to] : [from];
    const newRow = await db
      .prepare(newSql)
      .bind(...newParams)
      .first<{ count: number }>();
    const returningSql = to
      ? `SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE ${visitorBaseWhere} GROUP BY visitor_id HAVING MIN(ts) < ? AND SUM(CASE WHEN ts >= ? AND ts < ? THEN 1 ELSE 0 END) > 0)`
      : `SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE ${visitorBaseWhere} GROUP BY visitor_id HAVING MIN(ts) < ? AND MAX(ts) >= ?)`;
    const returningParams = to ? [from, from, to] : [from, from];
    const returningRow = await db
      .prepare(returningSql)
      .bind(...returningParams)
      .first<{ count: number }>();
    newVisitors = Number(newRow?.count ?? 0);
    returningVisitors = Number(returningRow?.count ?? 0);
  } else {
    const returningRow = await db
      .prepare(
        `SELECT COUNT(*) AS count FROM (SELECT visitor_id FROM events WHERE ${visitorBaseWhere} GROUP BY visitor_id HAVING COUNT(DISTINCT session_id) > 1)`,
      )
      .first<{ count: number }>();
    returningVisitors = Number(returningRow?.count ?? 0);
    newVisitors = Math.max(0, uniqueVisitors - returningVisitors);
  }

  const eventCount = (name: string) =>
    Number(byEvent.results?.find((row) => row.event === name)?.count ?? 0);
  const pageviews = eventCount("pageview");
  const productViews = eventCount("product_view");
  const addToCarts = eventCount("add_to_cart");
  const checkouts = eventCount("checkout_view");

  const orderConditions = ["status = 'paid'"];
  const orderParams: unknown[] = [];
  if (from) {
    orderConditions.push("COALESCE(paid_at, created_at) >= ?");
    orderParams.push(from);
  }
  if (to) {
    orderConditions.push("COALESCE(paid_at, created_at) < ?");
    orderParams.push(to);
  }
  const orderFilter = buildFilter(orderConditions, orderParams);
  const orderStats = await db
    .prepare(
      `SELECT COUNT(*) AS count, COALESCE(SUM(total_cents), 0) AS revenue_cents FROM orders${orderFilter.where}`,
    )
    .bind(...orderFilter.params)
    .first<{ count: number; revenue_cents: number }>();
  const orders = Number(orderStats?.count ?? 0);
  const revenueCents = Number(orderStats?.revenue_cents ?? 0);

  return json({
    total: Number(totalRow?.count ?? 0),
    days: days ?? null,
    from: from ?? null,
    to: to ?? null,
    pageviews,
    uniqueVisitors,
    sessions: sessionCount,
    orders,
    revenue: revenueCents / 100,
    avgSessionDurationMs: Number(sessionStatsRow?.avg_duration_ms ?? 0),
    avgPagesPerSession: Number(sessionStatsRow?.avg_pages_per_session ?? 0),
    bounceRate,
    newVsReturning: { new: newVisitors, returning: returningVisitors },
    funnel: {
      pageviews,
      productViews,
      addToCarts,
      checkouts,
      orders,
    },
    byEvent: byEvent.results ?? [],
    byProduct: byProduct.results ?? [],
    byPath: byPath.results ?? [],
    byPathEngagement,
    byCountry: byCountry.results ?? [],
    byReferrer: byReferrer.results ?? [],
    byButton: byButton.results ?? [],
    byEntity: byEntity.results ?? [],
    byUtm: byUtm.results ?? [],
    byLanding: byLanding.results ?? [],
    byScrollDepth: byScrollDepth.results ?? [],
    byExit: byExit.results ?? [],
    byDevice: byDevice.results ?? [],
    byViewport: byViewport.results ?? [],
    byDay: byDay.results ?? [],
  });
}
