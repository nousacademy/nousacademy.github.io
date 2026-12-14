export type JsonResponse = {
  ok: boolean;
  status: number;
  data: any;
  text: string;
};

export class CarrierNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CarrierNotConfiguredError';
  }
}

/** fetch + JSON parse with a timeout. Never exposes request headers in errors. */
export async function requestJson(
  url: string,
  init: RequestInit = {},
  timeoutMs = 9000
): Promise<JsonResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const text = await res.text();
    let data: any = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    return { ok: res.ok, status: res.status, data, text };
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw new Error('Carrier request timed out');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function pickMessage(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    for (const entry of value) {
      const msg = pickMessage(entry);
      if (msg) return msg;
    }
    return null;
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    for (const key of ['message', 'description', 'Description', 'errorMessage']) {
      const msg = pickMessage(obj[key]);
      if (msg) return msg;
    }
    for (const key of ['errors', 'error', 'response', 'ErrorResponse', 'Fault']) {
      const msg = pickMessage(obj[key]);
      if (msg) return msg;
    }
  }
  return null;
}

export function carrierFailure(
  carrierName: string,
  res: Pick<JsonResponse, 'status' | 'data' | 'text'>
): Error {
  const detail = pickMessage(res.data) ?? '';
  const trimmed = detail.replace(/\s+/g, ' ').trim().slice(0, 220);
  return new Error(
    `${carrierName} request failed (${res.status})${trimmed ? `: ${trimmed}` : ''}`
  );
}

export function base64Basic(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
