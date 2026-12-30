import { describe, it, expect, vi } from 'vitest';
import { handleEvents, handleSummary } from '../../src/router/analytics';
import type { D1Database, D1PreparedStatement } from '../../src/types/d1';

type Query = { sql: string; values: unknown[] };

function mockReadDb(handlers: {
  first?: (sql: string, values: unknown[]) => unknown;
  all?: (sql: string, values: unknown[]) => unknown[];
}) {
  const queries: Query[] = [];
  const prepare = vi.fn((sql: string): D1PreparedStatement => {
    const make = (values: unknown[]): D1PreparedStatement => ({
      bind: vi.fn((...next: unknown[]) => make(next)),
      run: vi.fn(async () => ({ success: true })),
      first: vi.fn(async () => {
        queries.push({ sql, values });
        return handlers.first?.(sql, values) ?? null;
      }),
      all: vi.fn(async () => {
        queries.push({ sql, values });
        return { results: handlers.all?.(sql, values) ?? [] };
      })
    });
    return make([]);
  });
  const db: D1Database = { prepare, batch: vi.fn(async () => []) };
  return { db, queries };
}

async function readJson(res: Response) {
  return res.json() as Promise<any>;
}

describe('router/analytics.ts handleEvents', () => {
  it('returns events + total with default pagination, newest first', async () => {
    const rows = [
      {
        id: 2,
        ts: '2026-12-14T10:00:00.000Z',
        event: 'product_view',
        path: '/store/a',
        product_slug: 'a',
        price: 50,
        referrer_host: null,
        country: 'US'
      }
    ];
    const { db, queries } = mockReadDb({
      first: (sql) => (sql.includes('COUNT(*)') ? { count: 12 } : null),
      all: (sql) => (sql.includes('LIMIT ? OFFSET ?') ? rows : [])
    });
    const res = await handleEvents(new URL('http://local.test/api/v1/psychopompos/events'), {
      ANALYTICS_DB: db
    });
    expect(res.status).toBe(200);
    expect(await readJson(res)).toEqual({ events: rows, total: 12, limit: 100, offset: 0 });
    const select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('ORDER BY id DESC');
    expect(select.sql).toContain('visitor_id, session_id');
    expect(select.sql).toContain('button, viewport_width');
    expect(select.sql).toContain('source_id, entity_id, entity_type, entity_title');
    expect(select.sql).toContain('utm_source, utm_medium, utm_campaign');
    expect(select.sql).toContain('landing_page, referrer_url');
    expect(select.sql).toContain('square_size, cube_order, scroll_depth');
    expect(select.values).toEqual([100, 0]);
  });

  it('filters by visitor_id and session_id', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 1 }), all: () => [] });
    const url = new URL(
      'http://local.test/api/v1/psychopompos/events?visitor_id=v-12345678&session_id=s-12345678'
    );
    const res = await handleEvents(url, { ANALYTICS_DB: db });
    expect(res.status).toBe(200);
    const select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('visitor_id = ?');
    expect(select.sql).toContain('session_id = ?');
    expect(select.values.slice(0, 2)).toEqual(['v-12345678', 's-12345678']);
  });

  it('filters by visitor_prefix', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleEvents(
      new URL('http://local.test/api/v1/psychopompos/events?visitor_prefix=b5dfa136'),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('visitor_id LIKE ?');
    expect(select.values.slice(0, 1)).toEqual(['b5dfa136%']);
  });

  it('filters by source_id and entity_id', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleEvents(
      new URL(
        'http://local.test/api/v1/psychopompos/events?event=node_view&source_id=sefer_yetzirah&entity_id=left_eye'
      ),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('source_id = ?');
    expect(select.sql).toContain('entity_id = ?');
    expect(select.values.slice(0, 3)).toEqual(['node_view', 'sefer_yetzirah', 'left_eye']);
  });

  it('supports search, path, referrer, device, sort and exclude_admin filters', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleEvents(
      new URL(
        'http://local.test/api/v1/psychopompos/events?q=node&path=/human-body/front&referrer=direct&device=mobile&exclude_admin=1&sort=asc&from=2026-12-01'
      ),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('ORDER BY id ASC');
    expect(select.sql).toContain('path = ?');
    expect(select.sql).toContain('referrer_host IS NULL');
    expect(select.sql).toContain('viewport_width IS NOT NULL AND viewport_width < 768');
    expect(select.sql).toContain("NOT LIKE '/admin%'");
    expect(select.sql).toContain('event LIKE ? ESCAPE');
  });

  it('applies event, product_slug, since, limit and offset filters', async () => {
    const { db, queries } = mockReadDb({
      first: () => ({ count: 3 }),
      all: () => []
    });
    const url = new URL(
      'http://local.test/api/v1/psychopompos/events?event=product_view&product_slug=taped-up-odd-cross&since=2026-12-01&limit=25&offset=50'
    );
    const res = await handleEvents(url, { ANALYTICS_DB: db });
    expect(res.status).toBe(200);
    const body = await readJson(res);
    expect(body).toMatchObject({ total: 3, limit: 25, offset: 50 });
    const select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('event = ?');
    expect(select.sql).toContain('product_slug = ?');
    expect(select.sql).toContain('ts >= ?');
    expect(select.values.slice(0, 3)).toEqual([
      'product_view',
      'taped-up-odd-cross',
      '2026-12-01T00:00:00.000Z'
    ]);
    expect(select.values.slice(3)).toEqual([25, 50]);
  });

  it('excludes heartbeats by default, supports include_heartbeat and exclude_bots', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    await handleEvents(new URL('http://local.test/api/v1/psychopompos/events'), {
      ANALYTICS_DB: db
    });
    let select = queries.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain("event != 'heartbeat'");
    const { db: db2, queries: q2 } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    await handleEvents(
      new URL(
        'http://local.test/api/v1/psychopompos/events?include_heartbeat=1&exclude_bots=1&exclude_admin=1'
      ),
      { ANALYTICS_DB: db2 }
    );
    select = q2.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).not.toContain("event != 'heartbeat'");
    expect(select.sql).toContain('is_bot = 0');
    expect(select.sql).toContain('is_internal = 0');
    const { db: db3, queries: q3 } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    await handleEvents(
      new URL('http://local.test/api/v1/psychopompos/events?event=heartbeat'),
      { ANALYTICS_DB: db3 }
    );
    select = q3.find((q) => q.sql.includes('LIMIT ? OFFSET ?'))!;
    expect(select.sql).toContain('event = ?');
  });

  it('rejects invalid query parameters', async () => {
    const { db } = mockReadDb({});
    for (const qs of [
      'limit=0',
      'limit=501',
      'limit=abc',
      'offset=-1',
      'event=Bad%20Name',
      'since=not-a-date'
    ]) {
      const res = await handleEvents(new URL(`http://local.test/api/v1/psychopompos/events?${qs}`), {
        ANALYTICS_DB: db
      });
      expect(res.status, qs).toBe(400);
      expect((await readJson(res)).error.code).toBe('invalid_param');
    }
  });

  it('returns 503 service_unavailable without a DB binding', async () => {
    const res = await handleEvents(new URL('http://local.test/api/v1/psychopompos/events'), {});
    expect(res.status).toBe(503);
    expect((await readJson(res)).error.code).toBe('service_unavailable');
  });
});

describe('router/analytics.ts handleSummary', () => {
  it('returns total and grouped counts', async () => {
    const { db, queries } = mockReadDb({
      first: (sql) => {
        if (sql.includes('FROM orders')) return { count: 2, revenue_cents: 12345 };
        if (sql.includes('HAVING COUNT(DISTINCT session_id) > 1')) return { count: 1 };
        if (sql.includes('COUNT(DISTINCT visitor_id)')) return { count: 4 };
        if (sql.includes('COUNT(DISTINCT session_id)')) return { count: 6 };
        if (sql.includes('AVG(duration_ms)'))
          return {
            avg_duration_ms: 12345,
            avg_pages_per_session: 2.5,
            bounce_sessions: 3,
            session_count: 6
          };
        if (sql.includes('COUNT(*)')) return { count: 7 };
        return null;
      },
      all: (sql) => {
        if (sql.includes('GROUP BY event')) return [{ event: 'pageview', count: 5 }];
        if (sql.includes('GROUP BY product_slug'))
          return [{ product_slug: 'a', count: 1 }];
        if (sql.includes('ROW_NUMBER() OVER')) return [{ path: '/articles', count: 2 }];
        if (sql.includes('GROUP BY path')) return [{ path: '/store', count: 3 }];
        if (sql.includes('GROUP BY country')) return [{ country: 'US', count: 7 }];
        if (sql.includes('GROUP BY referrer_host'))
          return [{ referrer_host: 'google.com', count: 2 }];
        if (sql.includes('GROUP BY button')) return [{ button: 'Add to cart', count: 2 }];
        if (sql.includes('GROUP BY source_id, entity_id, entity_type'))
          return [
            {
              source_id: 'sefer_yetzirah',
              entity_id: 'left_eye',
              entity_type: 'node',
              entity_title: 'Left Eye',
              count: 3
            }
          ];
        if (sql.includes('GROUP BY device')) return [{ device: 'mobile', count: 4 }];
        if (sql.includes('GROUP BY viewport_width')) return [{ width: 390, count: 4 }];
        if (sql.includes('GROUP BY utm_source, utm_medium, utm_campaign'))
          return [
            {
              utm_source: 'newsletter',
              utm_medium: 'email',
              utm_campaign: 'launch',
              count: 2
            }
          ];
        if (sql.includes('GROUP BY landing_page'))
          return [{ landing_page: '/articles', count: 3 }];
        if (sql.includes('GROUP BY day'))
          return [
            {
              day: '2026-12-14',
              count: 7,
              pageviews: 5,
              visitors: 4,
              sessions: 6
            }
          ];
        return [];
      }
    });
    const res = await handleSummary(new URL('http://local.test/api/v1/psychopompos/summary'), {
      ANALYTICS_DB: db
    });
    expect(res.status).toBe(200);
    expect(await readJson(res)).toEqual({
      total: 7,
      days: null,
      from: null,
      to: null,
      pageviews: 5,
      uniqueVisitors: 4,
      sessions: 6,
      orders: 2,
      revenue: 123.45,
      avgSessionDurationMs: 12345,
      avgPagesPerSession: 2.5,
      bounceRate: 50,
      newVsReturning: { new: 3, returning: 1 },
      funnel: {
        pageviews: 5,
        productViews: 0,
        addToCarts: 0,
        checkouts: 0,
        orders: 2
      },
      byEvent: [{ event: 'pageview', count: 5 }],
      byProduct: [{ product_slug: 'a', count: 1 }],
      byPath: [{ path: '/store', count: 3 }],
      byPathEngagement: [],
      byCountry: [{ country: 'US', count: 7 }],
      byReferrer: [{ referrer_host: 'google.com', count: 2 }],
      byButton: [{ button: 'Add to cart', count: 2 }],
      byEntity: [
        {
          source_id: 'sefer_yetzirah',
          entity_id: 'left_eye',
          entity_type: 'node',
          entity_title: 'Left Eye',
          count: 3
        }
      ],
      byUtm: [
        {
          utm_source: 'newsletter',
          utm_medium: 'email',
          utm_campaign: 'launch',
          count: 2
        }
      ],
      byLanding: [{ landing_page: '/articles', count: 3 }],
      byScrollDepth: [],
      byExit: [{ path: '/articles', count: 2 }],
      byDevice: [{ device: 'mobile', count: 4 }],
      byViewport: [{ width: 390, count: 4 }],
      byDay: [
        {
          day: '2026-12-14',
          count: 7,
          pageviews: 5,
          visitors: 4,
          sessions: 6
        }
      ]
    });
    // no since filter: queries bind no timestamp
    expect(queries.every((q) => !q.sql.includes('ts >= ?'))).toBe(true);
  });

  it('limits the window when days is supplied and validates it', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleSummary(
      new URL('http://local.test/api/v1/psychopompos/summary?days=7'),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const body = await readJson(res);
    expect(body.days).toBe(7);
    const totalQuery = queries.find((q) => q.sql.includes('COUNT(*)'))!;
    expect(totalQuery.sql).toContain('ts >= ?');
    const cutoff = Date.parse(totalQuery.values[0] as string);
    expect(Date.now() - cutoff).toBeGreaterThan(7 * 86_400_000 - 5000);
    expect(Date.now() - cutoff).toBeLessThan(7 * 86_400_000 + 5000);

    const bad = await handleSummary(
      new URL('http://local.test/api/v1/psychopompos/summary?days=400'),
      { ANALYTICS_DB: db }
    );
    expect(bad.status).toBe(400);
  });

  it('applies custom from/to and segment filters to summary queries', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleSummary(
      new URL(
        'http://local.test/api/v1/psychopompos/summary?from=2026-12-01T00:00:00.000Z&to=2026-12-08T00:00:00.000Z&path=/store&referrer=direct&device=mobile&exclude_admin=1'
      ),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const body = await readJson(res);
    expect(body.from).toBe('2026-12-01T00:00:00.000Z');
    expect(body.to).toBe('2026-12-08T00:00:00.000Z');
    const query = queries.find((q) => q.sql.includes('COUNT(*)'))!;
    expect(query.sql).toContain('ts >= ?');
    expect(query.sql).toContain('ts < ?');
    expect(query.sql).toContain('path = ?');
    expect(query.sql).toContain('referrer_host IS NULL');
    expect(query.sql).toContain('viewport_width IS NOT NULL AND viewport_width < 768');
    expect(query.sql).toContain("NOT LIKE '/admin%'");
    expect(query.values.slice(0, 3)).toEqual([
      '2026-12-01T00:00:00.000Z',
      '2026-12-08T00:00:00.000Z',
      '/store'
    ]);
  });

  it('computes new vs returning visitors for a window', async () => {
    const { db, queries } = mockReadDb({
      first: (sql) => {
        if (sql.includes('COUNT(DISTINCT visitor_id)')) return { count: 5 };
        if (sql.includes('COUNT(DISTINCT session_id)')) return { count: 8 };
        if (sql.includes('HAVING MIN(ts) >=')) return { count: 3 };
        if (sql.includes('HAVING MIN(ts) < ?')) return { count: 2 };
        if (sql.includes('COUNT(*)')) return { count: 9 };
        return null;
      },
      all: () => []
    });
    const res = await handleSummary(
      new URL('http://local.test/api/v1/psychopompos/summary?days=30'),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const body = await readJson(res);
    expect(body.uniqueVisitors).toBe(5);
    expect(body.sessions).toBe(8);
    expect(body.newVsReturning).toEqual({ new: 3, returning: 2 });
    const returningQuery = queries.find((q) => q.sql.includes('HAVING MIN(ts) < ?'))!;
    expect(returningQuery.values).toHaveLength(2);
    expect(returningQuery.values[0]).toBe(returningQuery.values[1]);
  });

  it('groups days in the requested local timezone and validates tz_offset', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleSummary(
      new URL('http://local.test/api/v1/psychopompos/summary?tz_offset=300'),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const dayQuery = queries.find((q) => q.sql.includes('datetime(ts, ?)'))!;
    expect(dayQuery.values[0]).toBe('-300 minutes');
    const bad = await handleSummary(
      new URL('http://local.test/api/v1/psychopompos/summary?tz_offset=abc'),
      { ANALYTICS_DB: db }
    );
    expect(bad.status).toBe(400);
  });

  it('filters bots, heartbeat events and internal visits appropriately', async () => {
    const { db, queries } = mockReadDb({ first: () => ({ count: 0 }), all: () => [] });
    const res = await handleSummary(
      new URL(
        'http://local.test/api/v1/psychopompos/summary?exclude_admin=1&exclude_bots=1'
      ),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const eventQuery = queries.find((q) => q.sql.includes('GROUP BY event'))!;
    expect(eventQuery.sql).toContain("event != 'heartbeat'");
    const sessionQuery = queries.find((q) => q.sql.includes('AVG(duration_ms)'))!;
    expect(sessionQuery.sql).not.toContain("event != 'heartbeat'");
    expect(queries.some((q) => q.sql.includes('is_bot = 0'))).toBe(true);
    expect(queries.some((q) => q.sql.includes('is_internal = 0'))).toBe(true);
  });

  it('aggregates median engagement time per path', async () => {
    const rows = [
      { path: '/articles/a', open_ms: 10000, visible_ms: 8000, active_ms: 6000 },
      { path: '/articles/a', open_ms: 30000, visible_ms: 12000, active_ms: 9000 },
      { path: '/articles/a', open_ms: 20000, visible_ms: 10000, active_ms: 3000 },
      { path: '/articles/b', open_ms: 5000, visible_ms: 4000, active_ms: 2000 },
      { path: '/articles/b', open_ms: 7000, visible_ms: 6000, active_ms: 5000 }
    ];
    const { db, queries } = mockReadDb({
      first: () => ({ count: 0 }),
      all: (sql) =>
        sql.includes('SELECT path, open_ms, visible_ms, active_ms FROM events') ? rows : []
    });
    const res = await handleSummary(
      new URL('http://local.test/api/v1/psychopompos/summary?exclude_bots=1'),
      { ANALYTICS_DB: db }
    );
    expect(res.status).toBe(200);
    const body = await readJson(res);
    expect(body.byPathEngagement).toEqual([
      {
        path: '/articles/a',
        views: 3,
        medianOpenMs: 20000,
        medianVisibleMs: 10000,
        medianActiveMs: 6000
      },
      {
        path: '/articles/b',
        views: 2,
        medianOpenMs: 6000,
        medianVisibleMs: 5000,
        medianActiveMs: 3500
      }
    ]);
    const engagementQuery = queries.find((q) =>
      q.sql.includes('SELECT path, open_ms, visible_ms, active_ms FROM events')
    )!;
    expect(engagementQuery.sql).toContain("event = 'engagement'");
    expect(engagementQuery.sql).toContain('is_bot = 0');
  });

  it('returns 503 service_unavailable without a DB binding', async () => {
    const res = await handleSummary(new URL('http://local.test/api/v1/psychopompos/summary'), {});
    expect(res.status).toBe(503);
    expect((await readJson(res)).error.code).toBe('service_unavailable');
  });
});
