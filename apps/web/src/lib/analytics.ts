import { browser } from '$app/environment';
import { PUBLIC_API_BASE } from '$env/static/public';

export type AnalyticsProps = {
	path?: string;
	product_slug?: string;
	price?: number;
	referrer_host?: string;
};

export type AnalyticsEvent = { event: string } & AnalyticsProps;

const ENDPOINT = `${PUBLIC_API_BASE}/api/v1/psychopompos`;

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
	send({ event, ...props });
}

/** Escort several events in one request (max 20). */
export function escortBatch(events: AnalyticsEvent[]) {
	if (events.length === 0) return;
	send({ events });
}
