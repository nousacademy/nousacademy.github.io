import { describe, it, expect, vi } from "vitest";
import { handleTrack } from "../../src/router/analytics";
import type { D1Database, D1PreparedStatement } from "../../src/types/d1";

function makeRequest(body: unknown, cf?: { country?: string }) {
  const req = new Request("http://local.test/api/v1/psychopompos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 (Test Browser)",
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  if (cf) Object.defineProperty(req, "cf", { value: cf });
  return req;
}

function mockDb() {
  const statements: Array<{ sql: string; values: unknown[] }> = [];
  const prepare = vi.fn((sql: string): D1PreparedStatement => {
    const make = (values: unknown[]): D1PreparedStatement => ({
      bind: vi.fn((...next: unknown[]) => make(next)),
      run: vi.fn(async () => {
        statements.push({ sql, values });
        return { success: true };
      }),
      first: vi.fn(async () => null),
      all: vi.fn(async () => ({ results: [] })),
    });
    return make([]);
  });
  const batch = vi.fn(async (stmts: D1PreparedStatement[]) => {
    for (const s of stmts) await s.run();
    return [];
  });
  const db: D1Database = { prepare, batch };
  return { db, prepare, batch, statements };
}

async function readJson(res: Response) {
  return res.json() as Promise<any>;
}

describe("router/analytics.ts handleTrack", () => {
  it("inserts a single valid event and returns 202", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest(
        {
          event: "product_view",
          path: "/store/a",
          product_slug: "a",
          price: 24.99,
        },
        { country: "US" },
      ),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(await readJson(res)).toEqual({ ok: true, stored: 1 });
    expect(statements).toHaveLength(1);
    expect(statements[0].sql).toContain("INSERT INTO events");
    const values = statements[0].values;
    expect(values[1]).toBe("product_view");
    expect(values[2]).toBe("/store/a");
    expect(values[3]).toBe("a");
    expect(values[4]).toBe(24.99);
    expect(values[6]).toBe("US");
    expect(values[7]).toBeNull();
    expect(values[8]).toBeNull();
  });

  it("stores referrer_host when provided", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "pageview",
        path: "/",
        referrer_host: "news.ycombinator.com",
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(statements[0].values[5]).toBe("news.ycombinator.com");
  });

  it("stores visitor_id and session_id when provided", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "pageview",
        path: "/",
        visitor_id: "11111111-2222-4333-8444-555555555555",
        session_id: "session-abc-123",
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(statements[0].values[7]).toBe(
      "11111111-2222-4333-8444-555555555555",
    );
    expect(statements[0].values[8]).toBe("session-abc-123");
  });

  it("stores button and viewport_width when provided", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "button_click",
        path: "/store/a",
        button: "Add to cart",
        viewport_width: 390,
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(statements[0].values[1]).toBe("button_click");
    expect(statements[0].values[9]).toBe("Add to cart");
    expect(statements[0].values[10]).toBe(390);
  });

  it("stores source, entity id, type and title when provided", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "node_view",
        path: "/human-body/front",
        source_id: "sefer_yetzirah",
        entity_id: "left_eye",
        entity_type: "node",
        entity_title: "Left Eye",
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(statements).toHaveLength(1);
    expect(statements[0].values.slice(11, 15)).toEqual([
      "sefer_yetzirah",
      "left_eye",
      "node",
      "Left Eye",
    ]);
  });

  it("stores attribution and interaction fields when provided", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "magic_square_order",
        path: "/magic/squares",
        square_size: 4,
        utm_source: "newsletter",
        utm_medium: "email",
        utm_campaign: "launch",
        landing_page: "/?utm_source=newsletter",
        referrer_url: "https://example.com/post",
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(statements[0].values.slice(15, 25)).toEqual([
      "newsletter",
      "email",
      "launch",
      "/?utm_source=newsletter",
      "https://example.com/post",
      4,
      null,
      null,
      0,
      0,
    ]);
    expect(statements[0].values.slice(25)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("flags bot user agents and internal events", async () => {
    const { db, statements } = mockDb();
    const botReq = new Request("http://local.test/api/v1/psychopompos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      },
      body: JSON.stringify({ event: "pageview", path: "/" }),
    });
    const botRes = await handleTrack(botReq, { ANALYTICS_DB: db });
    expect(botRes.status).toBe(202);
    expect(statements[0].values.slice(23, 25)).toEqual([1, 0]);

    const internalReq = makeRequest({
      event: "pageview",
      path: "/",
      internal: true,
    });
    const internalRes = await handleTrack(internalReq, { ANALYTICS_DB: db });
    expect(internalRes.status).toBe(202);
    expect(statements[1].values.slice(23, 25)).toEqual([0, 1]);
  });

  it("upserts engagement events by view_id with duration fields", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "engagement",
        path: "/articles/throne-of-apollo",
        view_id: "view-12345678",
        open_ms: 35000,
        visible_ms: 15000,
        active_ms: 12000,
        visitor_id: "11111111-2222-4333-8444-555555555555",
        session_id: "session-abc-123",
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(statements).toHaveLength(1);
    expect(statements[0].sql).toContain("ON CONFLICT(view_id) DO UPDATE");
    const values = statements[0].values;
    expect(values[1]).toBe("engagement");
    expect(values[2]).toBe("/articles/throne-of-apollo");
    expect(values.slice(25)).toEqual([
      "view-12345678",
      35000,
      15000,
      12000,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("ignores engagement-only fields on other event types", async () => {
    const { db, statements } = mockDb();
    await handleTrack(
      makeRequest({
        event: "pageview",
        path: "/",
        view_id: "view-12345678",
        open_ms: 5000,
        visible_ms: 5000,
        active_ms: 5000,
      }),
      { ANALYTICS_DB: db },
    );
    expect(statements[0].values.slice(25)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("rejects malformed button and viewport_width values", async () => {
    const { db, statements } = mockDb();
    const badButton = await handleTrack(
      makeRequest({ event: "button_click", button: "   " }),
      { ANALYTICS_DB: db },
    );
    expect(badButton.status).toBe(400);
    const badWidth = await handleTrack(
      makeRequest({ event: "button_click", viewport_width: 0 }),
      { ANALYTICS_DB: db },
    );
    expect(badWidth.status).toBe(400);
    const badEntityType = await handleTrack(
      makeRequest({ event: "node_view", entity_type: "organ" }),
      { ANALYTICS_DB: db },
    );
    expect(badEntityType.status).toBe(400);
    const badSource = await handleTrack(
      makeRequest({ event: "node_view", source_id: "not_a_real_source" }),
      { ANALYTICS_DB: db },
    );
    expect(badSource.status).toBe(400);
    expect(statements).toHaveLength(0);
  });

  it("rejects malformed visitor_id / session_id", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({ event: "pageview", visitor_id: "bad id!" }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(400);
    expect(statements).toHaveLength(0);
  });

  it("inserts a batch of events via batch()", async () => {
    const { db, batch, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        events: [
          { event: "pageview", path: "/" },
          { event: "store_view", path: "/store" },
        ],
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(await readJson(res)).toEqual({ ok: true, stored: 2 });
    expect(batch).toHaveBeenCalledTimes(1);
    expect(statements).toHaveLength(2);
    expect(statements.map((s) => s.values[1])).toEqual([
      "pageview",
      "store_view",
    ]);
  });

  it("rejects invalid JSON with invalid_param", async () => {
    const { db } = mockDb();
    const res = await handleTrack(makeRequest("not json"), {
      ANALYTICS_DB: db,
    });
    expect(res.status).toBe(400);
    expect((await readJson(res)).error.code).toBe("invalid_param");
  });

  it("rejects bad event names and oversized batches", async () => {
    const { db, statements } = mockDb();
    const badName = await handleTrack(makeRequest({ event: "Bad Name!" }), {
      ANALYTICS_DB: db,
    });
    expect(badName.status).toBe(400);
    const tooMany = Array.from({ length: 21 }, () => ({ event: "pageview" }));
    const badBatch = await handleTrack(makeRequest({ events: tooMany }), {
      ANALYTICS_DB: db,
    });
    expect(badBatch.status).toBe(400);
    expect(statements).toHaveLength(0);
  });

  it("accepts and drops when no D1 binding is configured", async () => {
    const res = await handleTrack(
      makeRequest({ event: "pageview", path: "/" }),
      {},
    );
    expect(res.status).toBe(202);
    expect(await readJson(res)).toEqual({ ok: true, stored: 0 });
  });

  it("stores email and birth chart tracking fields on chart_tracked events", async () => {
    const { db, statements } = mockDb();
    const res = await handleTrack(
      makeRequest({
        event: "chart_tracked",
        path: "/magic/thema",
        email: "reader@example.com",
        chart_type: "birth",
        chart_summary: "Ascendant: Scorpio 25°...",
        birth_date: "1990-07-15",
        birth_time: "08:30",
        birth_place: "Athens, Greece",
        birth_lat: 37.9838,
        birth_lon: 23.7275,
        birth_tz: "Europe/Athens",
      }),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    const values = statements[0].values;
    expect(values.slice(29)).toEqual([
      "reader@example.com",
      "birth",
      "Ascendant: Scorpio 25°...",
      "1990-07-15",
      "08:30",
      "Athens, Greece",
      37.9838,
      23.7275,
      "Europe/Athens",
    ]);
  });

  it("ignores email/chart fields on non chart_tracked events", async () => {
    const { db, statements } = mockDb();
    await handleTrack(
      makeRequest({
        event: "pageview",
        path: "/magic/thema",
        email: "reader@example.com",
        chart_type: "birth",
        chart_summary: "should not store",
      }),
      { ANALYTICS_DB: db },
    );
    expect(statements[0].values.slice(29)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("rejects malformed email and chart fields", async () => {
    const { db, statements } = mockDb();
    const badEmail = await handleTrack(
      makeRequest({
        event: "chart_tracked",
        email: "not-an-email",
        chart_type: "birth",
      }),
      { ANALYTICS_DB: db },
    );
    expect(badEmail.status).toBe(400);
    const badType = await handleTrack(
      makeRequest({
        event: "chart_tracked",
        email: "a@b.co",
        chart_type: "unknown",
      }),
      { ANALYTICS_DB: db },
    );
    expect(badType.status).toBe(400);
    const badLat = await handleTrack(
      makeRequest({ event: "chart_tracked", email: "a@b.co", birth_lat: 120 }),
      { ANALYTICS_DB: db },
    );
    expect(badLat.status).toBe(400);
    expect(statements).toHaveLength(0);
  });
});
