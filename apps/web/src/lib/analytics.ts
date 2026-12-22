import { browser } from '$app/environment';
import { PUBLIC_API_BASE } from '$env/static/public';

export type AnalyticsProps = {
	path?: string;
	product_slug?: string;
	price?: number;
	button?: string;
	viewport_width?: number;
	referrer_host?: string;
	visitor_id?: string;
	session_id?: string;
	source_id?: string;
	entity_id?: string;
	entity_type?: 'node' | 'region';
	entity_title?: string;
};

export type AnalyticsEvent = { event: string } & AnalyticsProps;

const ENDPOINT = `${PUBLIC_API_BASE}/api/v1/psychopompos`;

// Pseudonymous identifiers: visitor_id persists per browser and rotates every
// 90 days; session_id lives in sessionStorage for the tab's lifetime.
const VISITOR_KEY = 'nous_visitor_id';
const VISITOR_ISSUED_KEY = 'nous_visitor_issued';
const SESSION_KEY = 'nous_session_id';
const OPT_OUT_KEY = 'nous_analytics_opt_out';
const ROTATE_MS = 90 * 24 * 60 * 60 * 1000;

/** True when this browser has opted out, the URL says analytics=off, or GPC/DNT is on. */
export function isOptedOut(): boolean {
	if (!browser) return true;
	try {
		const urlParam = new URLSearchParams(window.location.search).get('analytics');
		if (urlParam === 'off') return true;
		if (urlParam === 'on') return false;
		try {
			if (localStorage.getItem(OPT_OUT_KEY) === '1') return true;
		} catch {
			// storage unavailable
		}
		try {
			if (sessionStorage.getItem(OPT_OUT_KEY) === '1') return true;
		} catch {
			// storage unavailable
		}
	} catch {
		// fall through to navigator checks
	}
	const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
	if (nav.globalPrivacyControl === true) return true;
	if (nav.doNotTrack === '1') return true;
	return false;
}

/** Persist the opt-out choice; opting out also drops any stored visitor/session IDs. */
export function setAnalyticsOptOut(optOut: boolean) {
	if (!browser) return;
	try {
		if (optOut) {
			localStorage.setItem(OPT_OUT_KEY, '1');
			localStorage.removeItem(VISITOR_KEY);
			localStorage.removeItem(VISITOR_ISSUED_KEY);
			sessionStorage.setItem(OPT_OUT_KEY, '1');
			sessionStorage.removeItem(SESSION_KEY);
		} else {
			localStorage.removeItem(OPT_OUT_KEY);
			sessionStorage.removeItem(OPT_OUT_KEY);
		}
	} catch {
		// storage unavailable: nothing to persist
	}
}

/** Read `?analytics=off|on` from a URL and apply it before tracking that page. */
export function applyAnalyticsUrlParam(value: string | null | undefined) {
	if (value === 'off') setAnalyticsOptOut(true);
	else if (value === 'on') setAnalyticsOptOut(false);
}

/** Hostname of the external page that sent the visitor here, if any. */
export function externalReferrerHost(): string | undefined {
	if (!browser) return undefined;
	try {
		if (!document.referrer) return undefined;
		const referrer = new URL(document.referrer);
		if (referrer.hostname === window.location.hostname) return undefined;
		return referrer.hostname.toLowerCase().slice(0, 255);
	} catch {
		return undefined;
	}
}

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

function getViewportWidth(): number | undefined {
	const width = Math.round(window.innerWidth);
	return Number.isFinite(width) && width > 0 ? width : undefined;
}

function withIds(event: AnalyticsEvent): AnalyticsEvent {
	return {
		...event,
		visitor_id: getVisitorId(),
		session_id: getSessionId(),
		viewport_width: event.viewport_width ?? getViewportWidth()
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
	if (!browser || isOptedOut()) return;
	send(withIds({ event, ...props }));
}

/** Escort several events in one request (max 20). */
export function escortBatch(events: AnalyticsEvent[]) {
	if (!browser || isOptedOut() || events.length === 0) return;
	send({ events: events.map(withIds) });
}

const BUTTON_SELECTOR = 'button, [role="button"], input[type="button"], input[type="submit"]';

const MAX_BUTTON_LABEL = 160;

function normalizeButtonLabel(value: string): string {
	return value.replace(/\s+/g, ' ').trim().slice(0, MAX_BUTTON_LABEL);
}

function buttonLabel(button: Element): string | undefined {
	const explicit = button.getAttribute('data-analytics-label');
	if (explicit) {
		const label = normalizeButtonLabel(explicit);
		if (label) return label;
	}

	const aria = button.getAttribute('aria-label');
	if (aria) {
		const label = normalizeButtonLabel(aria);
		if (label) return label;
	}

	const labelledBy = button.getAttribute('aria-labelledby');
	if (labelledBy) {
		const text = labelledBy
			.split(/\s+/)
			.map((id) => document.getElementById(id)?.textContent ?? '')
			.join(' ');
		const label = normalizeButtonLabel(text);
		if (label) return label;
	}

	if (button instanceof HTMLInputElement) {
		const label = normalizeButtonLabel(button.value);
		if (label) return label;
	}

	const text = normalizeButtonLabel(button.textContent ?? '');
	if (text) return text;

	const title = button.getAttribute('title');
	if (title) {
		const label = normalizeButtonLabel(title);
		if (label) return label;
	}

	const id = button.id ? `#${button.id}` : button.tagName.toLowerCase();
	return normalizeButtonLabel(id) || undefined;
}

/** Track clicks on buttons across the public site with a stable label. */
export function initButtonClickTracking() {
	if (!browser) return;

	document.addEventListener(
		'click',
		(event) => {
			const target = event.target instanceof Element ? event.target : null;
			const button = target?.closest(BUTTON_SELECTOR);
			if (!button) return;

			const path = window.location.pathname;
			if (path === '/admin' || path.startsWith('/admin/')) return;

			const label = buttonLabel(button);
			if (!label) return;

			escort('button_click', { path, button: label });
		},
		true
	);
}

/**
 * Escort an event while the page is being unloaded or closed. Uses sendBeacon
 * with a simple text/plain payload so it can survive unload without a CORS
 * preflight, falling back to a keepalive fetch.
 */
export function escortOnExit(event: string, props: AnalyticsProps = {}) {
	if (!browser || isOptedOut()) return;
	const payload = JSON.stringify(withIds({ event, ...props }));
	try {
		if (typeof navigator.sendBeacon === 'function') {
			const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
			if (navigator.sendBeacon(ENDPOINT, blob)) return;
		}
	} catch {
		// fall through to fetch
	}
	try {
		void fetch(ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
			body: payload,
			keepalive: true
		}).catch(() => {});
	} catch {
		// Analytics must never break the page.
	}
}
