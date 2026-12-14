import { browser } from '$app/environment';
import { PUBLIC_API_BASE } from '$env/static/public';

export type AnalyticsProps = {
	path?: string;
	product_slug?: string;
	price?: number;
	referrer_host?: string;
	visitor_id?: string;
	session_id?: string;
};

export type AnalyticsEvent = { event: string } & AnalyticsProps;

const ENDPOINT = `${PUBLIC_API_BASE}/api/v1/psychopompos`;

// Pseudonymous identifiers: visitor_id persists per browser and rotates every
// 90 days; session_id lives in sessionStorage for the tab's lifetime.
const VISITOR_KEY = 'nous_visitor_id';
const VISITOR_ISSUED_KEY = 'nous_visitor_issued';
const SESSION_KEY = 'nous_session_id';
const ROTATE_MS = 90 * 24 * 60 * 60 * 1000;

function randomId(): string {
	try {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			return crypto.randomUUID();
		}
	} catch {
		// fall through to manual id
	}
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		const v = c === 'x' ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

function getVisitorId(): string | undefined {
	try {
		const now = Date.now();
		const existing = localStorage.getItem(VISITOR_KEY);
		const issued = Number(localStorage.getItem(VISITOR_ISSUED_KEY));
		if (existing && Number.isFinite(issued) && now - issued < ROTATE_MS) return existing;
		const next = randomId();
		localStorage.setItem(VISITOR_KEY, next);
		localStorage.setItem(VISITOR_ISSUED_KEY, String(now));
		return next;
	} catch {
		return undefined;
	}
}

function getSessionId(): string | undefined {
	try {
		const existing = sessionStorage.getItem(SESSION_KEY);
		if (existing) return existing;
		const next = randomId();
		sessionStorage.setItem(SESSION_KEY, next);
		return next;
	} catch {
		return undefined;
	}
}

function withIds(event: AnalyticsEvent): AnalyticsEvent {
	return {
		...event,
		visitor_id: getVisitorId(),
		session_id: getSessionId()
	};
}

function send(body: unknown) {
	if (!browser) return;
	try {
		void fetch(ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body),
			keepalive: true
		}).catch(() => {});
	} catch {
		// Analytics must never break the page.
	}
}

/** Escort a single event to the Worker (best-effort, fire-and-forget). */
export function escort(event: string, props: AnalyticsProps = {}) {
	if (!browser) return;
	send(withIds({ event, ...props }));
}

/** Escort several events in one request (max 20). */
export function escortBatch(events: AnalyticsEvent[]) {
	if (!browser || events.length === 0) return;
	send({ events: events.map(withIds) });
}
