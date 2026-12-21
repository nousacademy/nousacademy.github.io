import { describe, it, expect, vi, beforeEach } from 'vitest';

// ✅ Mock registry BEFORE importing handleSources
vi.mock('../../src/sources/registry', () => {
  const DATASET_LOADERS = {
    sefer_yetzirah: async () => ({}),
    phaedrus: async () => ({}),
    hekhalot: async () => ({})
  };

  const SOURCE_META = {
    sefer_yetzirah: { label: 'Sefer Yetzirah', regions: ['front', 'back', 'head'] },
    phaedrus: { label: 'Plato — Phaedrus', regions: ['front'] },
    hekhalot: { label: 'Hekhalot', regions: ['front', 'back'] }
  };

  const requireSource = vi.fn();
  const loadSourceById = vi.fn();

  return { DATASET_LOADERS, SOURCE_META, requireSource, loadSourceById };
});

import { handleSources } from '../../src/router/sources';
import { loadSourceById, requireSource } from '../../src/sources/registry';

function makeReq(url: string, headers?: Record<string, string>) {
  return new Request(url, { headers });
}

async function readJson(res: Response) {
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const defaultModule = {
  getCollection(region: string) {
    if (region === 'front') {
      return {
        entities: [
          { type: 'node', id: 'liver' },
          { type: 'node', id: 'heart' },
          { type: 'region', id: 'torso' }
        ]
      };
    }
    if (region === 'head') {
      return {
        entities: [
          { type: 'node', id: 'right_ear' },
          { type: 'node', id: 'right_eye' }
        ]
      };
    }
    return {
      entities: [{ type: 'node', id: 'spine' }]
    };
  }
};

describe('router/sources.ts handleSources', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (requireSource as any).mockImplementation(async () => defaultModule);
    (loadSourceById as any).mockImplementation(async () => defaultModule);
  });

  it('returns sources with label, regions, and regionStats', async () => {
    const req = makeReq('http://local.test/api/v1/sources');
    const res = await handleSources(req);

    expect(res.status).toBe(200);

    const json = await readJson(res);
    expect(json).toHaveProperty('sources');
    expect(Array.isArray(json.sources)).toBe(true);

    const sy = json.sources.find((s: any) => s.id === 'sefer_yetzirah');
    expect(sy).toBeTruthy();
    expect(sy.label).toBe('Sefer Yetzirah');
    expect(sy.regions).toEqual(['front', 'back', 'head']);
    expect(sy.regionStats.front).toEqual({ nodeCount: 2, regionCount: 1 });
    expect(sy.regionStats.back).toEqual({ nodeCount: 1, regionCount: 0 });
    expect(sy.regionStats.head).toEqual({ nodeCount: 2, regionCount: 0 });
  });

  it('?region=head scopes the list and stats to head-capable sources', async () => {
    const res = await handleSources(makeReq('http://local.test/api/v1/sources?region=head'));
    expect(res.status).toBe(200);

    const json = await readJson(res);
    expect(json.sources.map((s: any) => s.id)).toEqual(['sefer_yetzirah']);
    expect(json.sources[0].regions).toEqual(['head']);
    expect(json.sources[0].regionStats).toEqual({
      head: { nodeCount: 2, regionCount: 0 }
    });
  });

  it('skips sources that fail to load', async () => {
    (loadSourceById as any).mockImplementation(async (id: string) => {
      if (id === 'phaedrus') throw new Error('bad source');
      return defaultModule;
    });

    const res = await handleSources(makeReq('http://local.test/api/v1/sources'));
    const json = await readJson(res);

    const ids = json.sources.map((s: any) => s.id);
    expect(ids).not.toContain('phaedrus');
    expect(ids).toContain('sefer_yetzirah');
  });

  it('skips when loadSourceById returns a Response', async () => {
    (loadSourceById as any).mockImplementation(async (id: string) => {
      if (id === 'sefer_yetzirah') return new Response('bad', { status: 400 });

      return defaultModule;
    });

    const res = await handleSources(new Request('http://local.test/api/v1/sources'));
    expect(res.status).toBe(200);

    const json = await res.json();
    const ids = json.sources.map((s: any) => s.id);
    expect(ids).not.toContain('sefer_yetzirah');
  });

  it('?region=<invalid> returns 400 invalid_param with canonical region keys', async () => {
    const res = await handleSources(makeReq('http://local.test/api/v1/sources?region=side'));
    expect(res.status).toBe(400);

    const json = await readJson(res);
    expect(json.error.code).toBe('invalid_param');
    expect(json.error.allowed).toEqual(['front', 'back', 'head', 'subtle']);
  });

  it('sets ETag header', async () => {
    const res = await handleSources(makeReq('http://local.test/api/v1/sources'));
    expect(res.status).toBe(200);
    expect(res.headers.get('etag')).toBeTruthy();
  });

  it('returns 304 if If-None-Match matches', async () => {
    const first = await handleSources(makeReq('http://local.test/api/v1/sources'));
    expect(first.status).toBe(200);

    const etag = first.headers.get('etag');
    expect(etag).toBeTruthy();

    const second = await handleSources(
      makeReq('http://local.test/api/v1/sources', { 'if-none-match': etag! })
    );

    expect(second.status).toBe(304);
  });
});
