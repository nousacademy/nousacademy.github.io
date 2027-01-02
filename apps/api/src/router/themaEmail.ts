import { apiError } from "../utils/errors";
import { invalidParam, json } from "../utils/http";
import {
  ThemaEmailSchema,
  type ThemaEmailPayload,
} from "../schema/themaEmail.zod";
import type { WorkerEnv } from "../utils/cors";
import { contactFromEmail, contactToEmail } from "./contact";

const RESEND_API = "https://api.resend.com/emails";
const SITE_URL = "https://nousacademy.github.io";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function absoluteSiteUrl(path: string): string {
  return path.startsWith("http")
    ? path
    : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function buildText(
  payload: ThemaEmailPayload,
  sigilUrl: string | null,
): string {
  const r = payload.reading;
  return [
    "Thema — The Birth Figure",
    `${payload.title} — your full reading`,
    "",
    "THE RISING",
    r.rising,
    "",
    "SUN AND MOON",
    r.sun,
    "",
    r.moon,
    "",
    r.loadedWedgesHeading.toUpperCase(),
    ...r.loadedWedges,
    r.planetsLead,
    ...r.planetPlacements,
    "",
    "ASPECTS",
    ...r.aspects,
    "",
    "CONSTITUTION",
    r.constitution,
    "",
    "THE BODY",
    r.bodyIntro,
    ...r.bodyLinks.map(
      (link) => `- ${link.region}: ${absoluteSiteUrl(link.href)}`,
    ),
    "",
    "THE AXIS",
    r.axis,
    "",
    "CHART SUMMARY",
    payload.chart_summary,
    ...(sigilUrl
      ? ["", `Your chart sigil: ${sigilUrl}`]
      : payload.sigil_png_base64
        ? ["", "Chart sigil attached as PNG."]
        : []),
    "",
    "You received this because you asked for your full reading at " +
      `${SITE_URL}/magic/thema.`,
    "Occasional essays from Nous Academy. Unsubscribe anytime by replying to this email.",
  ].join("\n");
}

function buildHtml(
  payload: ThemaEmailPayload,
  sigilSrc: string | null,
): string {
  const r = payload.reading;
  const c = payload.chart;
  const section = (title: string, body: string) => `
    <tr>
      <td style="padding:0 0 22px 0;">
        <div style="font-family:Roboto,Helvetica,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#7a5418;margin:0 0 7px 0;">${escapeHtml(title)}</div>
        ${body}
      </td>
    </tr>`;
  const p = (text: string, extra = "") =>
    `<p style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.65;color:#251b21;${extra}">${escapeHtml(text)}</p>`;

  const bodyLinks = r.bodyLinks
    .map(
      (link) =>
        `<a href="${escapeHtml(absoluteSiteUrl(link.href))}" style="display:inline-block;margin:0 6px 6px 0;padding:5px 10px;border:1px solid #d8c8aa;border-radius:999px;background:#fbf5e9;color:#7a5418;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:12px;text-decoration:none;">${escapeHtml(link.region)} →</a>`,
    )
    .join("");

  const planetRows = [
    ...c.planets.map(
      (planet) => `<tr>
        <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;"><span style="color:#7a5418;">${escapeHtml(planet.glyph)}</span> ${escapeHtml(planet.name)}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${escapeHtml(planet.signGlyph)} ${escapeHtml(planet.sign)}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${escapeHtml(planet.degree)}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${planet.house}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${planet.retrograde ? "℞" : "—"}</td>
      </tr>`,
    ),
    `<tr>
      <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">ASC ${escapeHtml(c.ascendant.name)}</td>
      <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${escapeHtml(c.ascendant.signGlyph)} ${escapeHtml(c.ascendant.sign)}</td>
      <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${escapeHtml(c.ascendant.degree)}</td>
      <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${c.ascendant.house}</td>
      <td style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">—</td>
    </tr>`,
    `<tr>
      <td style="padding:7px 10px;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">MC ${escapeHtml(c.midheaven.name)}</td>
      <td style="padding:7px 10px;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${escapeHtml(c.midheaven.signGlyph)} ${escapeHtml(c.midheaven.sign)}</td>
      <td style="padding:7px 10px;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${escapeHtml(c.midheaven.degree)}</td>
      <td style="padding:7px 10px;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">${c.midheaven.house}</td>
      <td style="padding:7px 10px;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#251b21;white-space:nowrap;">—</td>
    </tr>`,
  ].join("");

  const aspectChips = c.aspects
    .map(
      (aspect) =>
        `<span style="display:inline-block;margin:0 5px 5px 0;padding:4px 9px;border:1px solid #d8c8aa;border-radius:999px;background:#fffaf0;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:12px;color:#251b21;">${escapeHtml(aspect)}</span>`,
    )
    .join("");

  const sections = [
    section("The Rising", p(r.rising)),
    section("Sun and Moon", p(r.sun) + p(r.moon)),
    section(
      r.loadedWedgesHeading,
      r.loadedWedges.map((line) => p(line)).join("") +
        p(r.planetsLead) +
        r.planetPlacements.map((line) => p(line)).join(""),
    ),
    section("Aspects", r.aspects.map((line) => p(line)).join("")),
    section("Constitution", p(r.constitution)),
    section(
      "The Body",
      p(r.bodyIntro) + `<div style="margin-top:6px;">${bodyLinks}</div>`,
    ),
    section(
      "The Axis",
      `<p style="margin:0;padding:2px 0 2px 14px;border-left:2px solid #c9a86a;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.65;color:#251b21;">${escapeHtml(r.axis)}</p>`,
    ),
  ].join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Your Thema reading — ${escapeHtml(payload.title)}</title>
</head>
<body style="margin:0;padding:0;background:#1b1019;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#1b1019;">
    <tr>
      <td align="center" style="padding:28px 14px 48px 14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:680px;background:#fffaf0;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="background:#221420;padding:28px 30px 30px 30px;">
              <div style="font-family:Roboto,Helvetica,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#f0d060;margin:0 0 18px 0;">Nous Academy · Thema</div>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.1;font-weight:400;color:#fffaf0;">${escapeHtml(payload.title)}</h1>
              <p style="margin:8px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-style:italic;color:#dec98f;">The Birth Figure — your full reading</p>
              <p style="margin:18px 0 0 0;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.65;color:#d8ccb8;">Here is your full reading, followed by the chart summary: the ascendant, planetary placements, and aspects.</p>
              <div style="width:58px;height:2px;background:#f0d060;margin-top:20px;font-size:0;line-height:0;">&nbsp;</div>
            </td>
          </tr>
          ${
            sigilSrc
              ? `<tr>
            <td align="center" style="padding:22px 30px 0 30px;background:#fffaf0;">
              <img src="${escapeHtml(sigilSrc)}" width="420" height="420" alt="Your chart sigil" style="display:block;width:100%;max-width:420px;height:auto;border:0;border-radius:10px;background:#221420;" />
            </td>
          </tr>`
              : ""
          }
          <tr>
            <td style="padding:${sigilSrc ? "22px" : "30px"} 30px 24px 30px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${sections}
                <tr>
                  <td style="padding:0 0 24px 0;"><div style="height:1px;background:#e3d7c4;font-size:0;line-height:0;">&nbsp;</div></td>
                </tr>
                <tr>
                  <td style="background:#f7efe2;border:1px solid #e3d7c4;border-radius:10px;padding:18px 20px;">
                    <h2 style="margin:0 0 6px 0;font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:600;color:#221420;">Chart summary</h2>
                    <p style="margin:0 0 12px 0;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:12px;color:#6f6258;">${payload.chart_type === "thema_mundi" ? "Thema Mundi — the world chart" : "Birth chart"}</p>
                    <div style="overflow-x:auto;border:1px solid #e3d7c4;border-radius:8px;background:#fffaf0;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <th align="left" style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#6f6258;">Planet</th>
                          <th align="left" style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#6f6258;">Sign</th>
                          <th align="left" style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#6f6258;">Degree</th>
                          <th align="left" style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#6f6258;">House</th>
                          <th align="left" style="padding:7px 10px;border-bottom:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#6f6258;">℞</th>
                        </tr>
                        ${planetRows}
                      </table>
                    </div>
                    <div style="margin-top:12px;">${aspectChips}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 30px 22px 30px;background:#fbf5e9;border-top:1px solid #e3d7c4;font-family:Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:1.55;color:#6f6258;">
              <p style="margin:0;">You received this because you asked for your full reading at <a href="${SITE_URL}/magic/thema" style="color:#7a5418;text-decoration:underline;">nousacademy.github.io/magic/thema</a>.</p>
              <p style="margin:6px 0 0 0;">Occasional essays from Nous Academy. Unsubscribe anytime by replying to this email · <a href="${SITE_URL}/privacy" style="color:#7a5418;text-decoration:underline;">Privacy policy</a>.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function storeSigil(
  env: WorkerEnv,
  pngBase64: string,
): Promise<string | null> {
  const db = env.ANALYTICS_DB;
  if (!db) return null;
  try {
    const id = crypto.randomUUID();
    await db
      .prepare(
        "INSERT INTO thema_sigils (id, png_base64, created_at) VALUES (?, ?, ?)",
      )
      .bind(id, pngBase64, new Date().toISOString())
      .run();
    return id;
  } catch (err) {
    console.log(
      "thema email: could not store sigil; falling back to attachment",
      err instanceof Error ? err.message : "error",
    );
    return null;
  }
}

/** GET /api/v1/thema/sigil/:id.png — serves a hosted chart sigil PNG for email. */
export async function handleThemaSigil(
  url: URL,
  env: WorkerEnv,
): Promise<Response> {
  const db = env.ANALYTICS_DB;
  if (!db) {
    return json(
      apiError("service_unavailable", "Sigil storage is not configured"),
      503,
    );
  }
  const match = /^\/api\/v1\/thema\/sigil\/([0-9a-f-]{36})(?:\.png)?$/.exec(
    url.pathname,
  );
  if (!match) return json(apiError("not_found", "Sigil not found"), 404);
  const row = await db
    .prepare("SELECT png_base64 FROM thema_sigils WHERE id = ?")
    .bind(match[1])
    .first<{ png_base64: string }>();
  if (!row?.png_base64)
    return json(apiError("not_found", "Sigil not found"), 404);
  try {
    const binary = atob(row.png_base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return json(apiError("internal_error", "Sigil image is invalid"), 500);
  }
}

/** POST /api/v1/thema/email — sends the full Thema reading to the reader via Resend. */
export async function handleThemaEmail(
  request: Request,
  env: WorkerEnv,
): Promise<Response> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return json(
      apiError("service_unavailable", "Reading email is not configured."),
      503,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidParam("body", null, ["valid JSON"]);
  }

  const parsed = ThemaEmailSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(issue?.path.join(".") || "body", null, [
      issue?.message ?? "invalid payload",
    ]);
  }

  const payload = parsed.data;
  const subject = `Your Thema reading — ${payload.title}`;

  let sigilSrc: string | null = null;
  let sigilAttachment: {
    filename: string;
    content: string;
    content_type: string;
    content_id: string;
  } | null = null;
  if (payload.sigil_png_base64) {
    const storedId = await storeSigil(env, payload.sigil_png_base64);
    if (storedId) {
      sigilSrc = `${new URL(request.url).origin}/api/v1/thema/sigil/${storedId}.png`;
    } else {
      sigilSrc = "cid:thema-sigil";
      sigilAttachment = {
        filename:
          payload.chart_type === "thema_mundi"
            ? "thema-mundi-sigil.png"
            : "birth-sigil.png",
        content: payload.sigil_png_base64,
        content_type: "image/png",
        content_id: "thema-sigil",
      };
    }
  }

  let res: Response;
  try {
    res = await fetch(RESEND_API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: contactFromEmail(env),
        to: [payload.email],
        reply_to: contactToEmail(env),
        subject,
        text: buildText(
          payload,
          sigilSrc && sigilSrc.startsWith("http") ? sigilSrc : null,
        ),
        html: buildHtml(payload, sigilSrc),
        ...(sigilAttachment ? { attachments: [sigilAttachment] } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    console.log(
      "thema email: Resend request failed",
      err instanceof Error ? err.name : "error",
    );
    return json(
      apiError(
        "service_unavailable",
        "Email service is unavailable. Please try again.",
      ),
      502,
    );
  }

  const data = (await res.json().catch(() => null)) as {
    id?: string;
    message?: string;
  } | null;
  if (!res.ok) {
    console.log("thema email: Resend error", res.status, data?.message ?? "");
    return json(
      apiError(
        "service_unavailable",
        "Could not send your reading email. Please try again.",
      ),
      502,
    );
  }

  return json({ ok: true, id: data?.id ?? null }, 202);
}
