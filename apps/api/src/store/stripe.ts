import type { WorkerEnv } from '../utils/cors';
import { requestJson } from '../shipping/http';
import type { OrderJson } from './orders';

const STRIPE_API = 'https://api.stripe.com/v1';
const DEFAULT_STRIPE_VERSION = '2026-11-18.endive';

export class StripeNotConfiguredError extends Error {
  constructor(message = 'Payment is not configured (set STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY).') {
    super(message);
    this.name = 'StripeNotConfiguredError';
  }
}

export class StripeApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'StripeApiError';
    this.status = status;
  }
}

function stripeHeaders(env: WorkerEnv, extra: Record<string, string> = {}): Record<string, string> {
  const secret = env.STRIPE_SECRET_KEY?.trim();
  if (!secret) throw new StripeNotConfiguredError();
  return {
    Authorization: `Bearer ${secret}`,
    'Stripe-Version': (env.STRIPE_API_VERSION || DEFAULT_STRIPE_VERSION).trim(),
    ...extra
  };
}

export function stripeConfigured(env: WorkerEnv): boolean {
  return Boolean(env.STRIPE_SECRET_KEY?.trim() && env.STRIPE_PUBLISHABLE_KEY?.trim());
}

/** Public site origin for Stripe redirects (dev uses the local SvelteKit server). */
export function webBaseUrl(env: WorkerEnv): string {
  const configured = env.WEB_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return env.ENVIRONMENT === 'dev'
    ? 'http://localhost:5173'
    : 'https://nousacademy.github.io';
}

function stripeError(res: { status: number; data: any; text: string }): StripeApiError {
  const message =
    res.data?.error?.message ||
    (typeof res.data?.error === 'string' ? res.data.error : '') ||
    `Stripe request failed (${res.status})`;
  return new StripeApiError(res.status, String(message).slice(0, 300));
}

export type StripeCheckoutSession = {
  id: string;
  clientSecret: string;
};

/** Create an embedded Checkout Session whose line items mirror the order. */
export async function createStripeCheckoutSession(
  env: WorkerEnv,
  order: OrderJson
): Promise<StripeCheckoutSession> {
  if (!stripeConfigured(env)) throw new StripeNotConfiguredError();
  const headers = stripeHeaders(env, { 'Content-Type': 'application/x-www-form-urlencoded' });
  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('ui_mode', 'embedded_page');
  params.set('redirect_on_completion', 'if_required');
  params.set(
    'return_url',
    `${webBaseUrl(env)}/store/order-confirmation?session_id={CHECKOUT_SESSION_ID}`
  );
  params.set('customer_email', order.customer.email);
  params.set('client_reference_id', order.orderNumber);
  params.set('metadata[orderId]', order.id);
  params.set('metadata[orderNumber]', order.orderNumber);
  params.append('payment_method_types[0]', 'card');

  let index = 0;
  for (const item of order.items) {
    const name = item.variantLabel ? `${item.name} (${item.variantLabel})` : item.name;
    params.set(`line_items[${index}][price_data][currency]`, 'usd');
    params.set(`line_items[${index}][price_data][product_data][name]`, name.slice(0, 250));
    params.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitPriceCents));
    params.set(`line_items[${index}][quantity]`, String(item.quantity));
    index++;
  }
  if (order.shippingCents > 0) {
    const shippingName = order.shippingService
      ? `Shipping — ${order.shippingService}`
      : 'Shipping';
    params.set(`line_items[${index}][price_data][currency]`, 'usd');
    params.set(`line_items[${index}][price_data][product_data][name]`, shippingName.slice(0, 250));
    params.set(`line_items[${index}][price_data][unit_amount]`, String(order.shippingCents));
    params.set(`line_items[${index}][quantity]`, '1');
  }

  const res = await requestJson(
    `${STRIPE_API}/checkout/sessions`,
    {
      method: 'POST',
      headers,
      body: params.toString()
    },
    15_000
  );
  if (!res.ok) throw stripeError(res);

  const id = res.data?.id;
  const clientSecret = res.data?.client_secret;
  if (typeof id !== 'string' || typeof clientSecret !== 'string') {
    throw new StripeApiError(502, 'Stripe did not return a Checkout Session client secret.');
  }
  const expectedTotal = order.totalCents;
  if (typeof res.data?.amount_total === 'number' && res.data.amount_total !== expectedTotal) {
    throw new StripeApiError(502, 'Stripe Checkout total did not match the order total.');
  }
  return { id, clientSecret };
}

export async function retrieveStripeCheckoutSession(
  env: WorkerEnv,
  sessionId: string
): Promise<any> {
  const headers = stripeHeaders(env);
  const res = await requestJson(
    `${STRIPE_API}/checkout/sessions/${encodeURIComponent(sessionId)}`,
    { method: 'GET', headers },
    15_000
  );
  if (!res.ok) throw stripeError(res);
  return res.data;
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/** Verify a Stripe-Signature header (`t=...,v1=...`) against the raw request body. */
export async function verifyStripeWebhookSignature(
  secret: string,
  signatureHeader: string,
  payload: string,
  toleranceSeconds = 300
): Promise<boolean> {
  const parts = signatureHeader.split(',').map((part) => part.trim());
  let timestamp = '';
  const signatures: string[] = [];
  for (const part of parts) {
    const [key, ...rest] = part.split('=');
    const value = rest.join('=');
    if (key === 't') timestamp = value;
    if (key === 'v1') signatures.push(value);
  }
  if (!timestamp || !signatures.length) return false;
  const timestampNumber = Number(timestamp);
  if (!Number.isFinite(timestampNumber)) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - timestampNumber) > toleranceSeconds) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const signedPayload = encoder.encode(`${timestamp}.${payload}`);
  for (const sig of signatures) {
    const bytes = hexToBytes(sig);
    if (!bytes) continue;
    const valid = await crypto.subtle.verify('HMAC', key, bytes, signedPayload);
    if (valid) return true;
  }
  return false;
}
