import { describe, it, expect, vi, afterEach } from 'vitest';
import { handleContact, contactToEmail, contactFromEmail } from '../../src/router/contact';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function makeRequest(body: unknown) {
  return new Request('http://local.test/api/v1/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

const validBody = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  subject: 'Hello',
  message: 'A message.'
};

describe('router/contact.ts handleContact', () => {
  it('returns 503 when RESEND_API_KEY is unset', async () => {
    const res = await handleContact(makeRequest(validBody), {});
    expect(res.status).toBe(503);
    const body = (await res.json()) as any;
    expect(body.error.code).toBe('service_unavailable');
  });

  it('rejects invalid payloads', async () => {
    const env = { RESEND_API_KEY: 're_test_123' };
    const res = await handleContact(
      makeRequest({ ...validBody, email: 'not-an-email' }),
      env
    );
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(body.error.code).toBe('invalid_param');
  });

  it('forwards the message through Resend with reply_to', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        return new Response(JSON.stringify({ id: 'email_123' }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      })
    );
    const env = {
      RESEND_API_KEY: 're_test_123',
      CONTACT_TO_EMAIL: 'inbox@example.com',
      CONTACT_FROM_EMAIL: 'Contact <contact@example.com>'
    };
    const res = await handleContact(makeRequest(validBody), env);
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({ ok: true, id: 'email_123' });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.resend.com/emails');
    expect(calls[0].init.method).toBe('POST');
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer re_test_123');
    const payload = JSON.parse(String(calls[0].init.body));
    expect(payload.from).toBe('Contact <contact@example.com>');
    expect(payload.to).toEqual(['inbox@example.com']);
    expect(payload.reply_to).toBe('ada@example.com');
    expect(payload.subject).toBe('Nous Academy contact: Hello');
    expect(payload.text).toContain('Ada Lovelace');
    expect(payload.text).toContain('A message.');
    expect(payload.html).toContain('A message.');
  });

  it('uses default contact addresses when env overrides are unset', () => {
    expect(contactToEmail({})).toBe('shuffling-skimpily30@bravealias.com');
    expect(contactFromEmail({})).toBe('Nous Academy <onboarding@resend.dev>');
  });

  it('returns 502 when Resend responds with an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ message: 'Validation error' }), {
          status: 422,
          headers: { 'content-type': 'application/json' }
        })
      )
    );
    const res = await handleContact(makeRequest(validBody), { RESEND_API_KEY: 're_test_123' });
    expect(res.status).toBe(502);
    const body = (await res.json()) as any;
    expect(body.error.code).toBe('service_unavailable');
  });
});
