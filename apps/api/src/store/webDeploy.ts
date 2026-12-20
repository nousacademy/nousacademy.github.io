import type { WorkerEnv } from '../utils/cors';

const DEFAULT_REPO = 'nousacademy/nousacademy.github.io';
const DEFAULT_WORKFLOW = 'deploy-web.yml';
const DEFAULT_REF = 'master';
const DISPATCH_TIMEOUT_MS = 8_000;

/**
 * Ask GitHub Actions to rebuild and redeploy the static web app after store
 * product data changes. Best-effort: missing config or GitHub errors are logged
 * and never fail the admin mutation.
 */
export async function triggerWebDeploy(
  env: WorkerEnv,
  reason = 'store update'
): Promise<boolean> {
  const token = env.GITHUB_DISPATCH_TOKEN?.trim();
  if (!token) {
    console.log('web deploy: GITHUB_DISPATCH_TOKEN not configured; skipped');
    return false;
  }

  const repo = env.GITHUB_DISPATCH_REPO?.trim() || DEFAULT_REPO;
  const workflow = env.GITHUB_DISPATCH_WORKFLOW?.trim() || DEFAULT_WORKFLOW;
  const ref = env.GITHUB_DISPATCH_REF?.trim() || DEFAULT_REF;
  const url = `https://api.github.com/repos/${repo}/actions/workflows/${encodeURIComponent(workflow)}/dispatches`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'nousacademy-worker'
      },
      body: JSON.stringify({ ref }),
      signal: AbortSignal.timeout(DISPATCH_TIMEOUT_MS)
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.log('web deploy: GitHub dispatch failed', res.status, body.slice(0, 300));
      return false;
    }
    console.log('web deploy: dispatched', reason, `${workflow}@${ref}`);
    return true;
  } catch (err) {
    console.log(
      'web deploy: GitHub dispatch request failed',
      err instanceof Error ? err.name : 'error'
    );
    return false;
  }
}
