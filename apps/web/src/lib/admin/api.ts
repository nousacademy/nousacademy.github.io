import { PUBLIC_API_BASE } from '$env/static/public';
import type { Order, Product, ProductStatus } from '$lib/store/types';
import { clearAdminToken, getAdminToken } from './auth';

const ADMIN_BASE = `${PUBLIC_API_BASE}/api/v1/admin`;
const API_BASE = `${PUBLIC_API_BASE}/api/v1`;

export class AdminApiError extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

async function parseError(res: Response, fallback: string): Promise<string> {
	const data = await res.json().catch(() => null);
	return data?.error?.message ?? `${fallback} (${res.status})`;
}

async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
	const token = getAdminToken();
	const headers = new Headers(init.headers);
	const body = init.body;
	if (body && typeof body === 'string' && !headers.has('Content-Type')) {
		headers.set('Content-Type', 'application/json');
	}
	if (token) headers.set('Authorization', `Bearer ${token}`);
	const res = await fetch(`${ADMIN_BASE}${path}`, { ...init, headers });
	if (res.status === 401) {
		clearAdminToken();
		throw new AdminApiError(401, 'Session expired. Please sign in again.');
	}
	return res;
}

export async function adminListProducts(): Promise<Product[]> {
	const res = await adminFetch('/products');
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to load products'));
	const data = (await res.json()) as { products: Product[] };
	return data.products ?? [];
}

export type ProductVariantPayload = { id?: string; label: string; stock: number };

export type ProductPayload = {
	slug: string;
	name: string;
	priceCents: number;
	salePriceCents: number | null;
	lead: string;
	details: { label: string; value: string }[];
	story: { heading: string; paragraphs: string[] }[];
	variants: ProductVariantPayload[];
	status: ProductStatus;
};

export type ProductStats = { views: number; addToCarts: number; orders: number };

export async function adminProductStats(): Promise<Record<string, ProductStats>> {
	const res = await adminFetch('/product-stats');
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to load product stats'));
	const data = (await res.json()) as { stats: Record<string, ProductStats> };
	return data.stats ?? {};
}

export async function adminDuplicateProduct(slug: string): Promise<Product> {
	const res = await adminFetch(`/products/${encodeURIComponent(slug)}/duplicate`, {
		method: 'POST'
	});
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to duplicate product'));
	return (await res.json()) as Product;
}

export async function adminCreateProduct(payload: ProductPayload): Promise<Product> {
	const res = await adminFetch('/products', { method: 'POST', body: JSON.stringify(payload) });
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to create product'));
	return (await res.json()) as Product;
}

export async function adminUpdateProduct(
	slug: string,
	payload: Omit<ProductPayload, 'slug'>
): Promise<Product> {
	const res = await adminFetch(`/products/${encodeURIComponent(slug)}`, {
		method: 'PUT',
		body: JSON.stringify(payload)
	});
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to update product'));
	return (await res.json()) as Product;
}

export async function adminDeleteProduct(slug: string): Promise<void> {
	const res = await adminFetch(`/products/${encodeURIComponent(slug)}`, { method: 'DELETE' });
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to delete product'));
}

export async function adminUploadImage(
	slug: string,
	image: { dataBase64: string; contentType: string; alt: string }
): Promise<{ id: string; url: string; alt: string }> {
	const res = await adminFetch(`/products/${encodeURIComponent(slug)}/images`, {
		method: 'POST',
		body: JSON.stringify(image)
	});
	if (!res.ok) throw new AdminApiError(res.status, await parseError(res, 'Failed to upload image'));
	return await res.json();
}

export async function adminSetDefaultImage(slug: string, id: string): Promise<Product> {
	const res = await adminFetch(
		`/products/${encodeURIComponent(slug)}/images/${encodeURIComponent(id)}/default`,
		{ method: 'POST' }
	);
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to set default image'));
	return (await res.json()) as Product;
}

export async function adminDeleteImage(id: string): Promise<void> {
	const res = await adminFetch(`/images/${encodeURIComponent(id)}`, { method: 'DELETE' });
	if (!res.ok) throw new AdminApiError(res.status, await parseError(res, 'Failed to delete image'));
}

export async function adminListOrders(): Promise<Order[]> {
	const res = await adminFetch('/orders');
	if (!res.ok) throw new AdminApiError(res.status, await parseError(res, 'Failed to load orders'));
	const data = (await res.json()) as { orders: Order[] };
	return data.orders ?? [];
}

export async function adminFulfillOrder(id: string, trackingNumber: string): Promise<Order> {
	const res = await adminFetch(`/orders/${encodeURIComponent(id)}/fulfill`, {
		method: 'POST',
		body: JSON.stringify({ trackingNumber })
	});
	if (!res.ok)
		throw new AdminApiError(res.status, await parseError(res, 'Failed to update fulfillment'));
	return (await res.json()) as Order;
}

export type AnalyticsSummary = {
	total: number;
	days: number | null;
	from: string | null;
	to: string | null;
	pageviews: number;
	uniqueVisitors: number;
	sessions: number;
	orders: number;
	revenue: number;
	avgSessionDurationMs: number;
	avgPagesPerSession: number;
	bounceRate: number;
	newVsReturning: { new: number; returning: number };
	funnel: {
		pageviews: number;
		productViews: number;
		addToCarts: number;
		checkouts: number;
		orders: number;
	};
	byEvent: { event: string; count: number }[];
	byProduct: { product_slug: string; count: number }[];
	byPath: { path: string; count: number }[];
	byPathEngagement?: {
		path: string;
		views: number;
		medianOpenMs: number;
		medianVisibleMs: number;
		medianActiveMs: number;
	}[];
	byCountry: { country: string | null; count: number }[];
	byReferrer: { referrer_host: string | null; count: number }[];
	byButton: { button: string; count: number }[];
	byEntity: {
		source_id: string | null;
		entity_id: string;
		entity_type: string | null;
		entity_title: string | null;
		count: number;
	}[];
	byUtm: {
		utm_source: string | null;
		utm_medium: string | null;
		utm_campaign: string | null;
		count: number;
	}[];
	byLanding: { landing_page: string | null; count: number }[];
	byScrollDepth: { depth: number; count: number }[];
	byExit: { path: string; count: number }[];
	byDevice: { device: string; count: number }[];
	byViewport: { width: number; count: number }[];
	byDay: {
		day: string;
		count: number;
		pageviews: number;
		visitors: number;
		sessions: number;
	}[];
};

export type AnalyticsFilters = {
	from?: string | null;
	to?: string | null;
	path?: string | null;
	referrer?: string | null;
	device?: string | null;
	excludeAdmin?: boolean;
	excludeBots?: boolean;
};

export type SummaryQuery = AnalyticsFilters & { days?: number | null; tzOffset?: number | null };

function applyAnalyticsFilters(params: URLSearchParams, filters: AnalyticsFilters) {
	if (filters.from) params.set('from', filters.from);
	if (filters.to) params.set('to', filters.to);
	if (filters.path) params.set('path', filters.path);
	if (filters.referrer) params.set('referrer', filters.referrer);
	if (filters.device) params.set('device', filters.device);
	if (filters.excludeAdmin) params.set('exclude_admin', '1');
	if (filters.excludeBots) params.set('exclude_bots', '1');
}

export async function fetchSummary(
	query: SummaryQuery | number | null = {}
): Promise<AnalyticsSummary> {
	const normalized: SummaryQuery =
		typeof query === 'number' || query === null ? { days: query } : query;
	const params = new URLSearchParams();
	if (normalized.days) params.set('days', String(normalized.days));
	if (normalized.tzOffset !== null && normalized.tzOffset !== undefined) {
		params.set('tz_offset', String(normalized.tzOffset));
	}
	applyAnalyticsFilters(params, normalized);
	const qs = params.toString();
	const res = await fetch(`${API_BASE}/psychopompos/summary${qs ? `?${qs}` : ''}`);
	if (!res.ok) throw new Error(await parseError(res, 'Failed to load analytics'));
	return (await res.json()) as AnalyticsSummary;
}

export type AnalyticsEventRow = {
	id: number;
	ts: string;
	event: string;
	path: string | null;
	product_slug: string | null;
	price: number | null;
	button: string | null;
	viewport_width: number | null;
	source_id: string | null;
	entity_id: string | null;
	entity_type: string | null;
	entity_title: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	landing_page: string | null;
	referrer_url: string | null;
	square_size: number | null;
	cube_order: number | null;
	scroll_depth: number | null;
	view_id?: string | null;
	open_ms?: number | null;
	visible_ms?: number | null;
	active_ms?: number | null;
	is_bot?: number | null;
	is_internal?: number | null;
	referrer_host: string | null;
	country: string | null;
	visitor_id: string | null;
	session_id: string | null;
};

export type EventsQuery = AnalyticsFilters & {
	event?: string;
	q?: string;
	sort?: 'asc' | 'desc';
	limit?: number;
	offset?: number;
};

export async function fetchEvents(
	query: EventsQuery = {}
): Promise<{ events: AnalyticsEventRow[]; total: number; limit: number; offset: number }> {
	const params = new URLSearchParams();
	if (query.event) params.set('event', query.event);
	if (query.q) params.set('q', query.q);
	if (query.sort) params.set('sort', query.sort);
	params.set('limit', String(query.limit ?? 25));
	params.set('offset', String(query.offset ?? 0));
	applyAnalyticsFilters(params, query);
	const res = await fetch(`${API_BASE}/psychopompos/events?${params}`);
	if (!res.ok) throw new Error(await parseError(res, 'Failed to load events'));
	const data = (await res.json()) as {
		events: AnalyticsEventRow[];
		total: number;
		limit: number;
		offset: number;
	};
	return {
		events: data.events ?? [],
		total: data.total ?? 0,
		limit: data.limit ?? query.limit ?? 25,
		offset: data.offset ?? query.offset ?? 0
	};
}

export async function fetchRecentEvents(limit = 25): Promise<AnalyticsEventRow[]> {
	return (await fetchEvents({ limit, offset: 0 })).events;
}

export async function fetchVisitorEvents(
	visitorQuery: string,
	limit = 500
): Promise<AnalyticsEventRow[]> {
	const prefix = visitorQuery.trim();
	const fetchEvent = async (event: 'pageview' | 'node_view') => {
		const params = new URLSearchParams({
			event,
			visitor_prefix: prefix,
			limit: String(limit)
		});
		const res = await fetch(`${API_BASE}/psychopompos/events?${params}`);
		if (!res.ok) throw new Error(await parseError(res, 'Failed to load visitor journey'));
		const data = (await res.json()) as { events: AnalyticsEventRow[] };
		return data.events ?? [];
	};
	const [pageviews, nodeViews] = await Promise.all([
		fetchEvent('pageview'),
		fetchEvent('node_view')
	]);
	return [...pageviews, ...nodeViews].sort(
		(a, b) => Date.parse(a.ts) - Date.parse(b.ts) || a.id - b.id
	);
}

export type ChartRecord = {
	id: number;
	ts: string;
	email: string | null;
	chart_type: string | null;
	chart_summary: string | null;
	birth_date: string | null;
	birth_time: string | null;
	birth_place: string | null;
	birth_lat: number | null;
	birth_lon: number | null;
	birth_tz: string | null;
};

export async function adminListChartRecords(): Promise<ChartRecord[]> {
	const res = await adminFetch('/chart-records');
	if (!res.ok) throw new AdminApiError(res.status, await parseError(res, 'Failed to load charts'));
	const data = (await res.json()) as { charts: ChartRecord[] };
	return data.charts ?? [];
}
