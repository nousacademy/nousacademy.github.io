import { browser } from '$app/environment';
import { PUBLIC_API_BASE } from '$env/static/public';
import { markInternalVisitor } from '$lib/analytics';

const TOKEN_KEY = 'nous_admin_token';

export function getAdminToken(): string | null {
	if (!browser) return null;
	try {
		return sessionStorage.getItem(TOKEN_KEY);
	} catch {
		return null;
	}
}

export function setAdminToken(token: string) {
	if (!browser) return;
	markInternalVisitor();
	try {
		sessionStorage.setItem(TOKEN_KEY, token);
	} catch {
		// ignore storage errors
	}
}

export function clearAdminToken() {
	if (!browser) return;
	try {
		sessionStorage.removeItem(TOKEN_KEY);
	} catch {
		// ignore
	}
}

export async function adminLogin(
	email: string,
	password: string
): Promise<{ token: string; expiresAt: string }> {
	const res = await fetch(`${PUBLIC_API_BASE}/api/v1/admin/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email, password })
	});
	const data = await res.json().catch(() => null);
	if (!res.ok) {
		const message =
			res.status === 401
				? 'Incorrect email or password.'
				: res.status === 503
					? 'Admin login is not configured on the API yet.'
					: (data?.error?.message ?? 'Login failed.');
		throw new Error(message);
	}
	return data as { token: string; expiresAt: string };
}
