import type { WorkerEnv } from '../utils/cors';

export type ShippingQuotePayload = {
  carrier: string;
  carrierName: string;
  serviceCode: string;
  serviceName: string;
  amountCents: number;
  currency: string;
  weightOz: number;
  postalCode: string;
  countryCode: string;
  exp: number;
};

const QUOTE_TTL_SECONDS = 30 * 60;
const encoder = new TextEncoder();

function b64urlEncode(bytes: Uint8Array): string {
  let s = '';
  for (const byte of bytes) s += String.fromCharCode(byte);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(value: string): Uint8Array<ArrayBuffer> {
  const pad = value.length % 4 === 0 ? '' : '='.repeat(4 - (value.length % 4));
  const raw = atob(value.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function quoteSecret(env: WorkerEnv): string | undefined {
  return env.SHIPPING_QUOTE_SECRET || env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function createShippingQuoteToken(
  env: WorkerEnv,
  data: Omit<ShippingQuotePayload, 'exp'>,
  ttlSeconds = QUOTE_TTL_SECONDS
): Promise<string | null> {
  const secret = quoteSecret(env);
  if (!secret) return null;
  const payload: ShippingQuotePayload = {
    ...data,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds
  };
  const encoded = b64urlEncode(encoder.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', await hmacKey(secret), encoder.encode(encoded))
  );
  return `${encoded}.${b64urlEncode(sig)}`;
}

export async function verifyShippingQuoteToken(
  env: WorkerEnv,
  token: string
): Promise<ShippingQuotePayload | null> {
  const secret = quoteSecret(env);
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  try {
    const valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret),
      b64urlDecode(sig),
      encoder.encode(encoded)
    );
    if (!valid) return null;
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(encoded))) as Partial<ShippingQuotePayload>;
    if (
      typeof data.carrier !== 'string' ||
      typeof data.carrierName !== 'string' ||
      typeof data.serviceCode !== 'string' ||
      typeof data.serviceName !== 'string' ||
      typeof data.amountCents !== 'number' ||
      !Number.isInteger(data.amountCents) ||
      data.amountCents < 0 ||
      typeof data.currency !== 'string' ||
      typeof data.weightOz !== 'number' ||
      typeof data.postalCode !== 'string' ||
      typeof data.countryCode !== 'string' ||
      typeof data.exp !== 'number'
    ) {
      return null;
    }
    if (data.exp <= Math.floor(Date.now() / 1000)) return null;
    return data as ShippingQuotePayload;
  } catch {
    return null;
  }
}
