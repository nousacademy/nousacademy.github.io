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
	utm_source?: string;
	utm_medium?: string;
	utm_campaign?: string;
	landing_page?: string;
	referrer_url?: string;
	square_size?: number;
	cube_order?: number;
	scroll_depth?: number;
	view_id?: string;
	open_ms?: number;
	visible_ms?: number;
	active_ms?: number;
};

export type AnalyticsEvent = { event: string } & AnalyticsProps;

const ENDPOINT = `${PUBLIC_API_BASE}/api/v1/psychopompos`;

// Pseudonymous identifiers: visitor_id persists per browser and rotates every
// 90 days; session_id lives in sessionStorage for the tab's lifetime.
const VISITOR_KEY = 'nous_visitor_id';
const VISITOR_ISSUED_KEY = 'nous_visitor_issued';
const VISITOR_COOKIE = 'nous_visitor_id';
const SESSION_KEY = 'nous_session_id';
const OPT_OUT_KEY = 'nous_analytics_opt_out';
const OPT_OUT_COOKIE = 'nous_analytics_opt_out';
const UTM_KEY = 'nous_utm_v1';
const LANDING_KEY = 'nous_landing_v1';
const ROTATE_MS = 90 * 24 * 60 * 60 * 1000;
const HEARTBEAT_INTERVAL_MS = 15_000;
const HEARTBEAT_IDLE_MS = 5 * 60 * 1000;

function readCookie(name: string): string | undefined {
	if (!browser) return undefined;
	try {
		const prefix = `${name}=`;
		const entry = document.cookie.split('; ').find((row) => row.startsWith(prefix));
		return entry ? decodeURIComponent(entry.slice(prefix.length)) : undefined;
	} catch {
		return undefined;
	}
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
	if (!browser) return;
	try {
		const secure = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${Math.floor(
			maxAgeSeconds
		)}; SameSite=Lax${secure}`;
	} catch {
		// ignore cookie errors
	}
}

function deleteCookie(name: string) {
	if (!browser) return;
	try {
		document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
	} catch {
		// ignore cookie errors
	}
}

function isAdminPathname(path: string): boolean {
	return path === '/admin' || path.startsWith('/admin/');
}

function isAdminPath(): boolean {
	if (!browser) return true;
	return isAdminPathname(window.location.pathname);
}

/** True when this browser has opted out, the URL says analytics=off, or GPC/DNT is on. */
export function isOptedOut(): boolean {
	if (!browser) return true;
	try {
		const urlParam = new URLSearchParams(window.location.search).get('analytics');
		if (urlParam === 'off') return true;
		if (urlParam === 'on') return false;
		if (readCookie(OPT_OUT_COOKIE) === '1') return true;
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
	deleteCookie(VISITOR_COOKIE);
	if (optOut) writeCookie(OPT_OUT_COOKIE, '1', 365 * 24 * 60 * 60);
	else deleteCookie(OPT_OUT_COOKIE);
	try {
		if (optOut) {
			localStorage.setItem(OPT_OUT_KEY, '1');
			localStorage.removeItem(VISITOR_KEY);
			localStorage.removeItem(VISITOR_ISSUED_KEY);
			sessionStorage.setItem(OPT_OUT_KEY, '1');
			sessionStorage.removeItem(SESSION_KEY);
			sessionStorage.removeItem(UTM_KEY);
			sessionStorage.removeItem(LANDING_KEY);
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

/** Full URL of the external page that sent the visitor here, if any. */
export function externalReferrerUrl(): string | undefined {
	if (!browser) return undefined;
	try {
		if (!document.referrer) return undefined;
		const referrer = new URL(document.referrer);
		if (referrer.hostname === window.location.hostname) return undefined;
		return document.referrer.trim().slice(0, 1024);
	} catch {
		return undefined;
	}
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

/** Capture UTM attribution and first-touch landing page/referrer for the session. */
export function captureAttribution() {
	if (!browser) return;
	try {
		const url = new URL(window.location.href);
		const current = {
			utm_source: url.searchParams.get('utm_source')?.trim().slice(0, 128) || undefined,
			utm_medium: url.searchParams.get('utm_medium')?.trim().slice(0, 128) || undefined,
			utm_campaign: url.searchParams.get('utm_campaign')?.trim().slice(0, 128) || undefined
		};
		if (current.utm_source || current.utm_medium || current.utm_campaign) {
			let existing: Record<string, string | undefined> = {};
			try {
				existing = JSON.parse(sessionStorage.getItem(UTM_KEY) ?? '{}') ?? {};
			} catch {
				existing = {};
			}
			sessionStorage.setItem(UTM_KEY, JSON.stringify({ ...existing, ...current }));
		}

		let landing: { landing_page?: string; referrer_url?: string } | null = null;
		try {
			landing = JSON.parse(sessionStorage.getItem(LANDING_KEY) ?? 'null');
		} catch {
			landing = null;
		}
		if (!landing?.landing_page) {
			const referrer = externalReferrerUrl();
			landing = {
				landing_page: `${window.location.pathname}${window.location.search}`.slice(0, 512),
				...(referrer ? { referrer_url: referrer } : {})
			};
			sessionStorage.setItem(LANDING_KEY, JSON.stringify(landing));
		}
	} catch {
		// storage unavailable
	}
}

function getAttribution(): AnalyticsProps {
	if (!browser) return {};
	captureAttribution();
	const out: AnalyticsProps = {};
	try {
		const utm = JSON.parse(sessionStorage.getItem(UTM_KEY) ?? '{}');
		if (utm && typeof utm === 'object') {
			if (typeof utm.utm_source === 'string') out.utm_source = utm.utm_source;
			if (typeof utm.utm_medium === 'string') out.utm_medium = utm.utm_medium;
			if (typeof utm.utm_campaign === 'string') out.utm_campaign = utm.utm_campaign;
		}
		const landing = JSON.parse(sessionStorage.getItem(LANDING_KEY) ?? 'null');
		if (landing && typeof landing === 'object') {
			if (typeof landing.landing_page === 'string') out.landing_page = landing.landing_page;
			if (typeof landing.referrer_url === 'string') out.referrer_url = landing.referrer_url;
		}
	} catch {
		// ignore malformed storage
	}
	return out;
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
	const now = Date.now();
	let existing: string | null = null;
	let issued = NaN;
	try {
		existing = localStorage.getItem(VISITOR_KEY);
		issued = Number(localStorage.getItem(VISITOR_ISSUED_KEY));
	} catch {
		// storage unavailable
	}
	if (existing && Number.isFinite(issued) && now - issued >= 0 && now - issued < ROTATE_MS) {
		if (!readCookie(VISITOR_COOKIE)) {
			writeCookie(VISITOR_COOKIE, `${existing}|${issued}`, ROTATE_MS / 1000);
		}
		return existing;
	}

	const raw = readCookie(VISITOR_COOKIE);
	if (raw) {
		const [cookieId, cookieIssuedRaw] = raw.split('|');
		const cookieIssued = Number(cookieIssuedRaw);
		if (
			cookieId &&
			Number.isFinite(cookieIssued) &&
			now - cookieIssued >= 0 &&
			now - cookieIssued < ROTATE_MS
		) {
			try {
				localStorage.setItem(VISITOR_KEY, cookieId);
				localStorage.setItem(VISITOR_ISSUED_KEY, String(cookieIssued));
			} catch {
				// storage unavailable
			}
			return cookieId;
		}
	}

	const next = randomId();
	try {
		localStorage.setItem(VISITOR_KEY, next);
		localStorage.setItem(VISITOR_ISSUED_KEY, String(now));
	} catch {
		// storage unavailable
	}
	writeCookie(VISITOR_COOKIE, `${next}|${now}`, ROTATE_MS / 1000);
	return next;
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
	const attribution = getAttribution();
	return {
		...attribution,
		...event,
		visitor_id: event.visitor_id ?? getVisitorId(),
		session_id: event.session_id ?? getSessionId(),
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
	if (!browser || isOptedOut() || isAdminPath()) return;
	send(withIds({ event, ...props }));
}

/** Escort several events in one request (max 20). */
export function escortBatch(events: AnalyticsEvent[]) {
	if (!browser || isOptedOut() || isAdminPath() || events.length === 0) return;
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
			if (isAdminPath()) return;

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
function sendOnExitPayload(body: unknown) {
	if (!browser) return;
	const payload = JSON.stringify(body);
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

export function escortOnExit(event: string, props: AnalyticsProps = {}) {
	if (!browser || isOptedOut() || isAdminPath()) return;
	sendOnExitPayload(withIds({ event, ...props }));
}

// --- Engagement time per route view ---------------------------------------
// Cumulative totals are kept per view and sent with a stable view_id on every
// flush (hidden / pagehide / SPA route change). The Worker upserts the row by
// view_id, so repeated sends update the same record instead of duplicating it.

const ENGAGEMENT_IDLE_MS = 30_000;
const POINTER_MOVE_THROTTLE_MS = 250;

type EngagementView = {
	viewId: string;
	path: string;
	startedAt: number;
	visibleMs: number;
	activeMs: number;
	visibleSince: number | null;
	activeSince: number | null;
	isVisible: boolean;
	lastActivityAt: number;
};

let engagementView: EngagementView | null = null;
let engagementCleanup: (() => void) | null = null;
let lastPointerMoveMark = 0;

function monotonicNow(): number {
	return typeof performance !== 'undefined' && typeof performance.now === 'function'
		? performance.now()
		: Date.now();
}

function syncEngagement(now: number) {
	const view = engagementView;
	if (!view) return;

	if (view.isVisible && view.visibleSince !== null) {
		view.visibleMs += Math.max(0, now - view.visibleSince);
		view.visibleSince = now;
	}

	if (view.activeSince !== null) {
		const idleCutoff = view.lastActivityAt + ENGAGEMENT_IDLE_MS;
		const end = Math.min(now, idleCutoff);
		if (end > view.activeSince) view.activeMs += end - view.activeSince;
		view.activeSince = view.isVisible && now < idleCutoff ? now : null;
	}
}

function markEngagementActivity(now = monotonicNow()) {
	const view = engagementView;
	if (!view || !view.isVisible) return;
	syncEngagement(now);
	view.lastActivityAt = now;
	view.activeSince = now;
}

/** Flush the current route view's cumulative engagement totals. */
export function flushEngagement() {
	if (!browser) return;
	const view = engagementView;
	if (!view) return;
	if (isOptedOut() || isAdminPathname(view.path)) return;
	const now = monotonicNow();
	syncEngagement(now);
	const openMs = Math.max(0, Math.round(now - view.startedAt));
	const visibleMs = Math.max(0, Math.round(view.visibleMs));
	const activeMs = Math.max(0, Math.round(view.activeMs));
	sendOnExitPayload(
		withIds({
			event: 'engagement',
			path: view.path,
			view_id: view.viewId,
			open_ms: openMs,
			visible_ms: visibleMs,
			active_ms: activeMs
		})
	);
}

/** Flush the previous route view and start a fresh one for the new path. */
export function startEngagementView(path: string) {
	if (!browser) return;
	flushEngagement();
	engagementView = null;
	if (isAdminPathname(path) || isOptedOut()) return;
	const now = monotonicNow();
	const visible = document.visibilityState === 'visible';
	engagementView = {
		viewId: randomId(),
		path,
		startedAt: now,
		visibleMs: 0,
		activeMs: 0,
		visibleSince: visible ? now : null,
		activeSince: visible ? now : null,
		isVisible: visible,
		lastActivityAt: now
	};
}

export function initEngagementTracking() {
	if (!browser || engagementCleanup) return;

	const onActivity = () => markEngagementActivity();
	const onPointerMove = () => {
		const now = monotonicNow();
		if (now - lastPointerMoveMark < POINTER_MOVE_THROTTLE_MS) return;
		lastPointerMoveMark = now;
		markEngagementActivity(now);
	};

	const onVisibilityChange = () => {
		const view = engagementView;
		if (!view) return;
		const now = monotonicNow();
		const visible = document.visibilityState === 'visible';
		if (visible) {
			if (!view.isVisible) {
				view.isVisible = true;
				view.visibleSince = now;
				view.lastActivityAt = now;
				view.activeSince = now;
			}
			return;
		}
		if (view.isVisible) {
			syncEngagement(now);
			view.isVisible = false;
			view.visibleSince = null;
			view.activeSince = null;
			flushEngagement();
		}
	};

	const onPageHide = () => flushEngagement();

	document.addEventListener('scroll', onActivity, { capture: true, passive: true });
	document.addEventListener('click', onActivity, { capture: true, passive: true });
	document.addEventListener('keydown', onActivity, { capture: true, passive: true });
	document.addEventListener('touchstart', onActivity, { capture: true, passive: true });
	document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
	document.addEventListener('visibilitychange', onVisibilityChange);
	window.addEventListener('pagehide', onPageHide);

	engagementCleanup = () => {
		document.removeEventListener('scroll', onActivity, true);
		document.removeEventListener('click', onActivity, true);
		document.removeEventListener('keydown', onActivity, true);
		document.removeEventListener('touchstart', onActivity, true);
		document.removeEventListener('pointermove', onPointerMove, true);
		document.removeEventListener('visibilitychange', onVisibilityChange);
		window.removeEventListener('pagehide', onPageHide);
	};
}

export function destroyEngagementTracking() {
	if (!browser) return;
	flushEngagement();
	engagementCleanup?.();
	engagementCleanup = null;
	engagementView = null;
}

let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
let heartbeatCleanup: (() => void) | null = null;
let lastHeartbeatActivity = 0;
let lastHeartbeatPath = '';
let lastHeartbeatSentAt = 0;

/** Reset the heartbeat active window (call on route changes or interaction). */
export function recordHeartbeatActivity() {
	if (!browser) return;
	lastHeartbeatActivity = Date.now();
	lastHeartbeatPath = window.location.pathname;
}

function sendHeartbeat(exit = false) {
	if (!browser || isAdminPath() || isOptedOut()) return;
	const now = Date.now();
	if (now - lastHeartbeatActivity > HEARTBEAT_IDLE_MS) return;
	if (!exit && document.visibilityState !== 'visible') return;
	if (!exit && now - lastHeartbeatSentAt < HEARTBEAT_INTERVAL_MS - 1000) return;
	const path = window.location.pathname;
	lastHeartbeatPath = path;
	lastHeartbeatSentAt = now;
	if (exit) escortOnExit('heartbeat', { path });
	else escort('heartbeat', { path });
}

/**
 * Send a lightweight heartbeat while a page is visible and the visitor has
 * been active recently. This gives session duration a real end time and keeps
 * single-page readers from being counted as instant bounces.
 */
export function initHeartbeat() {
	if (!browser || heartbeatTimer) return;
	lastHeartbeatActivity = Date.now();
	lastHeartbeatPath = window.location.pathname;
	lastHeartbeatSentAt = 0;

	const onActivity = () => {
		lastHeartbeatActivity = Date.now();
	};
	const onVisibility = () => {
		if (document.visibilityState === 'visible') lastHeartbeatActivity = Date.now();
		else sendHeartbeat(true);
	};
	const onPageHide = () => sendHeartbeat(true);

	document.addEventListener('pointerdown', onActivity, { capture: true, passive: true });
	document.addEventListener('keydown', onActivity, { capture: true, passive: true });
	document.addEventListener('scroll', onActivity, { capture: true, passive: true });
	document.addEventListener('touchstart', onActivity, { capture: true, passive: true });
	document.addEventListener('pointermove', onActivity, { capture: true, passive: true });
	document.addEventListener('visibilitychange', onVisibility);
	window.addEventListener('pagehide', onPageHide);

	heartbeatTimer = setInterval(() => {
		if (window.location.pathname !== lastHeartbeatPath) recordHeartbeatActivity();
		sendHeartbeat(false);
	}, HEARTBEAT_INTERVAL_MS);

	heartbeatCleanup = () => {
		document.removeEventListener('pointerdown', onActivity, true);
		document.removeEventListener('keydown', onActivity, true);
		document.removeEventListener('scroll', onActivity, true);
		document.removeEventListener('touchstart', onActivity, true);
		document.removeEventListener('pointermove', onActivity, true);
		document.removeEventListener('visibilitychange', onVisibility);
		window.removeEventListener('pagehide', onPageHide);
	};
}

export function destroyHeartbeat() {
	if (!browser) return;
	if (heartbeatTimer) clearInterval(heartbeatTimer);
	heartbeatTimer = null;
	heartbeatCleanup?.();
	heartbeatCleanup = null;
}
