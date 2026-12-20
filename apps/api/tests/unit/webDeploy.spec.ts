import { describe, it, expect, vi, afterEach } from 'vitest';
import { triggerWebDeploy } from '../../src/store/webDeploy';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('store/webDeploy triggerWebDeploy', () => {
  it('skips when GITHUB_DISPATCH_TOKEN is not configured', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    expect(await triggerWebDeploy({}, 'product updated')).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('dispatches the web deploy workflow on master', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        return new Response(null, { status: 204 });
      })
    );

    expect(
      await triggerWebDeploy({ GITHUB_DISPATCH_TOKEN: 'ghp_test_123' }, 'product updated')
    ).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(
      'https://api.github.com/repos/nousacademy/nousacademy.github.io/actions/workflows/deploy-web.yml/dispatches'
    );
    expect(calls[0].init.method).toBe('POST');
    const headers = new Headers(calls[0].init.headers);
    expect(headers.get('authorization')).toBe('Bearer ghp_test_123');
    expect(headers.get('accept')).toBe('application/vnd.github+json');
    expect(headers.get('x-github-api-version')).toBe('2022-11-28');
    expect(JSON.parse(String(calls[0].init.body))).toEqual({ ref: 'master' });
  });

  it('supports repo/workflow/ref overrides and swallows GitHub errors', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        calls.push({ url, init });
        return new Response(JSON.stringify({ message: 'bad credentials' }), { status: 401 });
      })
    );

    const ok = await triggerWebDeploy(
      {
        GITHUB_DISPATCH_TOKEN: 'ghp_test_123',
        GITHUB_DISPATCH_REPO: 'owner/repo',
        GITHUB_DISPATCH_WORKFLOW: 'custom.yml',
        GITHUB_DISPATCH_REF: 'main'
      },
      'product deleted'
    );

    expect(ok).toBe(false);
    expect(calls[0].url).toBe(
      'https://api.github.com/repos/owner/repo/actions/workflows/custom.yml/dispatches'
    );
    expect(JSON.parse(String(calls[0].init.body))).toEqual({ ref: 'main' });
  });
});
