import { describe, it, expect, vi, afterEach } from "vitest";
import {
  handleThemaEmail,
  handleThemaSigil,
} from "../../src/router/themaEmail";
import type { D1Database, D1PreparedStatement } from "../../src/types/d1";

function makePayload(overrides: Record<string, unknown> = {}) {
  return {
    email: "reader@example.com",
    chart_type: "thema_mundi",
    title: "Thema Mundi",
    chart_summary: "Thema: The Birth Figure\nAscendant: Cancer 15° 00′",
    chart: {
      ascendant: {
        name: "Ascendant",
        sign: "Cancer",
        signGlyph: "♋",
        degree: "15° 00′",
        house: 1,
      },
      midheaven: {
        name: "Midheaven",
        sign: "Aries",
        signGlyph: "♈",
        degree: "15° 00′",
        house: 10,
      },
      planets: [
        {
          glyph: "☉",
          name: "Sun",
          sign: "Leo",
          signGlyph: "♌",
          degree: "15° 00′",
          house: 2,
          retrograde: false,
        },
      ],
      aspects: ["☉ ⚹ ♀ sextile · 0.0°"],
    },
    reading: {
      rising: "Cancer rises at the horizon.",
      sun: "The Sun sits in Leo.",
      moon: "The Moon sits in Cancer.",
      loadedWedgesHeading: "The Planets",
      loadedWedges: ["Cancer–Capricorn axis."],
      planetsLead: "Other planets:",
      planetPlacements: ["Mercury in Virgo."],
      aspects: ["Sun in Leo sextiles Venus in Libra."],
      constitution: "Qumran ratios total 34 light to 29 darkness.",
      bodyIntro: "Body regions lit:",
      bodyLinks: [
        {
          region: "Chest and stomach",
          view: "Front atlas",
          href: "/human-body/front",
        },
      ],
      axis: "Axis: Cancer at the horizon.",
      wordCount: 120,
    },
    ...overrides,
  };
}

function postReq(body: unknown) {
  return new Request("http://local.test/api/v1/thema/email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function mockDb(row: { png_base64: string } | null = null) {
  const inserts: Array<{ sql: string; values: unknown[] }> = [];
  const prepare = vi.fn((sql: string): D1PreparedStatement => {
    const make = (values: unknown[]): D1PreparedStatement => ({
      bind: vi.fn((...next: unknown[]) => make(next)),
      run: vi.fn(async () => {
        if (sql.startsWith("INSERT")) inserts.push({ sql, values });
        return { success: true };
      }),
      first: vi.fn(async () =>
        sql.includes("SELECT png_base64") ? row : null,
      ),
      all: vi.fn(async () => ({ results: [] })),
    });
    return make([]);
  });
  const db: D1Database = { prepare, batch: vi.fn(async () => []) };
  return { db, inserts };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("router/themaEmail.ts handleThemaEmail", () => {
  it("sends the full reading email through Resend", async () => {
    const fetchMock = vi.fn(async () => Response.json({ id: "email_123" }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await handleThemaEmail(postReq(makePayload()), {
      RESEND_API_KEY: "re_test",
      CONTACT_FROM_EMAIL: "Nous Academy <reading@example.com>",
      CONTACT_TO_EMAIL: "inbox@example.com",
    });
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({ ok: true, id: "email_123" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://api.resend.com/emails");
    const body = JSON.parse(String(init.body));
    expect(body.from).toBe("Nous Academy <reading@example.com>");
    expect(body.to).toEqual(["reader@example.com"]);
    expect(body.reply_to).toBe("inbox@example.com");
    expect(body.subject).toBe("Your Thema reading — Thema Mundi");
    expect(body.text).toContain("THE RISING");
    expect(body.text).toContain("Mercury in Virgo.");
    expect(body.html).toContain("The Rising");
    expect(body.html).toContain(
      "https://nousacademy.github.io/human-body/front",
    );
    expect(body.html).toContain("Chart summary");
  });

  it("escapes reader-supplied/fragment text in the email HTML", async () => {
    const fetchMock = vi.fn(async () => Response.json({ id: "email_esc" }));
    vi.stubGlobal("fetch", fetchMock);
    const payload = makePayload();
    payload.reading.rising = "<script>alert(1)</script> Cancer rises.";
    const res = await handleThemaEmail(postReq(payload), {
      RESEND_API_KEY: "re_test",
    });
    expect(res.status).toBe(202);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(body.html).not.toContain("<script>alert(1)</script>");
    expect(body.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("returns 503 when RESEND_API_KEY is missing", async () => {
    const res = await handleThemaEmail(postReq(makePayload()), {});
    expect(res.status).toBe(503);
  });

  it("returns 400 for invalid payloads", async () => {
    const res = await handleThemaEmail(
      postReq(makePayload({ email: "not-an-email" })),
      { RESEND_API_KEY: "re_test" },
    );
    expect(res.status).toBe(400);
    const res2 = await handleThemaEmail(
      postReq(
        makePayload({ email: "reader@example.com", reading: { rising: "x" } }),
      ),
      { RESEND_API_KEY: "re_test" },
    );
    expect(res2.status).toBe(400);
  });

  it("returns 502 when Resend fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ message: "nope" }, { status: 500 })),
    );
    const res = await handleThemaEmail(postReq(makePayload()), {
      RESEND_API_KEY: "re_test",
    });
    expect(res.status).toBe(502);
    expect((await res.json()).error.code).toBe("service_unavailable");
  });

  it("hosts the sigil PNG and embeds its URL with alt text", async () => {
    const fetchMock = vi.fn(async () => Response.json({ id: "email_hosted" }));
    vi.stubGlobal("fetch", fetchMock);
    const { db, inserts } = mockDb();
    const res = await handleThemaEmail(
      postReq(makePayload({ sigil_png_base64: "iVBORw0KGgo=" })),
      { RESEND_API_KEY: "re_test", ANALYTICS_DB: db },
    );
    expect(res.status).toBe(202);
    expect(inserts).toHaveLength(1);
    expect(inserts[0].values[1]).toBe("iVBORw0KGgo=");
    const body = JSON.parse(
      String(
        (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body,
      ),
    );
    expect(body.attachments).toBeUndefined();
    const match =
      /src="http:\/\/local\.test\/api\/v1\/thema\/sigil\/([0-9a-f-]{36})\.png"/.exec(
        body.html,
      );
    expect(match).not.toBeNull();
    expect(body.html).toContain('alt="Your chart sigil"');
    expect(body.text).toContain(
      "Your chart sigil: http://local.test/api/v1/thema/sigil/",
    );
  });

  it("serves a hosted sigil PNG from D1", async () => {
    const png = Buffer.from("PNGDATA").toString("base64");
    const { db } = mockDb({ png_base64: png });
    const res = await handleThemaSigil(
      new URL(
        "http://local.test/api/v1/thema/sigil/11111111-2222-4333-8444-555555555555.png",
      ),
      { ANALYTICS_DB: db },
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect(res.headers.get("Cache-Control")).toContain("immutable");
    expect(Buffer.from(await res.arrayBuffer()).toString()).toBe("PNGDATA");
    const missing = await handleThemaSigil(
      new URL("http://local.test/api/v1/thema/sigil/not-a-uuid.png"),
      { ANALYTICS_DB: db },
    );
    expect(missing.status).toBe(404);
    const noStore = await handleThemaSigil(
      new URL(
        "http://local.test/api/v1/thema/sigil/11111111-2222-4333-8444-555555555555.png",
      ),
      {},
    );
    expect(noStore.status).toBe(503);
  });
});
