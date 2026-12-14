import { TrackPayloadSchema, type TrackEvent } from '../schema/analytics.zod';
import type { D1Database } from '../types/d1';
import { invalidParam, json } from '../utils/http';

export type AnalyticsEnv = { ANALYTICS_DB?: D1Database };

type RequestWithCf = Request & { cf?: { country?: string } };

const INSERT_SQL =
  'INSERT INTO events (ts, event, path, product_slug, price, referrer_host, country) VALUES (?, ?, ?, ?, ?, ?, ?)';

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
      country
    )
  );

  if (statements.length === 1) {
    await statements[0].run();
  } else {
    await env.ANALYTICS_DB.batch(statements);
  }

  return json({ ok: true, stored: statements.length }, 202);
}
