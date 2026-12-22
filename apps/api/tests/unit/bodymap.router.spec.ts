import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/sources/registry', () => ({
  requireSource: vi.fn()
}));

import { handleBodymap } from '../../src/router/bodymap';
import { requireSource } from '../../src/sources/registry';

const liver = {
  id: 'liver',
  type: 'node',
  tags: [],
  title: 'Liver',
  description: 'Seat of life',
  view: 'front'
};

const collection = {
  source: 'sefer_yetzirah',
  region: 'front',
  entities: [liver]
};

const sourceModule = {
  id: 'sefer_yetzirah',
  label: 'Sefer Yetzirah',
  getCollection: vi.fn((region?: string) => ({
    ...collection,
    ...(region ? { region } : {})
  })),
  getEntity: vi.fn((id: string) => (id === liver.id ? liver : null))
};

describe('router/bodymap.ts handleBodymap caching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (requireSource as any).mockImplementation(async () => sourceModule);
  });

  it('returns collection with ETag and Cache-Control headers', async () => {
    const url = new URL('http://local.test/api/v1/bodymap?source=sefer_yetzirah&region=front');
    const res = await handleBodymap(new Request(url), url);

    expect(res.status).toBe(200);
    expect(res.headers.get('etag')).toMatch(/^"[a-f0-9]{64}"$/);
    const cacheControl = res.headers.get('cache-control');
    expect(cacheControl).toContain('public');
    expect(cacheControl).toContain('max-age=300');
    expect(cacheControl).toContain('s-maxage=3600');
    expect(cacheControl).toContain('stale-while-revalidate=86400');
    expect(await res.json()).toEqual(collection);
  });

  it('returns 304 when If-None-Match matches the collection ETag', async () => {
    const urlString = 'http://local.test/api/v1/bodymap?source=sefer_yetzirah&region=front';
    const first = await handleBodymap(new Request(urlString), new URL(urlString));
    const etag = first.headers.get('etag');
    expect(etag).toBeTruthy();

    const second = await handleBodymap(
      new Request(urlString, { headers: { 'if-none-match': etag! } }),
      new URL(urlString)
    );
    expect(second.status).toBe(304);
    expect(second.headers.get('etag')).toBe(etag);
    expect(second.headers.get('cache-control')).toContain('s-maxage=3600');
    expect(await second.text()).toBe('');

    const weak = await handleBodymap(
      new Request(urlString, { headers: { 'if-none-match': `W/${etag}` } }),
      new URL(urlString)
    );
    expect(weak.status).toBe(304);
  });

  it('returns 200 when If-None-Match does not match', async () => {
    const url = new URL('http://local.test/api/v1/bodymap?source=sefer_yetzirah&region=front');
    const res = await handleBodymap(
      new Request(url, { headers: { 'if-none-match': '"different"' } }),
      url
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(collection);
  });

  it('caches single entity responses with ETag and supports 304', async () => {
    const urlString = 'http://local.test/api/v1/bodymap/entities/liver?source=sefer_yetzirah';
    const first = await handleBodymap(new Request(urlString), new URL(urlString));
    expect(first.status).toBe(200);
    const etag = first.headers.get('etag');
    expect(etag).toBeTruthy();
    expect(first.headers.get('cache-control')).toContain('max-age=300');
    expect(await first.json()).toEqual(liver);

    const second = await handleBodymap(
      new Request(urlString, { headers: { 'if-none-match': etag! } }),
      new URL(urlString)
    );
    expect(second.status).toBe(304);
    expect(second.headers.get('etag')).toBe(etag);
  });

  it('does not cache 404 entity responses', async () => {
    const url = new URL('http://local.test/api/v1/bodymap/entities/missing?source=sefer_yetzirah');
    const res = await handleBodymap(new Request(url), url);
    expect(res.status).toBe(404);
    expect(res.headers.get('etag')).toBeNull();
    expect(res.headers.get('cache-control')).toBeNull();
  });
});
