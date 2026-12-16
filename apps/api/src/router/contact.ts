import { apiError } from '../utils/errors';
import { invalidParam, json } from '../utils/http';
import { ContactSchema, type ContactSubmission } from '../schema/contact.zod';
import type { WorkerEnv } from '../utils/cors';

const RESEND_API = 'https://api.resend.com/emails';
const DEFAULT_TO_EMAIL = 'shuffling-skimpily30@bravealias.com';
const DEFAULT_FROM_EMAIL = 'Nous Academy <onboarding@resend.dev>';

function resendApiKey(env: WorkerEnv): string {
  return env.RESEND_API_KEY?.trim() ?? '';
}

export function contactToEmail(env: WorkerEnv): string {
  return env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
}

export function contactFromEmail(env: WorkerEnv): string {
  return env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function emailBodies(submission: ContactSubmission): { subject: string; text: string; html: string } {
  const subject = `Nous Academy contact: ${submission.subject}`;
  const text = [
    `Name: ${submission.name}`,
    `Email: ${submission.email}`,
    `Subject: ${submission.subject}`,
    '',
    submission.message
  ].join('\n');
  const html = `
    <h2>New contact message</h2>
    <p><strong>Name:</strong> ${escapeHtml(submission.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(submission.email)}</p>
    <p><strong>Subject:</strong> ${escapeHtml(submission.subject)}</p>
    <hr />
    <p style="white-space:pre-wrap">${escapeHtml(submission.message)}</p>
  `.trim();
  return { subject, text, html };
}

/** POST /api/v1/contact — validates a contact form and forwards it via Resend. */
export async function handleContact(request: Request, env: WorkerEnv): Promise<Response> {
  const apiKey = resendApiKey(env);
  if (!apiKey) {
    return json(apiError('service_unavailable', 'Contact form is not configured yet.'), 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidParam('body', null, ['valid JSON']);
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidParam(issue?.path.join('.') || 'body', null, [issue?.message ?? 'invalid payload']);
  }

  const { subject, text, html } = emailBodies(parsed.data);
  let res: Response;
  try {
    res = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: contactFromEmail(env),
        to: [contactToEmail(env)],
        reply_to: parsed.data.email,
        subject,
        text,
        html
      }),
      signal: AbortSignal.timeout(10_000)
    });
  } catch (err) {
    console.log('contact: Resend request failed', err instanceof Error ? err.name : 'error');
    return json(
      apiError('service_unavailable', 'Email service is unavailable. Please try again.'),
      502
    );
  }

  const data = (await res.json().catch(() => null)) as
    | { id?: string; message?: string }
    | null;
  if (!res.ok) {
    console.log('contact: Resend error', res.status, data?.message ?? '');
    return json(
      apiError('service_unavailable', 'Could not send your message. Please try again.'),
      502
    );
  }

  return json({ ok: true, id: data?.id ?? null }, 202);
}
