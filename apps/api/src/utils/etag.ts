function normalizeETagValue(value: string): string {
  return value.trim().replace(/^W\//, '').replace(/^"+|"+$/g, '');
}

/** Check an If-None-Match header against an ETag, supporting weak/list forms. */
export function ifNoneMatchHasETag(ifNoneMatch: string | null, etag: string): boolean {
  if (!ifNoneMatch) return false;
  const want = normalizeETagValue(etag);
  return ifNoneMatch
    .split(',')
    .map((value) => normalizeETagValue(value))
    .some((candidate) => candidate === want);
}

/** Compute a strong SHA-256 ETag for a JSON-serializable value or response body string. */
export async function computeEtag(data: unknown): Promise<string> {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  const bytes = new TextEncoder().encode(body);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `"${hex}"`;
}
