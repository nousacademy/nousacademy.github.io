<script lang="ts">
	import { onMount } from 'svelte';
	import { Dialog } from 'bits-ui';
	import { goto } from '$app/navigation';
	import { clearAdminToken, getAdminToken } from '$lib/admin/auth';
	import { applyAnalyticsUrlParam, isOptedOut, setAnalyticsOptOut } from '$lib/analytics';
	import { readingMinutesForArticlePath } from '$lib/articleReading';
	import {
		AdminApiError,
		adminCreateProduct,
		adminDeleteImage,
		adminDeleteProduct,
		adminDuplicateProduct,
		adminFulfillOrder,
		adminListChartRecords,
		adminListOrders,
		adminListProducts,
		adminProductStats,
		adminSetDefaultImage,
		adminUpdateProduct,
		adminUploadImage,
		fetchEvents,
		fetchSummary,
		fetchVisitorEvents,
		type AnalyticsEventRow,
		type ChartRecord,
		type AnalyticsSummary
	} from '$lib/admin/api';
	import { formatPrice, resolveImageUrl } from '$lib/store/api';
	import type { Order, Product, ProductImage, ProductStatus, StorySection } from '$lib/store/types';

	const MAX_IMAGE_BYTES = 1_200_000;
	const SEEN_ORDERS_KEY = 'nous_admin_seen_orders_v1';

	let authed = false;
	let tab: 'overview' | 'products' | 'orders' | 'charts' = 'overview';
	let analyticsOptedOut = false;

	// Overview / analytics filters
	type DatePreset = '7' | '30' | '90' | 'all' | 'today' | 'yesterday' | 'custom';
	type ChartMetric = 'pageviews' | 'visitors' | 'sessions';
	let datePreset: DatePreset = '30';
	let customFrom = '';
	let customTo = '';
	let compareEnabled = true;
	let excludeBots = true;
	let segmentPath = '';
	let segmentReferrer = '';
	let segmentDevice = '';
	let filterFrom: string | null = null;
	let filterTo: string | null = null;
	let summary: AnalyticsSummary | null = null;
	let previousSummary: AnalyticsSummary | null = null;
	let analyticsLoading = false;
	let analyticsError = '';
	let analyticsRequestId = 0;
	let chartMetric: ChartMetric = 'pageviews';
	let filterPaths: string[] = [];
	let filterReferrers: (string | null)[] = [];
	let availableEvents: string[] = [];

	// Recent events table
	let events: AnalyticsEventRow[] = [];
	let eventsTotal = 0;
	let eventsLoading = false;
	let eventsError = '';
	let eventsRequestId = 0;
	let eventsQuery = '';
	let eventsEventFilter = '';
	let eventsSort: 'asc' | 'desc' = 'desc';
	let eventsPage = 0;
	let eventsPageSize = 25;
	let eventsZone: 'local' | 'utc' = 'local';
	let eventsExporting = false;

	// Products
	let products: Product[] = [];
	let productsLoading = false;
	let productsError = '';
	let saveMessage = '';
	let productStats: Record<string, { views: number; addToCarts: number; orders: number }> = {};
	let productSearch = '';
	let productStatusFilter: 'all' | ProductStatus = 'all';
	let productSort: 'updated-desc' | 'name-asc' | 'price-asc' | 'price-desc' | 'status' =
		'updated-desc';
	let productPage = 0;
	let productPageSize = 10;
	let selectedProductSlugs: string[] = [];
	let bulkStatus: ProductStatus = 'active';
	let bulkBusy = false;
	let inlineBusy = false;
	let inlineStockSlug = '';
	let inlineStockRows: { id: string; label: string; stock: string }[] = [];

	type JourneyNodeClick = {
		ts: string;
		sourceId: string | null;
		entityId: string | null;
		entityType: string | null;
		entityTitle: string | null;
	};

	type JourneyStop = {
		path: string;
		ts: string;
		durationMs: number | null;
		nodeClicks: JourneyNodeClick[];
	};

	type JourneySession = {
		key: string;
		visitorId: string | null;
		sessionId: string | null;
		startTs: string;
		endTs: string;
		stops: JourneyStop[];
		nodeClickCount: number;
	};

	// Visitor flow
	let journeyQuery = '';
	let journeyFor = '';
	let journeySessions: JourneySession[] = [];
	let journeyLoading = false;
	let journeyError = '';

	// Orders
	let orders: Order[] = [];
	let ordersLoading = false;
	let ordersError = '';
	let unseenOrders: string[] = [];
	let orderSearch = '';
	let orderStatusFilter = 'all';
	let orderDateFrom = '';
	let orderDateTo = '';
	let orderSort: 'date-desc' | 'date-asc' | 'total-desc' | 'total-asc' = 'date-desc';
	let orderPage = 0;
	let orderPageSize = 10;
	let selectedOrderId: string | null = null;
	let orderTrackingNumber = '';
	let orderFulfilling = false;
	let orderActionError = '';
	let ordersSummary: AnalyticsSummary | null = null;

	// Tracked Thema charts
	let chartRecords: ChartRecord[] = [];
	let chartsLoading = false;
	let chartsError = '';

	// Editor
	let editorOpen = false;
	let isNewProduct = false;
	let editingSlug = '';
	let fName = '';
	let fSlug = '';
	let fPrice = '';
	let fSalePrice = '';
	let fLead = '';
	let fDetails = '';
	let fStory = '';
	let fSlugEdited = false;
	let fImages: ProductImage[] = [];
	let fVariants: { id?: string; label: string; stock: string | number | null }[] = [];
	let fStatus: ProductStatus = 'active';
	let formError = '';
	let saving = false;
	let uploading = false;

	$: productViews = summary?.byEvent.find((item) => item.event === 'product_view')?.count ?? 0;
	$: addToCarts = summary?.byEvent.find((item) => item.event === 'add_to_cart')?.count ?? 0;
	$: abandonedCarts = summary?.byEvent.find((item) => item.event === 'cart_abandoned')?.count ?? 0;
	$: buttonClicks = summary?.byEvent.find((item) => item.event === 'button_click')?.count ?? 0;
	$: nodeViews = summary?.byEvent.find((item) => item.event === 'node_view')?.count ?? 0;
	$: maxEvent = Math.max(1, ...(summary?.byEvent.map((item) => item.count) ?? [1]));
	$: maxProduct = Math.max(1, ...(summary?.byProduct.map((item) => item.count) ?? [1]));
	$: maxPath = Math.max(1, ...(summary?.byPath.map((item) => item.count) ?? [1]));
	$: maxCountry = Math.max(1, ...(summary?.byCountry.map((item) => item.count) ?? [1]));
	$: maxReferrer = Math.max(1, ...(summary?.byReferrer?.map((item) => item.count) ?? [1]));
	$: maxButton = Math.max(1, ...(summary?.byButton?.map((item) => item.count) ?? [1]));
	$: maxEntity = Math.max(1, ...(summary?.byEntity?.map((item) => item.count) ?? [1]));
	$: maxUtm = Math.max(1, ...(summary?.byUtm?.map((item) => item.count) ?? [1]));
	$: maxLanding = Math.max(1, ...(summary?.byLanding?.map((item) => item.count) ?? [1]));
	$: maxDevice = Math.max(1, ...(summary?.byDevice?.map((item) => item.count) ?? [1]));
	$: maxViewport = Math.max(1, ...(summary?.byViewport?.map((item) => item.count) ?? [1]));
	$: maxDay = Math.max(1, ...(summary?.byDay.map((item) => item.count) ?? [1]));
	$: maxExit = Math.max(1, ...(summary?.byExit?.map((item) => item.count) ?? [1]));
	$: maxLandingSum = Math.max(
		1,
		...(summary ? [summary.byLanding?.reduce((sum, item) => sum + item.count, 0) ?? 1] : [1])
	);
	$: maxScrollDepth = Math.max(1, ...(summary?.byScrollDepth?.map((item) => item.count) ?? [1]));
	$: scrollDepthTotal = summary?.byScrollDepth?.reduce((sum, item) => sum + item.count, 0) ?? 0;
	$: productCounts = countProductsByStatus(products);
	$: totalInventory = products.reduce(
		(sum, product) => sum + product.variants.reduce((stock, variant) => stock + variant.stock, 0),
		0
	);
	$: lowStockCount = products.reduce(
		(total, product) =>
			total + product.variants.filter((variant) => variant.stock >= 0 && variant.stock <= 5).length,
		0
	);
	$: filteredProducts = filterAndSortProducts(
		products,
		productSearch,
		productStatusFilter,
		productSort
	);
	$: productPageCount = Math.max(1, Math.ceil(filteredProducts.length / productPageSize));
	$: pagedProducts = filteredProducts.slice(
		productPage * productPageSize,
		(productPage + 1) * productPageSize
	);
	$: allPageSelected =
		pagedProducts.length > 0 && pagedProducts.every((p) => selectedProductSlugs.includes(p.slug));
	$: selectedOrder = selectedOrderId
		? (orders.find((order) => order.id === selectedOrderId) ?? null)
		: null;
	$: orderDateFiltered = filterOrdersByDate(orders, orderDateFrom, orderDateTo);
	$: orderKpis = computeOrderKpis(orderDateFiltered);
	$: filteredOrders = filterAndSortOrders(
		orderDateFiltered,
		orderSearch,
		orderStatusFilter,
		orderSort
	);
	$: orderPageCount = Math.max(1, Math.ceil(filteredOrders.length / orderPageSize));
	$: pagedOrders = filteredOrders.slice(orderPage * orderPageSize, (orderPage + 1) * orderPageSize);
	$: orderConversion = ordersSummary?.sessions
		? (orderKpis.orders / ordersSummary.sessions) * 100
		: 0;
	$: returningRate = summary ? returningRateFor(summary) : 0;
	$: conversionRate = summary ? conversionRateFor(summary) : 0;
	$: chartSeries = buildChartSeries(summary);
	$: chartMax = Math.max(1, ...chartSeries.map((day) => day[chartMetric] ?? 0));
	$: chartTicks = [chartMax, Math.round(chartMax / 2), 0];
	$: funnelSteps = summary ? buildFunnelSteps(summary) : [];
	$: activeSegmentCount =
		(segmentPath ? 1 : 0) + (segmentReferrer ? 1 : 0) + (segmentDevice ? 1 : 0);

	function formatDevice(device: string): string {
		if (device === 'mobile') return 'Mobile (<768px)';
		if (device === 'desktop') return 'Desktop (≥768px)';
		return 'Unknown';
	}

	onMount(() => {
		applyAnalyticsUrlParam(new URLSearchParams(window.location.search).get('analytics'));
		analyticsOptedOut = isOptedOut();
		if (!getAdminToken()) {
			goto('/admin', { replaceState: true });
			return;
		}
		authed = true;
		const today = new Date();
		customTo = localDateInput(today);
		customFrom = localDateInput(new Date(today.getTime() - 6 * 86_400_000));
		applyFilters();
		void loadProducts();
	});

	function errorMessage(err: unknown): string {
		return err instanceof Error ? err.message : 'Something went wrong.';
	}

	function handleAdminError(err: unknown, apply: (message: string) => void) {
		if (err instanceof AdminApiError && err.status === 401) {
			goto('/admin', { replaceState: true });
			return;
		}
		apply(errorMessage(err));
	}

	function logout() {
		clearAdminToken();
		goto('/admin', { replaceState: true });
	}

	function localDateInput(date: Date): string {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}

	function localDayBounds(dateStr: string): { from: string; to: string } | null {
		const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
		if (!match) return null;
		const start = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
		const end = new Date(start.getTime());
		end.setDate(end.getDate() + 1);
		return { from: start.toISOString(), to: end.toISOString() };
	}

	function startOfLocalDay(date: Date): Date {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate());
	}

	function addLocalDays(date: Date, days: number): Date {
		const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
		next.setDate(next.getDate() + days);
		return next;
	}

	function computeDateRange(): { from: string | null; to: string | null } {
		const now = new Date();
		const today = startOfLocalDay(now);
		const tomorrow = addLocalDays(today, 1);
		if (datePreset === 'all') return { from: null, to: null };
		if (datePreset === 'today') {
			return { from: today.toISOString(), to: tomorrow.toISOString() };
		}
		if (datePreset === 'yesterday') {
			const yesterday = addLocalDays(today, -1);
			return { from: yesterday.toISOString(), to: today.toISOString() };
		}
		if (datePreset === '7' || datePreset === '30' || datePreset === '90') {
			const count = Number(datePreset);
			const start = addLocalDays(today, -(count - 1));
			return { from: start.toISOString(), to: tomorrow.toISOString() };
		}
		let fromDate = customFrom;
		let toDate = customTo;
		if (fromDate && toDate && fromDate > toDate) {
			const swap = fromDate;
			fromDate = toDate;
			toDate = swap;
		}
		const fromBounds = localDayBounds(fromDate);
		const toBounds = localDayBounds(toDate);
		return {
			from: fromBounds?.from ?? null,
			to: toBounds?.to ?? null
		};
	}

	function currentFilters() {
		return {
			from: filterFrom,
			to: filterTo,
			path: segmentPath || null,
			referrer: segmentReferrer || null,
			device: segmentDevice || null,
			excludeBots
		};
	}

	function returningRateFor(item: AnalyticsSummary): number {
		if (!item.uniqueVisitors) return 0;
		return (item.newVsReturning.returning / item.uniqueVisitors) * 100;
	}

	function conversionRateFor(item: AnalyticsSummary): number {
		if (!item.sessions) return 0;
		return (item.orders / item.sessions) * 100;
	}

	function localDateKeyFromIso(iso: string | null | undefined, endExclusive = false) {
		if (!iso) return undefined;
		const ms = Date.parse(iso);
		if (Number.isNaN(ms)) return undefined;
		return localDateInput(new Date(endExclusive ? ms - 1 : ms));
	}

	function buildChartSeries(item: AnalyticsSummary | null) {
		if (!item)
			return [] as {
				day: string;
				count: number;
				pageviews: number;
				visitors: number;
				sessions: number;
			}[];
		const byDay = new Map(item.byDay.map((day) => [day.day, day]));
		const startDay = localDateKeyFromIso(item.from) ?? item.byDay[0]?.day;
		const endDay = localDateKeyFromIso(item.to, true) ?? item.byDay[item.byDay.length - 1]?.day;
		if (!startDay || !endDay) return [];
		const out: {
			day: string;
			count: number;
			pageviews: number;
			visitors: number;
			sessions: number;
		}[] = [];
		const [sy, sm, sd] = startDay.split('-').map(Number);
		const [ey, em, ed] = endDay.split('-').map(Number);
		const start = new Date(sy, sm - 1, sd);
		const end = new Date(ey, em - 1, ed);
		if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
			return [...item.byDay];
		}
		let cursor = start;
		let guard = 0;
		while (cursor <= end && guard < 400) {
			const key = localDateInput(cursor);
			out.push(
				byDay.get(key) ?? {
					day: key,
					count: 0,
					pageviews: 0,
					visitors: 0,
					sessions: 0
				}
			);
			cursor = addLocalDays(cursor, 1);
			guard++;
		}
		return out;
	}

	function buildFunnelSteps(item: AnalyticsSummary) {
		const f = item.funnel;
		const steps = [
			{ label: 'Pageview', value: f.pageviews },
			{ label: 'Product view', value: f.productViews },
			{ label: 'Add to cart', value: f.addToCarts },
			{ label: 'Checkout', value: f.checkouts },
			{ label: 'Order', value: f.orders }
		];
		const base = Math.max(1, steps[0].value);
		return steps.map((step, index) => ({
			...step,
			share: (step.value / base) * 100,
			stepRate:
				index === 0 ? 100 : steps[index - 1].value ? (step.value / steps[index - 1].value) * 100 : 0
		}));
	}

	function applyFilters() {
		const range = computeDateRange();
		filterFrom = range.from;
		filterTo = range.to;
		if (datePreset === 'all') {
			customFrom = '';
			customTo = '';
		} else if (datePreset !== 'custom' && range.from && range.to) {
			customFrom = localDateInput(new Date(range.from));
			customTo = localDateInput(new Date(Date.parse(range.to) - 1));
		}
		eventsPage = 0;
		void loadAnalytics();
		void loadEvents();
	}

	async function loadAnalytics() {
		const requestId = ++analyticsRequestId;
		analyticsLoading = true;
		analyticsError = '';
		try {
			const filters = currentFilters();
			const tzOffset = new Date().getTimezoneOffset();
			const current = await fetchSummary({ ...filters, tzOffset });
			let previous: AnalyticsSummary | null = null;
			if (compareEnabled && filters.from && filters.to) {
				const span = Date.parse(filters.to) - Date.parse(filters.from);
				previous = await fetchSummary({
					...filters,
					tzOffset,
					from: new Date(Date.parse(filters.from) - span).toISOString(),
					to: filters.from
				});
			}
			if (requestId !== analyticsRequestId) return;
			summary = current;
			previousSummary = previous;
			if (!segmentPath && !segmentReferrer && !segmentDevice) {
				filterPaths = current.byPath.map((item) => item.path);
				filterReferrers = current.byReferrer.map((item) => item.referrer_host);
			}
			availableEvents = current.byEvent.map((item) => item.event);
		} catch (err) {
			if (requestId !== analyticsRequestId) return;
			analyticsError = errorMessage(err);
		} finally {
			if (requestId === analyticsRequestId) analyticsLoading = false;
		}
	}

	async function loadEvents() {
		const requestId = ++eventsRequestId;
		eventsLoading = true;
		eventsError = '';
		try {
			const result = await fetchEvents({
				...currentFilters(),
				event: eventsEventFilter || undefined,
				q: eventsQuery.trim() || undefined,
				sort: eventsSort,
				limit: eventsPageSize,
				offset: eventsPage * eventsPageSize
			});
			if (requestId !== eventsRequestId) return;
			events = result.events;
			eventsTotal = result.total;
		} catch (err) {
			if (requestId !== eventsRequestId) return;
			eventsError = errorMessage(err);
		} finally {
			if (requestId === eventsRequestId) eventsLoading = false;
		}
	}

	function setPreset(preset: DatePreset) {
		datePreset = preset;
		applyFilters();
	}

	function onCustomDateChange() {
		datePreset = 'custom';
		if (customFrom && customTo && customFrom > customTo) {
			const swap = customFrom;
			customFrom = customTo;
			customTo = swap;
		}
		applyFilters();
	}

	function toggleCompare() {
		compareEnabled = !compareEnabled;
		void loadAnalytics();
	}

	function updateBrowserAnalytics(enabled: boolean) {
		setAnalyticsOptOut(!enabled);
		try {
			const url = new URL(window.location.href);
			url.searchParams.delete('analytics');
			history.replaceState(history.state, '', url);
		} catch {
			// URL update is best-effort
		}
		analyticsOptedOut = isOptedOut();
	}

	function toggleExcludeBots() {
		excludeBots = !excludeBots;
		applyFilters();
	}

	function toggleSegment(kind: 'path' | 'referrer' | 'device', value: string) {
		if (kind === 'path') segmentPath = segmentPath === value ? '' : value;
		if (kind === 'referrer') segmentReferrer = segmentReferrer === value ? '' : value;
		if (kind === 'device') segmentDevice = segmentDevice === value ? '' : value;
		applyFilters();
	}

	function setSegment(kind: 'path' | 'referrer' | 'device', value: string) {
		if (kind === 'path') segmentPath = value;
		if (kind === 'referrer') segmentReferrer = value;
		if (kind === 'device') segmentDevice = value;
		applyFilters();
	}

	function clearSegments() {
		segmentPath = '';
		segmentReferrer = '';
		segmentDevice = '';
		applyFilters();
	}

	function toggleEventFilter(value: string) {
		eventsEventFilter = eventsEventFilter === value ? '' : value;
		eventsPage = 0;
		void loadEvents();
	}

	function onEventsSearchSubmit(event: SubmitEvent) {
		event.preventDefault();
		eventsPage = 0;
		void loadEvents();
	}

	function changeEventsSort(event: Event) {
		eventsSort = (event.target as HTMLSelectElement).value === 'asc' ? 'asc' : 'desc';
		eventsPage = 0;
		void loadEvents();
	}

	function changeEventsEvent(event: Event) {
		eventsEventFilter = (event.target as HTMLSelectElement).value;
		eventsPage = 0;
		void loadEvents();
	}

	function changeEventsPageSize(event: Event) {
		const value = Number((event.target as HTMLSelectElement).value);
		eventsPageSize = [25, 50, 100].includes(value) ? value : 25;
		eventsPage = 0;
		void loadEvents();
	}

	function gotoEventsPage(page: number) {
		const maxPage = Math.max(0, Math.ceil(eventsTotal / eventsPageSize) - 1);
		eventsPage = Math.max(0, Math.min(maxPage, page));
		void loadEvents();
	}

	function percentLabel(count: number, total: number): string {
		if (!total) return '0%';
		return `${((count / total) * 100).toFixed(1)}%`;
	}

	function metricDelta(currentValue: number, previousValue: number): string {
		if (!compareEnabled || !previousSummary) return '';
		if (!previousValue) return currentValue ? 'new' : '0%';
		const pct = ((currentValue - previousValue) / previousValue) * 100;
		return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
	}

	function deltaIsDown(currentValue: number, previousValue: number): boolean {
		return compareEnabled && !!previousSummary && currentValue < previousValue;
	}

	function csvEscape(value: unknown): string {
		if (value === null || value === undefined) return '';
		const text = String(value);
		return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
	}

	async function exportEventsCsv() {
		eventsExporting = true;
		try {
			const all: AnalyticsEventRow[] = [];
			const limit = 500;
			let offset = 0;
			let total = Infinity;
			while (offset < total && all.length < 10000) {
				const res = await fetchEvents({
					...currentFilters(),
					event: eventsEventFilter || undefined,
					q: eventsQuery.trim() || undefined,
					sort: eventsSort,
					limit,
					offset
				});
				total = res.total;
				all.push(...res.events);
				if (res.events.length === 0) break;
				offset += res.events.length;
			}
			const columns = [
				'id',
				'ts',
				'event',
				'path',
				'product_slug',
				'price',
				'button',
				'node',
				'node_id',
				'node_type',
				'visitor',
				'session',
				'viewport_width',
				'referrer_host',
				'referrer_url',
				'country',
				'utm_source',
				'utm_medium',
				'utm_campaign',
				'landing_page',
				'square_size',
				'cube_order',
				'scroll_depth',
				'view_id',
				'open_ms',
				'visible_ms',
				'active_ms'
			];
			const lines = [columns.join(',')];
			for (const event of all) {
				lines.push(
					[
						event.id,
						event.ts,
						event.event,
						event.path,
						event.product_slug,
						event.price,
						event.button,
						event.entity_title,
						event.entity_id,
						event.entity_type,
						event.visitor_id,
						event.session_id,
						event.viewport_width,
						event.referrer_host,
						event.referrer_url,
						event.country,
						event.utm_source,
						event.utm_medium,
						event.utm_campaign,
						event.landing_page,
						event.square_size,
						event.cube_order,
						event.scroll_depth,
						event.view_id,
						event.open_ms,
						event.visible_ms,
						event.active_ms
					]
						.map(csvEscape)
						.join(',')
				);
			}
			const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = `nous-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
			link.click();
			URL.revokeObjectURL(url);
		} catch (err) {
			eventsError = errorMessage(err);
		} finally {
			eventsExporting = false;
		}
	}

	function buildJourneySessions(rows: AnalyticsEventRow[]): JourneySession[] {
		const flowRows = rows
			.filter((row) => (row.event === 'pageview' || row.event === 'node_view') && row.path)
			.slice()
			.sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts) || a.id - b.id);

		type Group = { visitorId: string | null; sessionId: string | null; rows: AnalyticsEventRow[] };
		const groups: Group[] = [];
		for (const row of flowRows) {
			const tsMs = Date.parse(row.ts);
			const previous = groups[groups.length - 1];
			let join = false;
			if (previous && previous.visitorId === (row.visitor_id ?? null)) {
				if (previous.sessionId && row.session_id) {
					join = previous.sessionId === row.session_id;
				} else {
					const previousEnd = Date.parse(previous.rows[previous.rows.length - 1].ts);
					join = tsMs - previousEnd <= 30 * 60 * 1000;
				}
			}
			if (join && previous) previous.rows.push(row);
			else {
				groups.push({
					visitorId: row.visitor_id ?? null,
					sessionId: row.session_id ?? null,
					rows: [row]
				});
			}
		}

		return groups
			.map((group) => {
				const ordered = group.rows;
				const stops: JourneyStop[] = [];
				for (const row of ordered) {
					if (row.event === 'pageview') {
						stops.push({
							path: row.path ?? '/',
							ts: row.ts,
							durationMs: null,
							nodeClicks: []
						});
						continue;
					}
					const target =
						[...stops].reverse().find((stop) => stop.path === row.path) ?? stops.at(-1);
					if (!target) continue;
					target.nodeClicks.push({
						ts: row.ts,
						sourceId: row.source_id,
						entityId: row.entity_id,
						entityType: row.entity_type,
						entityTitle: row.entity_title
					});
				}
				stops.forEach((stop, index) => {
					const next = stops[index + 1];
					stop.durationMs = next ? Math.max(0, Date.parse(next.ts) - Date.parse(stop.ts)) : null;
				});
				const nodeClickCount = stops.reduce((count, stop) => count + stop.nodeClicks.length, 0);
				return {
					key: `${group.visitorId ?? 'anon'}:${group.sessionId ?? ordered[0]?.ts ?? ''}:${ordered[0]?.id ?? ''}`,
					visitorId: group.visitorId,
					sessionId: group.sessionId,
					startTs: ordered[0]?.ts ?? '',
					endTs: ordered[ordered.length - 1]?.ts ?? '',
					stops,
					nodeClickCount
				};
			})
			.filter((session) => session.stops.length > 0)
			.sort((a, b) => Date.parse(b.endTs) - Date.parse(a.endTs));
	}

	async function loadJourney(queryOverride?: string) {
		const query = (queryOverride ?? journeyQuery).trim();
		if (!query) return;
		journeyQuery = query;
		journeyLoading = true;
		journeyError = '';
		try {
			const rows = await fetchVisitorEvents(query);
			journeySessions = buildJourneySessions(rows);
			journeyFor = query;
		} catch (err) {
			journeySessions = [];
			journeyFor = '';
			journeyError = errorMessage(err);
		} finally {
			journeyLoading = false;
		}
	}

	function onJourneySubmit(event: SubmitEvent) {
		event.preventDefault();
		void loadJourney();
	}

	async function loadProducts() {
		productsLoading = true;
		productsError = '';
		try {
			const [nextProducts, nextStats] = await Promise.all([
				adminListProducts(),
				adminProductStats().catch(() => ({}))
			]);
			products = nextProducts;
			productStats = nextStats;
		} catch (err) {
			handleAdminError(err, (message) => (productsError = message));
		} finally {
			productsLoading = false;
		}
	}

	function countProductsByStatus(list: Product[]) {
		return {
			active: list.filter((product) => (product.status ?? 'active') === 'active').length,
			draft: list.filter((product) => product.status === 'draft').length,
			archived: list.filter((product) => product.status === 'archived').length
		};
	}

	function filterAndSortProducts(
		list: Product[],
		query: string,
		statusFilter: 'all' | ProductStatus,
		sort: 'updated-desc' | 'name-asc' | 'price-asc' | 'price-desc' | 'status'
	): Product[] {
		const needle = query.trim().toLowerCase();
		const filtered = list.filter((product) => {
			const status = product.status ?? 'active';
			if (statusFilter !== 'all' && status !== statusFilter) return false;
			if (!needle) return true;
			return (
				product.name.toLowerCase().includes(needle) ||
				product.slug.toLowerCase().includes(needle) ||
				status.includes(needle)
			);
		});
		const statusRank: Record<string, number> = { active: 0, draft: 1, archived: 2 };
		return [...filtered].sort((a, b) => {
			if (sort === 'name-asc') return a.name.localeCompare(b.name);
			if (sort === 'price-asc') {
				return (a.salePriceCents ?? a.priceCents) - (b.salePriceCents ?? b.priceCents);
			}
			if (sort === 'price-desc') {
				return (b.salePriceCents ?? b.priceCents) - (a.salePriceCents ?? a.priceCents);
			}
			if (sort === 'status') {
				const diff =
					(statusRank[a.status ?? 'active'] ?? 0) - (statusRank[b.status ?? 'active'] ?? 0);
				if (diff !== 0) return diff;
				return a.name.localeCompare(b.name);
			}
			return (
				Date.parse(b.updatedAt ?? b.createdAt ?? '') -
					Date.parse(a.updatedAt ?? a.createdAt ?? '') || a.name.localeCompare(b.name)
			);
		});
	}

	function productToPayload(
		product: Product,
		overrides: Partial<Omit<import('$lib/admin/api').ProductPayload, 'slug'>> = {}
	) {
		return {
			name: product.name,
			priceCents: product.priceCents,
			salePriceCents: product.salePriceCents,
			lead: product.lead,
			details: product.details,
			story: product.story,
			variants: product.variants.map((variant) => ({
				id: variant.id,
				label: variant.label,
				stock: variant.stock
			})),
			status: product.status ?? 'active',
			...overrides
		};
	}

	async function updateProductInline(
		product: Product,
		overrides: Partial<Omit<import('$lib/admin/api').ProductPayload, 'slug'>>,
		message?: string
	) {
		if (inlineBusy) return;
		inlineBusy = true;
		productsError = '';
		saveMessage = '';
		try {
			const updated = await adminUpdateProduct(product.slug, productToPayload(product, overrides));
			products = products.map((entry) => (entry.slug === updated.slug ? updated : entry));
			saveMessage = message ?? `Saved ${updated.name}.`;
		} catch (err) {
			handleAdminError(err, (value) => (productsError = value));
			await loadProducts();
		} finally {
			inlineBusy = false;
		}
	}

	async function onInlinePrice(
		product: Product,
		field: 'price' | 'sale',
		raw: string,
		input: HTMLInputElement
	) {
		const cents = raw.trim() === '' ? null : Math.round(Number(raw) * 100);
		if (field === 'price' && (cents === null || !Number.isFinite(cents) || cents < 0)) {
			productsError = 'Enter a valid price.';
			input.value = priceToInput(product.priceCents);
			return;
		}
		if (field === 'sale' && cents !== null && (!Number.isFinite(cents) || cents < 0)) {
			productsError = 'Enter a valid sale price, or leave it empty.';
			input.value = product.salePriceCents !== null ? priceToInput(product.salePriceCents) : '';
			return;
		}
		const priceCents = field === 'price' ? (cents as number) : product.priceCents;
		const salePriceCents = field === 'sale' ? cents : product.salePriceCents;
		if (salePriceCents !== null && salePriceCents >= priceCents) {
			productsError = 'Sale price must be lower than the original price.';
			input.value =
				field === 'price'
					? priceToInput(product.priceCents)
					: product.salePriceCents !== null
						? priceToInput(product.salePriceCents)
						: '';
			return;
		}
		if (field === 'price' && priceCents === product.priceCents) return;
		if (field === 'sale' && salePriceCents === product.salePriceCents) return;
		await updateProductInline(product, { priceCents, salePriceCents });
	}

	async function onInlineStatus(product: Product, status: ProductStatus) {
		if ((product.status ?? 'active') === status) return;
		await updateProductInline(product, { status }, `Status updated to ${status}.`);
	}

	function startInlineStock(product: Product) {
		inlineStockSlug = product.slug;
		inlineStockRows = product.variants.map((variant) => ({
			id: variant.id,
			label: variant.label,
			stock: String(variant.stock)
		}));
	}

	function cancelInlineStock() {
		inlineStockSlug = '';
		inlineStockRows = [];
	}

	async function saveInlineStock(product: Product) {
		const variants: { id?: string; label: string; stock: number }[] = [];
		for (const row of inlineStockRows) {
			const stock = Number(row.stock);
			if (!Number.isInteger(stock) || stock < 0) {
				productsError = `Enter a whole-number stock for "${row.label}".`;
				return;
			}
			variants.push({ id: row.id, label: row.label, stock });
		}
		await updateProductInline(product, { variants });
		cancelInlineStock();
	}

	function productStockTotal(product: Product): number {
		return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
	}

	function productConversion(product: Product): string {
		const stats = productStats[product.slug];
		if (!stats || !stats.views) return '—';
		return `${((stats.orders / stats.views) * 100).toFixed(1)}%`;
	}

	function stripeStatusLabel(product: Product): string {
		const status =
			product.stripeSyncStatus ?? (product.status === 'active' ? 'dynamic' : 'inactive');
		if (status === 'dynamic') return 'Dynamic checkout';
		if (status === 'not_configured') return 'Stripe unconfigured';
		return 'Not live';
	}

	function toggleProductSelected(slug: string) {
		selectedProductSlugs = selectedProductSlugs.includes(slug)
			? selectedProductSlugs.filter((entry) => entry !== slug)
			: [...selectedProductSlugs, slug];
	}

	function toggleSelectPage() {
		if (allPageSelected) {
			const pageSlugs = new Set(pagedProducts.map((product) => product.slug));
			selectedProductSlugs = selectedProductSlugs.filter((slug) => !pageSlugs.has(slug));
		} else {
			selectedProductSlugs = Array.from(
				new Set([...selectedProductSlugs, ...pagedProducts.map((product) => product.slug)])
			);
		}
	}

	async function bulkUpdateStatus(status: ProductStatus) {
		if (bulkBusy || selectedProductSlugs.length === 0) return;
		bulkBusy = true;
		productsError = '';
		saveMessage = '';
		let updatedCount = 0;
		try {
			for (const slug of selectedProductSlugs) {
				const product = products.find((entry) => entry.slug === slug);
				if (!product) continue;
				const updated = await adminUpdateProduct(slug, productToPayload(product, { status }));
				products = products.map((entry) => (entry.slug === updated.slug ? updated : entry));
				updatedCount++;
			}
			selectedProductSlugs = [];
			saveMessage = `${updatedCount} product${updatedCount === 1 ? '' : 's'} set to ${status}.`;
		} catch (err) {
			handleAdminError(err, (value) => (productsError = value));
			await loadProducts();
		} finally {
			bulkBusy = false;
		}
	}

	async function duplicateProduct(product: Product) {
		productsError = '';
		saveMessage = '';
		try {
			const copy = await adminDuplicateProduct(product.slug);
			products = [...products, copy];
			saveMessage = `Duplicated as ${copy.slug} (draft).`;
		} catch (err) {
			handleAdminError(err, (value) => (productsError = value));
		}
	}

	async function bulkDuplicateSelected() {
		if (bulkBusy || selectedProductSlugs.length === 0) return;
		bulkBusy = true;
		productsError = '';
		saveMessage = '';
		try {
			const copies: Product[] = [];
			for (const slug of selectedProductSlugs) {
				copies.push(await adminDuplicateProduct(slug));
			}
			products = [...products, ...copies];
			selectedProductSlugs = [];
			saveMessage = `Duplicated ${copies.length} product${copies.length === 1 ? '' : 's'} as draft.`;
		} catch (err) {
			handleAdminError(err, (value) => (productsError = value));
			await loadProducts();
		} finally {
			bulkBusy = false;
		}
	}

	function readSeenOrderIds(): string[] | null {
		try {
			const raw = localStorage.getItem(SEEN_ORDERS_KEY);
			if (raw === null) return null;
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed)
				? parsed.filter((id): id is string => typeof id === 'string')
				: null;
		} catch {
			return null;
		}
	}

	function writeSeenOrderIds(ids: string[]) {
		try {
			localStorage.setItem(SEEN_ORDERS_KEY, JSON.stringify(ids.slice(-1000)));
		} catch {
			// ignore storage errors
		}
	}

	function markOrdersSeen() {
		const seen = new Set(readSeenOrderIds() ?? []);
		for (const order of orders) seen.add(order.id);
		writeSeenOrderIds([...seen]);
		unseenOrders = [];
	}

	function syncUnseenOrders(nextOrders: Order[]) {
		const stored = readSeenOrderIds();
		if (stored === null) {
			// First visit: remember existing orders without flagging them as new.
			writeSeenOrderIds(nextOrders.map((order) => order.id));
			unseenOrders = [];
			return;
		}
		if (tab === 'orders') {
			const seen = new Set(stored);
			for (const order of nextOrders) seen.add(order.id);
			writeSeenOrderIds([...seen]);
			unseenOrders = [];
			return;
		}
		const seen = new Set(stored);
		unseenOrders = nextOrders.filter((order) => !seen.has(order.id)).map((order) => order.id);
	}

	function selectTab(nextTab: 'overview' | 'products' | 'orders' | 'charts') {
		tab = nextTab;
		if (nextTab === 'orders') {
			markOrdersSeen();
			void loadOrders({ silent: true });
		}
		if (nextTab === 'charts') {
			void loadChartRecords();
		}
	}

	async function loadChartRecords() {
		chartsLoading = true;
		chartsError = '';
		try {
			chartRecords = await adminListChartRecords();
		} catch (err) {
			if (err instanceof AdminApiError && err.status === 401) {
				goto('/admin', { replaceState: true });
				return;
			}
			chartsError = errorMessage(err);
		} finally {
			chartsLoading = false;
		}
	}

	async function loadOrders(options: { silent?: boolean } = {}) {
		if (!options.silent) {
			ordersLoading = true;
			ordersError = '';
		}
		try {
			const nextOrders = await adminListOrders();
			orders = nextOrders;
			syncUnseenOrders(nextOrders);
			void loadOrdersSummary();
		} catch (err) {
			if (err instanceof AdminApiError && err.status === 401) {
				goto('/admin', { replaceState: true });
				return;
			}
			if (!options.silent) ordersError = errorMessage(err);
		} finally {
			if (!options.silent) ordersLoading = false;
		}
	}

	function orderDateBounds(): { from?: string; to?: string } {
		const fromBounds = orderDateFrom ? localDayBounds(orderDateFrom) : null;
		const toBounds = orderDateTo ? localDayBounds(orderDateTo) : null;
		return {
			...(fromBounds ? { from: fromBounds.from } : {}),
			...(toBounds ? { to: toBounds.to } : {})
		};
	}

	async function loadOrdersSummary() {
		try {
			ordersSummary = await fetchSummary({
				...orderDateBounds(),
				excludeBots: true
			});
		} catch {
			ordersSummary = null;
		}
	}

	function filterOrdersByDate(list: Order[], fromDate: string, toDate: string): Order[] {
		const fromBounds = fromDate ? localDayBounds(fromDate) : null;
		const toBounds = toDate ? localDayBounds(toDate) : null;
		const fromMs = fromBounds ? Date.parse(fromBounds.from) : null;
		const toMs = toBounds ? Date.parse(toBounds.to) : null;
		return list.filter((order) => {
			const ts = Date.parse(order.createdAt);
			if (Number.isNaN(ts)) return true;
			if (fromMs !== null && ts < fromMs) return false;
			if (toMs !== null && ts >= toMs) return false;
			return true;
		});
	}

	function computeOrderKpis(list: Order[]) {
		const valid = list.filter((order) => order.status === 'paid' || order.status === 'fulfilled');
		const revenueCents = valid.reduce((total, order) => total + order.totalCents, 0);
		const refunded = list.filter((order) => order.status === 'refunded');
		const refundedCents = refunded.reduce((total, order) => total + order.totalCents, 0);
		return {
			orders: valid.length,
			revenueCents,
			aovCents: valid.length ? Math.round(revenueCents / valid.length) : 0,
			refunds: refunded.length,
			refundedCents,
			paid: list.filter((order) => order.status === 'paid').length,
			fulfilled: list.filter((order) => order.status === 'fulfilled').length
		};
	}

	function filterAndSortOrders(
		list: Order[],
		query: string,
		statusFilter: string,
		sort: 'date-desc' | 'date-asc' | 'total-desc' | 'total-asc'
	): Order[] {
		const needle = query.trim().toLowerCase();
		const filtered = list.filter((order) => {
			if (statusFilter !== 'all' && order.status !== statusFilter) return false;
			if (!needle) return true;
			return (
				order.orderNumber.toLowerCase().includes(needle) ||
				order.id.toLowerCase().includes(needle) ||
				order.customer.name.toLowerCase().includes(needle) ||
				order.customer.email.toLowerCase().includes(needle)
			);
		});
		return [...filtered].sort((a, b) => {
			if (sort === 'date-asc') return Date.parse(a.createdAt) - Date.parse(b.createdAt);
			if (sort === 'total-desc') return b.totalCents - a.totalCents;
			if (sort === 'total-asc') return a.totalCents - b.totalCents;
			return Date.parse(b.createdAt) - Date.parse(a.createdAt);
		});
	}

	function openOrder(order: Order) {
		selectedOrderId = order.id;
		orderTrackingNumber = order.trackingNumber ?? '';
		orderActionError = '';
	}

	function closeOrderDrawer() {
		selectedOrderId = null;
		orderActionError = '';
	}

	async function fulfillSelectedOrder() {
		if (!selectedOrder || orderFulfilling) return;
		orderFulfilling = true;
		orderActionError = '';
		try {
			const updated = await adminFulfillOrder(selectedOrder.id, orderTrackingNumber.trim());
			orders = orders.map((order) => (order.id === updated.id ? updated : order));
			orderTrackingNumber = updated.trackingNumber ?? '';
			saveMessage = `Order ${updated.orderNumber} marked ${updated.status}.`;
		} catch (err) {
			handleAdminError(err, (message) => (orderActionError = message));
		} finally {
			orderFulfilling = false;
		}
	}

	function orderStripeUrl(order: Order): string | null {
		if (order.stripePaymentIntentId) {
			return `https://dashboard.stripe.com/payments/${encodeURIComponent(order.stripePaymentIntentId)}`;
		}
		if (order.stripeSessionId) {
			return `https://dashboard.stripe.com/checkout/sessions/${encodeURIComponent(order.stripeSessionId)}`;
		}
		return null;
	}

	function exportOrdersCsv() {
		const columns = [
			'order_number',
			'created_at',
			'status',
			'customer_name',
			'email',
			'phone',
			'address_line1',
			'address_line2',
			'city',
			'region',
			'postal_code',
			'country',
			'items',
			'subtotal_cents',
			'shipping_cents',
			'total_cents',
			'tracking_number',
			'stripe_session_id',
			'stripe_payment_intent_id',
			'notes'
		];
		const lines = [columns.join(',')];
		for (const order of filteredOrders) {
			const items = order.items
				.map(
					(item) =>
						`${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} x${item.quantity}`
				)
				.join('; ');
			lines.push(
				[
					order.orderNumber,
					order.createdAt,
					order.status,
					order.customer.name,
					order.customer.email,
					order.customer.phone,
					order.customer.addressLine1,
					order.customer.addressLine2,
					order.customer.city,
					order.customer.region,
					order.customer.postalCode,
					order.customer.country,
					items,
					order.subtotalCents,
					order.shippingCents,
					order.totalCents,
					order.trackingNumber ?? '',
					order.stripeSessionId ?? '',
					order.stripePaymentIntentId ?? '',
					order.notes
				]
					.map(csvEscape)
					.join(',')
			);
		}
		const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `nous-orders-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
	}

	function onOrderDateChange() {
		orderPage = 0;
		void loadOrdersSummary();
	}

	function slugify(value: string): string {
		return value
			.toLowerCase()
			.normalize('NFKD')
			.replace(/[̀-ͯ]/g, '')
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 80);
	}

	function priceToInput(cents: number): string {
		return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
	}

	function variantsToForm(variants: Product['variants']) {
		return variants.map((variant) => ({
			id: variant.id,
			label: variant.label,
			stock: String(variant.stock)
		}));
	}

	function addVariant() {
		fVariants = [...fVariants, { label: '', stock: '' }];
	}

	function removeVariant(index: number) {
		fVariants = fVariants.filter((_, i) => i !== index);
	}

	function priceLabel(product: { priceCents: number; salePriceCents: number | null }): string {
		return product.salePriceCents !== null
			? `${formatPrice(product.salePriceCents)} (was ${formatPrice(product.priceCents)})`
			: formatPrice(product.priceCents);
	}

	function storyToText(story: StorySection[]): string {
		return story
			.map((section) => `## ${section.heading}\n${section.paragraphs.join('\n\n')}`)
			.join('\n\n');
	}

	function parseDetails(text: string): { label: string; value: string }[] {
		const out: { label: string; value: string }[] = [];
		for (const rawLine of text.split('\n')) {
			const line = rawLine.trim();
			if (!line) continue;
			const index = line.indexOf(':');
			if (index <= 0 || index === line.length - 1) {
				throw new Error('Each details line must be "Label: Value".');
			}
			out.push({ label: line.slice(0, index).trim(), value: line.slice(index + 1).trim() });
		}
		return out;
	}

	function parseStory(text: string): StorySection[] {
		const sections: StorySection[] = [];
		let current: StorySection | null = null;
		let buffer: string[] = [];

		const flush = () => {
			const paragraph = buffer.join('\n').trim();
			if (paragraph) {
				if (!current) {
					current = { heading: 'About', paragraphs: [] };
					sections.push(current);
				}
				current.paragraphs.push(paragraph);
			}
			buffer = [];
		};

		for (const rawLine of text.split('\n')) {
			const line = rawLine.trimEnd();
			if (line.trim().startsWith('## ')) {
				flush();
				const heading = line.trim().slice(3).trim();
				if (!heading) throw new Error('Story headings cannot be empty.');
				current = { heading, paragraphs: [] };
				sections.push(current);
			} else if (line.trim() === '') {
				flush();
			} else {
				buffer.push(line);
			}
		}
		flush();

		if (sections.some((section) => section.paragraphs.length === 0)) {
			throw new Error('Each story section needs at least one paragraph.');
		}
		return sections;
	}

	function resetMessages() {
		formError = '';
		saveMessage = '';
	}

	function startNew() {
		editorOpen = true;
		isNewProduct = true;
		editingSlug = '';
		fName = '';
		fSlug = '';
		fPrice = '';
		fSalePrice = '';
		fLead = '';
		fDetails = '';
		fStory = '';
		fSlugEdited = false;
		fImages = [];
		fVariants = [];
		fStatus = 'active';
		resetMessages();
	}

	function startEdit(product: Product) {
		editorOpen = true;
		isNewProduct = false;
		editingSlug = product.slug;
		fName = product.name;
		fSlug = product.slug;
		fPrice = priceToInput(product.priceCents);
		fSalePrice = product.salePriceCents !== null ? priceToInput(product.salePriceCents) : '';
		fLead = product.lead;
		fDetails = product.details.map((detail) => `${detail.label}: ${detail.value}`).join('\n');
		fStory = storyToText(product.story);
		fSlugEdited = true;
		fImages = product.images;
		fVariants = variantsToForm(product.variants);
		fStatus = product.status ?? 'active';
		resetMessages();
	}

	function closeEditor() {
		editorOpen = false;
		formError = '';
	}

	function onNameInput() {
		if (isNewProduct && !fSlugEdited) fSlug = slugify(fName);
	}

	async function onSave(event: SubmitEvent) {
		event.preventDefault();
		formError = '';
		saveMessage = '';
		const priceStr = String(fPrice ?? '').trim();
		const priceNum = priceStr === '' ? NaN : Number(priceStr);
		if (!Number.isFinite(priceNum) || priceNum < 0) {
			formError = 'Enter a valid price.';
			return;
		}
		const priceCents = Math.round(priceNum * 100);
		let salePriceCents: number | null = null;
		const saleStr = String(fSalePrice ?? '').trim();
		if (saleStr !== '') {
			const saleNum = Number(saleStr);
			if (!Number.isFinite(saleNum) || saleNum < 0) {
				formError = 'Enter a valid sale price, or leave it empty.';
				return;
			}
			salePriceCents = Math.round(saleNum * 100);
			if (salePriceCents >= priceCents) {
				formError = 'Sale price must be lower than the original price.';
				return;
			}
		}
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fSlug)) {
			formError = 'Slug must use lowercase letters, numbers and hyphens.';
			return;
		}
		const variants: { id?: string; label: string; stock: number }[] = [];
		const seenLabels = new Set<string>();
		for (let i = 0; i < fVariants.length; i++) {
			const variant = fVariants[i];
			const label = variant.label.trim();
			const stockStr = String(variant.stock ?? '').trim();
			// An untouched "Add size" row (no label and no stock) is ignored.
			if (!label && stockStr === '') continue;
			if (!label) {
				formError = `Size row ${i + 1} needs a label.`;
				return;
			}
			if (seenLabels.has(label.toLowerCase())) {
				formError = `Size labels must be unique ("${label}" is repeated).`;
				return;
			}
			seenLabels.add(label.toLowerCase());
			const stock = Number(stockStr);
			if (stockStr === '' || !Number.isInteger(stock) || stock < 0) {
				formError = `Enter a whole-number stock for "${label}".`;
				return;
			}
			variants.push(variant.id ? { id: variant.id, label, stock } : { label, stock });
		}
		try {
			const details = parseDetails(fDetails);
			const story = parseStory(fStory);
			const payload = {
				name: fName.trim(),
				priceCents,
				salePriceCents,
				lead: fLead.trim(),
				details,
				story,
				variants,
				status: fStatus
			};
			saving = true;
			if (isNewProduct) {
				const created = await adminCreateProduct({ slug: fSlug, ...payload });
				products = [...products, created];
				isNewProduct = false;
				editingSlug = created.slug;
				fImages = created.images;
				fVariants = variantsToForm(created.variants);
				fPrice = priceToInput(created.priceCents);
				fSalePrice = created.salePriceCents !== null ? priceToInput(created.salePriceCents) : '';
				fSlugEdited = true;
				fStatus = created.status ?? 'active';
				saveMessage = 'Product created. You can now upload images.';
			} else {
				const updated = await adminUpdateProduct(editingSlug, payload);
				products = products.map((product) => (product.slug === updated.slug ? updated : product));
				fImages = updated.images;
				fVariants = variantsToForm(updated.variants);
				fPrice = priceToInput(updated.priceCents);
				fSalePrice = updated.salePriceCents !== null ? priceToInput(updated.salePriceCents) : '';
				fStatus = updated.status ?? 'active';
				saveMessage = 'Changes saved.';
			}
		} catch (err) {
			handleAdminError(err, (message) => (formError = message));
		} finally {
			saving = false;
		}
	}

	async function deleteProduct() {
		if (!editingSlug) return;
		if (!window.confirm(`Delete "${fName || editingSlug}"? This cannot be undone.`)) return;
		formError = '';
		try {
			await adminDeleteProduct(editingSlug);
			products = products.filter((product) => product.slug !== editingSlug);
			editorOpen = false;
			saveMessage = 'Product deleted.';
		} catch (err) {
			handleAdminError(err, (message) => (formError = message));
		}
	}

	function base64ByteLength(b64: string): number {
		const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
		return Math.floor((b64.length * 3) / 4) - padding;
	}

	async function compressImage(file: File): Promise<{ dataBase64: string; contentType: string }> {
		const bitmap = await createImageBitmap(file);
		const maxDim = 1200;
		const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
		const width = Math.max(1, Math.round(bitmap.width * scale));
		const height = Math.max(1, Math.round(bitmap.height * scale));
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Could not process the image.');
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, width, height);
		ctx.drawImage(bitmap, 0, 0, width, height);
		const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
		return { dataBase64: dataUrl.split(',')[1] ?? '', contentType: 'image/jpeg' };
	}

	async function onFileChange(event: Event) {
		const input = event.target as HTMLInputElement;
		const files = Array.from(input.files ?? []);
		input.value = '';
		if (!files.length || !editingSlug || isNewProduct) return;
		formError = '';
		saveMessage = '';
		uploading = true;
		try {
			for (const file of files) {
				const image = await compressImage(file);
				if (base64ByteLength(image.dataBase64) > MAX_IMAGE_BYTES) {
					throw new Error(`"${file.name}" is too large after compression.`);
				}
				const uploaded = await adminUploadImage(editingSlug, {
					...image,
					alt: `${fName || editingSlug} image`
				});
				fImages = [...fImages, uploaded];
				products = products.map((product) =>
					product.slug === editingSlug
						? { ...product, images: [...product.images, uploaded] }
						: product
				);
			}
			saveMessage = files.length === 1 ? 'Image uploaded.' : 'Images uploaded.';
		} catch (err) {
			handleAdminError(err, (message) => (formError = message));
		} finally {
			uploading = false;
		}
	}

	async function makeDefaultImage(id: string) {
		if (!editingSlug) return;
		formError = '';
		saveMessage = '';
		try {
			const updated = await adminSetDefaultImage(editingSlug, id);
			fImages = updated.images;
			products = products.map((product) => (product.slug === updated.slug ? updated : product));
			saveMessage = 'Default image updated.';
		} catch (err) {
			handleAdminError(err, (message) => (formError = message));
		}
	}

	async function removeImage(id: string) {
		if (!editingSlug) return;
		formError = '';
		try {
			await adminDeleteImage(id);
			fImages = fImages.filter((image) => image.id !== id);
			products = products.map((product) =>
				product.slug === editingSlug
					? { ...product, images: product.images.filter((image) => image.id !== id) }
					: product
			);
		} catch (err) {
			handleAdminError(err, (message) => (formError = message));
		}
	}

	function eventDetail(event: AnalyticsEventRow): string {
		const parts: string[] = [];
		if (event.square_size !== null) parts.push(`square ${event.square_size}×${event.square_size}`);
		if (event.cube_order !== null) {
			parts.push(`cube ${event.cube_order}×${event.cube_order}×${event.cube_order}`);
		}
		if (event.scroll_depth !== null) parts.push(`scroll ${event.scroll_depth}%`);
		if (event.open_ms !== null && event.open_ms !== undefined) {
			parts.push(
				`open ${formatDuration(event.open_ms)} · visible ${formatDuration(event.visible_ms ?? 0)} · active ${formatDuration(event.active_ms ?? 0)}`
			);
		}
		if (event.utm_source || event.utm_medium || event.utm_campaign) {
			parts.push(
				[event.utm_source ?? '—', event.utm_medium ?? '—', event.utm_campaign ?? '—'].join(' / ')
			);
		}
		if (event.landing_page) parts.push(`landing ${event.landing_page}`);
		return parts.join(' · ') || '—';
	}

	function formatTs(ts: string, zone: 'local' | 'utc' = eventsZone): string {
		const date = new Date(ts);
		if (Number.isNaN(date.getTime())) return ts;
		return zone === 'utc' ? date.toLocaleString([], { timeZone: 'UTC' }) : date.toLocaleString();
	}

	function formatClock(ts: string, zone: 'local' | 'utc' = eventsZone): string {
		const date = new Date(ts);
		if (Number.isNaN(date.getTime())) return ts;
		const options: Intl.DateTimeFormatOptions = {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			...(zone === 'utc' ? { timeZone: 'UTC' } : {})
		};
		return date.toLocaleTimeString([], options);
	}

	function formatDuration(ms: number): string {
		if (ms < 1000) return `${Math.max(0, Math.round(ms))} ms`;
		const totalSeconds = Math.round(ms / 1000);
		if (totalSeconds < 60) return `${totalSeconds}s`;
		const minutes = Math.floor(totalSeconds / 60);
		const seconds = totalSeconds % 60;
		if (minutes < 60) return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
		const hours = Math.floor(minutes / 60);
		const remainingMinutes = minutes % 60;
		return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
	}

	function engagementCompletion(activeMs: number, readMinutes: number | null): string {
		if (!readMinutes || readMinutes <= 0) return '—';
		const ratio = (activeMs / (readMinutes * 60_000)) * 100;
		return `${Math.min(100, Math.max(0, Math.round(ratio)))}%`;
	}
</script>

<svelte:head>
	<title>Dashboard · Nous Academy Admin</title>
	<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
	<meta name="googlebot" content="noindex, nofollow" />
</svelte:head>

<section class="admin">
	<header class="admin-head">
		<div>
			<p class="eyebrow">Admin</p>
			<h1>Dashboard</h1>
			<p class="browser-analytics-status" role="status">
				Analytics in this browser:
				<strong class:is-off={analyticsOptedOut}>{analyticsOptedOut ? 'OFF' : 'ON'}</strong>
				<span class="browser-analytics-actions">
					<a
						href="?analytics=on"
						on:click|preventDefault={() => updateBrowserAnalytics(true)}
						class:is-current={!analyticsOptedOut}>Turn on (?analytics=on)</a
					>
					<a
						href="?analytics=off"
						on:click|preventDefault={() => updateBrowserAnalytics(false)}
						class:is-current={analyticsOptedOut}>Turn off (?analytics=off)</a
					>
				</span>
			</p>
		</div>
		<button class="button button--ghost" type="button" on:click={logout}>Sign out</button>
	</header>

	{#if !authed}
		<p class="muted">Checking session…</p>
	{:else}
		<div class="tabs" role="tablist" aria-label="Dashboard sections">
			<button
				type="button"
				role="tab"
				aria-selected={tab === 'overview'}
				class="tab"
				class:is-active={tab === 'overview'}
				on:click={() => selectTab('overview')}
			>
				Overview
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={tab === 'products'}
				class="tab"
				class:is-active={tab === 'products'}
				on:click={() => selectTab('products')}
			>
				Products
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={tab === 'orders'}
				class="tab"
				class:is-active={tab === 'orders'}
				title={unseenOrders.length
					? `${unseenOrders.length} new order${unseenOrders.length === 1 ? '' : 's'}`
					: undefined}
				on:click={() => selectTab('orders')}
			>
				Orders
				{#if unseenOrders.length > 0}
					<span class="tab-badge" aria-hidden="true">
						{unseenOrders.length > 9 ? '9+' : unseenOrders.length}
					</span>
					<span class="sr-only">
						{unseenOrders.length} new order{unseenOrders.length === 1 ? '' : 's'}
					</span>
				{/if}
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={tab === 'charts'}
				class="tab"
				class:is-active={tab === 'charts'}
				on:click={() => selectTab('charts')}
			>
				Charts
			</button>
		</div>

		{#if tab === 'overview'}
			<div class="panel analytics-panel">
				<div class="analytics-filter-bar">
					<div class="filter-row">
						<div class="preset-group" role="group" aria-label="Date range">
							<button
								type="button"
								class:is-active={datePreset === 'today'}
								on:click={() => setPreset('today')}>Today</button
							>
							<button
								type="button"
								class:is-active={datePreset === 'yesterday'}
								on:click={() => setPreset('yesterday')}>Yesterday</button
							>
							<button
								type="button"
								class:is-active={datePreset === '7'}
								on:click={() => setPreset('7')}>7d</button
							>
							<button
								type="button"
								class:is-active={datePreset === '30'}
								on:click={() => setPreset('30')}>30d</button
							>
							<button
								type="button"
								class:is-active={datePreset === '90'}
								on:click={() => setPreset('90')}>90d</button
							>
							<button
								type="button"
								class:is-active={datePreset === 'all'}
								on:click={() => setPreset('all')}>All</button
							>
						</div>
						<div class="filter-custom">
							<label class="field field--inline">
								<span>From</span>
								<input type="date" bind:value={customFrom} on:change={onCustomDateChange} />
							</label>
							<label class="field field--inline">
								<span>To</span>
								<input type="date" bind:value={customTo} on:change={onCustomDateChange} />
							</label>
							{#if datePreset === 'custom'}<span class="filter-chip">Custom</span>{/if}
						</div>
						<label class="check">
							<input type="checkbox" checked={compareEnabled} on:change={toggleCompare} />
							Compare prior
						</label>
						<label class="check">
							<input type="checkbox" checked={excludeBots} on:change={toggleExcludeBots} />
							Exclude bots
						</label>
						{#if analyticsLoading}
							<span class="loading-status" role="status" aria-live="polite">
								<span class="spinner" aria-hidden="true"></span>
								Updating analytics…
							</span>
						{/if}
					</div>
					<div class="filter-row filter-row--segments">
						<label class="field field--inline">
							<span>Page</span>
							<select
								value={segmentPath}
								on:change={(e) => setSegment('path', e.currentTarget.value)}
							>
								<option value="">All pages</option>
								{#each Array.from(new Set( [...(segmentPath ? [segmentPath] : []), ...filterPaths] )) as path (path)}
									<option value={path}>{path}</option>
								{/each}
							</select>
						</label>
						<label class="field field--inline">
							<span>Referrer</span>
							<select
								value={segmentReferrer}
								on:change={(e) => setSegment('referrer', e.currentTarget.value)}
							>
								<option value="">All referrers</option>
								<option value="direct">Direct / unknown</option>
								{#each Array.from(new Set( [...(segmentReferrer && segmentReferrer !== 'direct' ? [segmentReferrer] : []), ...filterReferrers.filter((host): host is string => !!host)] )) as host (host)}
									<option value={host}>{host}</option>
								{/each}
							</select>
						</label>
						<label class="field field--inline">
							<span>Device</span>
							<select
								value={segmentDevice}
								on:change={(e) => setSegment('device', e.currentTarget.value)}
							>
								<option value="">All devices</option>
								<option value="mobile">Mobile (&lt;768px)</option>
								<option value="desktop">Desktop (≥768px)</option>
								<option value="unknown">Unknown</option>
							</select>
						</label>
						{#if activeSegmentCount > 0}
							<button
								class="button button--ghost button--small"
								type="button"
								on:click={clearSegments}
							>
								Clear segments ({activeSegmentCount})
							</button>
						{/if}
						<span class="muted small filter-range">
							{#if filterFrom && filterTo}
								{localDateKeyFromIso(filterFrom)} → {localDateKeyFromIso(filterTo, true)}
							{:else if filterFrom}
								Since {localDateKeyFromIso(filterFrom)}
							{:else}
								All time
							{/if}
						</span>
					</div>
				</div>

				{#if analyticsError}
					<p class="error" role="alert">{analyticsError}</p>
				{/if}

				{#if summary}
					<div
						class="analytics-results"
						class:is-loading={analyticsLoading}
						aria-busy={analyticsLoading}
					>
						<div class="metrics metrics--kpi">
							<div class="metric">
								<span class="metric-label">Pageviews</span>
								<span class="metric-value">{summary.pageviews}</span>
								{#if compareEnabled && previousSummary}
									<span
										class="metric-delta"
										class:is-down={deltaIsDown(summary.pageviews, previousSummary.pageviews)}
									>
										{metricDelta(summary.pageviews, previousSummary.pageviews)} vs prior
									</span>
								{/if}
							</div>
							<div class="metric">
								<span class="metric-label">Unique visitors</span>
								<span class="metric-value">{summary.uniqueVisitors}</span>
								{#if compareEnabled && previousSummary}
									<span
										class="metric-delta"
										class:is-down={deltaIsDown(
											summary.uniqueVisitors,
											previousSummary.uniqueVisitors
										)}
									>
										{metricDelta(summary.uniqueVisitors, previousSummary.uniqueVisitors)} vs prior
									</span>
								{/if}
							</div>
							<div class="metric">
								<span class="metric-label">Orders</span>
								<span class="metric-value">{summary.orders}</span>
								{#if compareEnabled && previousSummary}
									<span
										class="metric-delta"
										class:is-down={deltaIsDown(summary.orders, previousSummary.orders)}
									>
										{metricDelta(summary.orders, previousSummary.orders)} vs prior
									</span>
								{/if}
							</div>
							<div class="metric">
								<span class="metric-label">Revenue</span>
								<span class="metric-value">{formatPrice(Math.round(summary.revenue * 100))}</span>
								{#if compareEnabled && previousSummary}
									<span
										class="metric-delta"
										class:is-down={deltaIsDown(summary.revenue, previousSummary.revenue)}
									>
										{metricDelta(summary.revenue, previousSummary.revenue)} vs prior
									</span>
								{/if}
							</div>
							<div class="metric">
								<span class="metric-label">Conversion (orders / sessions)</span>
								<span class="metric-value">{conversionRate.toFixed(1)}%</span>
								{#if compareEnabled && previousSummary}
									{@const prevConv = conversionRateFor(previousSummary)}
									<span class="metric-delta" class:is-down={deltaIsDown(conversionRate, prevConv)}>
										{metricDelta(conversionRate, prevConv)} vs prior
									</span>
								{/if}
							</div>
							<div class="metric">
								<span class="metric-label">Returning visitors</span>
								<span class="metric-value">{returningRate.toFixed(1)}%</span>
								{#if compareEnabled && previousSummary}
									{@const prevReturn = returningRateFor(previousSummary)}
									<span class="metric-delta" class:is-down={deltaIsDown(returningRate, prevReturn)}>
										{metricDelta(returningRate, prevReturn)} vs prior
									</span>
								{/if}
							</div>
						</div>

						<details class="dash-section" open>
							<summary>
								<h3>Acquisition</h3>
								<span class="muted small"
									>Traffic, campaigns, referrers, landing pages, countries, devices</span
								>
							</summary>
							<div class="dash-section-body">
								<div class="card chart-card">
									<div class="chart-head">
										<div>
											<h3>Daily trend</h3>
											<p class="muted small">
												Zero-filled days · {chartSeries.length} day{chartSeries.length === 1
													? ''
													: 's'}
											</p>
										</div>
										<div class="metric-toggle" role="group" aria-label="Chart metric">
											<button
												type="button"
												class:is-active={chartMetric === 'pageviews'}
												on:click={() => (chartMetric = 'pageviews')}>Pageviews</button
											>
											<button
												type="button"
												class:is-active={chartMetric === 'visitors'}
												on:click={() => (chartMetric = 'visitors')}>Visitors</button
											>
											<button
												type="button"
												class:is-active={chartMetric === 'sessions'}
												on:click={() => (chartMetric = 'sessions')}>Sessions</button
											>
										</div>
									</div>
									{#if chartSeries.length}
										<div class="chart-shell">
											<div class="chart-y" aria-hidden="true">
												{#each chartTicks as tick}<span>{tick}</span>{/each}
											</div>
											<div class="chart-scroll">
												<div
													class="chart"
													class:chart--dense={chartSeries.length > 45}
													style={`min-width:${Math.max(320, chartSeries.length * 16)}px`}
													role="img"
													aria-label={`Daily ${chartMetric}`}
												>
													{#each chartSeries as day (day.day)}
														{@const value = day[chartMetric]}
														<div class="bar-wrap" title={`${day.day}: ${value} ${chartMetric}`}>
															<div
																class="bar"
																style={`height:${value > 0 ? Math.max(2, Math.round((value / chartMax) * 100)) : 0}%`}
															>
																<span class="bar-value">{value || ''}</span>
															</div>
														</div>
													{/each}
												</div>
												<div class="chart-axis">
													<span>{chartSeries[0]?.day}</span>
													<span>{chartSeries[chartSeries.length - 1]?.day}</span>
												</div>
											</div>
										</div>
									{:else}
										<p class="muted">No visits in this window yet.</p>
									{/if}
								</div>

								<div class="grid-two">
									<div class="card chart-card">
										<h3>Events by type</h3>
										<p class="card-sub muted small">Share of all events in window</p>
										{#if summary.byEvent.length}
											{#each summary.byEvent as item (item.event)}
												<div
													class="row row--clickable"
													class:is-active={eventsEventFilter === item.event}
													on:click={() => toggleEventFilter(item.event)}
													role="button"
													tabindex="0"
													on:keydown={(e) => e.key === 'Enter' && toggleEventFilter(item.event)}
												>
													<span class="row-label">{item.event}</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxEvent) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.total)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No events yet.</p>
										{/if}
									</div>

									<div class="card chart-card">
										<h3>Referrers</h3>
										<p class="card-sub muted small">Share of pageviews · click a row to filter</p>
										{#if summary.byReferrer?.length}
											{#each summary.byReferrer as item (item.referrer_host ?? '__direct__')}
												{@const refKey = item.referrer_host ?? 'direct'}
												<div
													class="row row--clickable"
													class:is-active={segmentReferrer === refKey}
													on:click={() => toggleSegment('referrer', refKey)}
													role="button"
													tabindex="0"
													on:keydown={(e) => e.key === 'Enter' && toggleSegment('referrer', refKey)}
												>
													<span class="row-label">{item.referrer_host ?? 'Direct / unknown'}</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxReferrer) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.pageviews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No referrer data yet.</p>
										{/if}
									</div>
								</div>

								<div class="grid-two">
									<div class="card chart-card">
										<h3>Campaigns (UTM)</h3>
										<p class="card-sub muted small">Share of pageview events</p>
										{#if summary.byUtm?.length}
											{#each summary.byUtm as item (`${item.utm_source ?? ''}:${item.utm_medium ?? ''}:${item.utm_campaign ?? ''}`)}
												<div class="row">
													<span
														class="row-label"
														title={`${item.utm_source ?? '—'} / ${item.utm_medium ?? '—'} / ${item.utm_campaign ?? '—'}`}
													>
														{item.utm_source ?? '—'}
														<span class="muted small"
															>· {item.utm_medium ?? '—'} · {item.utm_campaign ?? '—'}</span
														>
													</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxUtm) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.pageviews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No UTM traffic yet.</p>
										{/if}
									</div>

									<div class="card chart-card">
										<h3>Landing pages</h3>
										<p class="card-sub muted small">Share of pageviews</p>
										{#if summary.byLanding?.length}
											{#each summary.byLanding as item (item.landing_page ?? '__unknown__')}
												<div class="row">
													<span class="row-label" title={item.landing_page ?? undefined}
														>{item.landing_page ?? 'Unknown'}</span
													>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxLanding) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.pageviews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No landing page data yet.</p>
										{/if}
									</div>
								</div>

								<div class="grid-two">
									<div class="card chart-card">
										<h3>Countries</h3>
										<p class="card-sub muted small">Share of all events</p>
										{#if summary.byCountry.length}
											{#each summary.byCountry as item}
												<div class="row">
													<span class="row-label">{item.country ?? 'Unknown'}</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxCountry) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.total)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No locations yet.</p>
										{/if}
									</div>

									<div class="card chart-card">
										<h3>Device &amp; viewport</h3>
										<p class="card-sub muted small">Share of pageviews · click device to filter</p>
										{#if summary.byDevice?.length}
											{#each summary.byDevice as item (item.device)}
												<div
													class="row row--clickable"
													class:is-active={segmentDevice === item.device}
													class:row--warning={item.device === 'unknown'}
													on:click={() => toggleSegment('device', item.device)}
													role="button"
													tabindex="0"
													on:keydown={(e) =>
														e.key === 'Enter' && toggleSegment('device', item.device)}
												>
													<span class="row-label">
														{#if item.device === 'unknown'}<span class="flag" aria-label="Flagged"
																>⚠</span
															>
														{/if}{formatDevice(item.device)}
													</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxDevice) * 100))}%`}
														></div>
													</div>
													<span class="row-count">
														{#if item.device === 'unknown'}
															{item.count}/{summary.pageviews} · {percentLabel(
																item.count,
																summary.pageviews
															)}
														{:else}
															{item.count} · {percentLabel(item.count, summary.pageviews)}
														{/if}
													</span>
												</div>
											{/each}
										{:else}
											<p class="muted">No device data yet.</p>
										{/if}
										<h4 class="chart-subhead chart-subhead--spaced">Top widths</h4>
										{#if summary.byViewport?.length}
											{#each summary.byViewport.slice(0, 10) as item (item.width)}
												<div class="row">
													<span class="row-label">{item.width}px</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxViewport) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.pageviews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No viewport widths yet.</p>
										{/if}
									</div>
								</div>
							</div>
						</details>

						<details class="dash-section" open>
							<summary>
								<h3>Content</h3>
								<span class="muted small">Pages, atlas nodes, article depth</span>
							</summary>
							<div class="dash-section-body">
								<div class="grid-two">
									<div class="card chart-card">
										<h3>Top pages</h3>
										<p class="card-sub muted small">Share of pageviews · click a row to filter</p>
										{#if summary.byPath.length}
											{#each summary.byPath.slice(0, 12) as item (item.path)}
												<div
													class="row row--clickable"
													class:is-active={segmentPath === item.path}
													on:click={() => toggleSegment('path', item.path)}
													role="button"
													tabindex="0"
													on:keydown={(e) => e.key === 'Enter' && toggleSegment('path', item.path)}
												>
													<span class="row-label" title={item.path}>{item.path}</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxPath) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.pageviews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No page views yet.</p>
										{/if}
									</div>

									<div class="card chart-card">
										<h3>Top nodes <span class="muted small">{nodeViews} views</span></h3>
										<p class="card-sub muted small">Share of node_view events</p>
										{#if summary.byEntity?.length}
											{#each summary.byEntity as item (`${item.source_id ?? ''}:${item.entity_id}`)}
												<div class="row">
													<span
														class="row-label"
														title={`${item.entity_title ?? item.entity_id} — ${item.entity_type ?? 'entity'} · ${item.entity_id} · ${item.source_id ?? 'unknown source'}`}
													>
														{item.entity_title ?? item.entity_id}
														<span class="muted small"
															>· {item.source_id ?? '—'} · {item.entity_id}</span
														>
													</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxEntity) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, nodeViews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No node views yet.</p>
										{/if}
									</div>

									<div class="card chart-card">
										<h3>Article scroll depth</h3>
										<p class="card-sub muted small">Share of article_scroll events</p>
										{#if summary.byScrollDepth?.length}
											{#each summary.byScrollDepth as item (item.depth)}
												<div class="row">
													<span class="row-label">{item.depth}%</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxScrollDepth) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, scrollDepthTotal)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No scroll depth data yet.</p>
										{/if}
									</div>
								</div>

								<div class="card chart-card">
									<h3>Engagement by path</h3>
									<p class="card-sub muted small">
										Median visible and active time per route view · completion proxy compares median
										active time with estimated article read time
									</p>
									{#if summary.byPathEngagement?.length}
										<div class="table-wrap">
											<table>
												<thead>
													<tr>
														<th>Path</th>
														<th>Views</th>
														<th>Median visible</th>
														<th>Median active</th>
														<th>Est. read</th>
														<th>Completion proxy</th>
													</tr>
												</thead>
												<tbody>
													{#each summary.byPathEngagement.slice(0, 20) as item (item.path)}
														{@const readMinutes = readingMinutesForArticlePath(item.path)}
														<tr>
															<td title={item.path}>{item.path}</td>
															<td>{item.views}</td>
															<td title={`Median open: ${formatDuration(item.medianOpenMs)}`}
																>{formatDuration(item.medianVisibleMs)}</td
															>
															<td>{formatDuration(item.medianActiveMs)}</td>
															<td>{readMinutes ? `${readMinutes} min` : '—'}</td>
															<td
																title={readMinutes
																	? `${formatDuration(item.medianActiveMs)} active vs ${readMinutes} min read`
																	: 'No article reading time'}
															>
																{engagementCompletion(item.medianActiveMs, readMinutes)}
															</td>
														</tr>
													{/each}
												</tbody>
											</table>
										</div>
									{:else}
										<p class="muted">No engagement data yet.</p>
									{/if}
								</div>
							</div>
						</details>

						<details class="dash-section" open>
							<summary>
								<h3>Commerce</h3>
								<span class="muted small">Funnel, products, checkout events</span>
							</summary>
							<div class="dash-section-body">
								<div class="card chart-card funnel-card">
									<h3>Conversion funnel</h3>
									<p class="card-sub muted small">
										Event counts in selected window · order step uses paid orders
									</p>
									{#each funnelSteps as step, index}
										<div class="funnel-row">
											<span class="row-label">{step.label}</span>
											<div class="funnel-bar-wrap">
												<div class="funnel-bar" style={`width:${Math.max(1, step.share)}%`}></div>
											</div>
											<span class="row-count">{step.value} · {step.share.toFixed(1)}%</span>
											{#if index > 0}
												<span class="funnel-step muted small"
													>{step.stepRate.toFixed(1)}% of prev</span
												>
											{:else}
												<span class="funnel-step muted small">entry</span>
											{/if}
										</div>
									{/each}
								</div>

								<div class="grid-two">
									<div class="card chart-card">
										<h3>Top products</h3>
										<p class="card-sub muted small">Share of product_view events</p>
										{#if summary.byProduct.length}
											{#each summary.byProduct as item (item.product_slug)}
												<div class="row">
													<span class="row-label"
														><a href={`/store/${item.product_slug}`}>{item.product_slug}</a></span
													>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxProduct) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, productViews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No product views yet.</p>
										{/if}
									</div>

									<div class="card chart-card">
										<h3>Button clicks <span class="muted small">{buttonClicks}</span></h3>
										<p class="card-sub muted small">Share of button_click events</p>
										{#if summary.byButton?.length}
											{#each summary.byButton as item (item.button)}
												<div class="row">
													<span class="row-label" title={item.button}>{item.button}</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxButton) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, buttonClicks)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No button clicks yet.</p>
										{/if}
									</div>
								</div>

								<div class="metrics metrics--compact">
									<div class="metric">
										<span class="metric-label">Product views</span>
										<span class="metric-value">{productViews}</span>
									</div>
									<div class="metric">
										<span class="metric-label">Add to cart</span>
										<span class="metric-value">{addToCarts}</span>
									</div>
									<div class="metric">
										<span class="metric-label">Cart abandoned</span>
										<span class="metric-value">{abandonedCarts}</span>
									</div>
								</div>
							</div>
						</details>

						<details class="dash-section" open>
							<summary>
								<h3>Engagement</h3>
								<span class="muted small"
									>Sessions, bounce, exit pages, visitor flow, recent events</span
								>
							</summary>
							<div class="dash-section-body">
								<div class="metrics metrics--compact">
									<div class="metric">
										<span class="metric-label">Avg session</span>
										<span class="metric-value"
											>{formatDuration(summary.avgSessionDurationMs ?? 0)}</span
										>
									</div>
									<div class="metric">
										<span class="metric-label">Pages / session</span>
										<span class="metric-value">{(summary.avgPagesPerSession ?? 0).toFixed(1)}</span>
									</div>
									<div class="metric">
										<span class="metric-label">Bounce rate</span>
										<span class="metric-value">{(summary.bounceRate ?? 0).toFixed(1)}%</span>
									</div>
									<div class="metric">
										<span class="metric-label">New / returning</span>
										<span class="metric-value metric-value--small"
											>{summary.newVsReturning.new} / {summary.newVsReturning.returning}</span
										>
									</div>
									<div class="metric">
										<span class="metric-label">Sessions</span>
										<span class="metric-value">{summary.sessions}</span>
									</div>
								</div>

								<div class="grid-two">
									<div class="card chart-card">
										<h3>Exit pages</h3>
										<p class="card-sub muted small">Last pageview per session · share of exits</p>
										{#if summary.byExit?.length}
											{#each summary.byExit.slice(0, 10) as item (item.path)}
												<div class="row">
													<span class="row-label" title={item.path}>{item.path}</span>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxExit) * 100))}%`}
														></div>
													</div>
													<span class="row-count">{item.count}</span>
												</div>
											{/each}
										{:else}
											<p class="muted">No exit page data yet.</p>
										{/if}
									</div>
									<div class="card chart-card">
										<h3>Landing pages</h3>
										<p class="card-sub muted small">
											First-touch landing page · share of pageviews
										</p>
										{#if summary.byLanding?.length}
											{#each summary.byLanding.slice(0, 10) as item (item.landing_page ?? '__unknown__')}
												<div class="row">
													<span class="row-label" title={item.landing_page ?? undefined}
														>{item.landing_page ?? 'Unknown'}</span
													>
													<div class="row-bar">
														<div
															style={`width:${Math.max(2, Math.round((item.count / maxLandingSum) * 100))}%`}
														></div>
													</div>
													<span class="row-count"
														>{item.count} · {percentLabel(item.count, summary.pageviews)}</span
													>
												</div>
											{/each}
										{:else}
											<p class="muted">No landing page data yet.</p>
										{/if}
									</div>
								</div>

								<div class="card" id="visitor-flow">
									<div class="journey-head">
										<div>
											<h3>Visitor flow</h3>
											<p class="muted small">
												Time spent on each page between consecutive pageviews, with nodes clicked on
												each page, grouped by session.
											</p>
										</div>
										<form class="journey-form" on:submit={onJourneySubmit}>
											<label class="field">
												<span>Visitor ID or prefix</span>
												<input bind:value={journeyQuery} placeholder="e.g. b5dfa136" />
											</label>
											<button
												class="button button--primary"
												type="submit"
												disabled={journeyLoading || !journeyQuery.trim()}
											>
												{journeyLoading ? 'Loading…' : 'Show flow'}
											</button>
										</form>
									</div>

									{#if journeyError}
										<p class="error" role="alert">{journeyError}</p>
									{:else if journeyLoading}
										<p class="muted">Loading visitor journey…</p>
									{:else if journeySessions.length}
										<div class="journey-results">
											{#each journeySessions as session (session.key)}
												<div class="journey-session">
													<div class="journey-session-head">
														<span class="journey-session-title">
															Visitor {session.visitorId ? session.visitorId.slice(0, 8) : '—'}
															{#if session.sessionId}
																· Session {session.sessionId.slice(0, 8)}
															{/if}
														</span>
														<span class="muted small">
															{formatTs(session.startTs, eventsZone)} → {formatClock(
																session.endTs,
																eventsZone
															)} · {session.stops.length}
															page{session.stops.length === 1
																? ''
																: 's'}{#if session.nodeClickCount}
																· {session.nodeClickCount} node click{session.nodeClickCount === 1
																	? ''
																	: 's'}{/if}
														</span>
													</div>
													<div
														class="journey-flow"
														role="img"
														aria-label={`Page flow: ${session.stops.map((stop) => stop.path).join(', then ')}`}
													>
														{#each session.stops as stop, index (stop.ts + stop.path + index)}
															<div
																class="journey-node"
																class:journey-node--last={stop.durationMs === null}
															>
																<span class="journey-step">Step {index + 1}</span>
																<span class="journey-path" title={stop.path}>{stop.path}</span>
																<span class="journey-duration">
																	{stop.durationMs === null
																		? 'Last page'
																		: `Spent ${formatDuration(stop.durationMs)}`}
																</span>
																{#if stop.nodeClicks.length}
																	<div class="journey-node-clicks">
																		<span class="journey-node-clicks-label">Node clicks</span>
																		<ul>
																			{#each stop.nodeClicks as click (click.ts + (click.entityId ?? '') + (click.sourceId ?? ''))}
																				<li
																					title={`${click.entityTitle ?? click.entityId ?? 'Node'} — ${click.sourceId ?? 'unknown source'} · ${click.entityId ?? ''} · ${click.entityType ?? 'entity'}`}
																				>
																					<span class="journey-node-click-title"
																						>{click.entityTitle ?? click.entityId ?? 'Node'}</span
																					>
																					<span class="journey-node-click-meta">
																						{click.sourceId ?? '—'} · {click.entityId ?? '—'} · {formatClock(
																							click.ts
																						)}
																					</span>
																				</li>
																			{/each}
																		</ul>
																	</div>
																{/if}
																<span class="journey-clock">{formatClock(stop.ts, eventsZone)}</span
																>
															</div>
															{#if index < session.stops.length - 1}
																<div class="journey-arrow" aria-hidden="true">
																	<svg viewBox="0 0 36 12" width="36" height="12" fill="none">
																		<path d="M0 6h28" stroke="currentColor" stroke-width="1.5" />
																		<path
																			d="M27 1.5 33 6l-6 4.5"
																			stroke="currentColor"
																			stroke-width="1.5"
																			stroke-linecap="round"
																			stroke-linejoin="round"
																		/>
																	</svg>
																</div>
															{/if}
														{/each}
													</div>
												</div>
											{/each}
										</div>
									{:else if journeyFor}
										<p class="muted">No pageviews found for “{journeyFor}”.</p>
									{:else}
										<p class="muted small">
											Enter a visitor ID/prefix or click a visitor in Recent events below.
										</p>
									{/if}
								</div>

								<div class="card events-card" class:is-loading={eventsLoading}>
									<div class="events-head">
										<div>
											<h3>Recent events</h3>
											<p class="muted small">
												{eventsTotal} matching event{eventsTotal === 1 ? '' : 's'} · {eventsZone ===
												'utc'
													? 'UTC'
													: 'Local time'}
											</p>
										</div>
										<button
											class="button button--ghost"
											type="button"
											on:click={exportEventsCsv}
											disabled={eventsExporting}
										>
											{eventsExporting ? 'Exporting…' : 'Export CSV'}
										</button>
									</div>
									<div class="events-controls">
										<form class="events-search" on:submit={onEventsSearchSubmit}>
											<input
												bind:value={eventsQuery}
												placeholder="Search path, node, button, visitor…"
												aria-label="Search recent events"
											/>
											<button type="submit" class="button button--ghost">Search</button>
										</form>
										<label class="field field--inline">
											<span>Event</span>
											<select value={eventsEventFilter} on:change={changeEventsEvent}>
												<option value="">All events</option>
												{#each Array.from(new Set( [...(eventsEventFilter ? [eventsEventFilter] : []), ...availableEvents] )) as name (name)}
													<option value={name}>{name}</option>
												{/each}
											</select>
										</label>
										<label class="field field--inline">
											<span>Sort</span>
											<select value={eventsSort} on:change={changeEventsSort}>
												<option value="desc">Newest first</option>
												<option value="asc">Oldest first</option>
											</select>
										</label>
										<label class="field field--inline">
											<span>Per page</span>
											<select value={String(eventsPageSize)} on:change={changeEventsPageSize}>
												<option value="25">25</option>
												<option value="50">50</option>
												<option value="100">100</option>
											</select>
										</label>
										<label class="field field--inline">
											<span>Timezone</span>
											<select bind:value={eventsZone}>
												<option value="local">Local</option>
												<option value="utc">UTC</option>
											</select>
										</label>
									</div>
									{#if eventsError}<p class="error" role="alert">{eventsError}</p>{/if}
									{#if eventsLoading}
										<p class="muted small loading-inline" role="status" aria-live="polite">
											<span class="spinner" aria-hidden="true"></span> Updating events…
										</p>
									{/if}
									{#if events.length}
										<div class="table-wrap">
											<table>
												<thead>
													<tr>
														<th>Time ({eventsZone === 'utc' ? 'UTC' : 'Local'})</th>
														<th>Event</th>
														<th>Detail</th>
														<th>Button</th>
														<th>Node</th>
														<th>Path</th>
														<th>Product</th>
														<th>Width</th>
														<th>Referrer</th>
														<th>Country</th>
														<th>Visitor</th>
													</tr>
												</thead>
												<tbody>
													{#each events as event (event.id)}
														<tr>
															<td>{formatTs(event.ts, eventsZone)}</td>
															<td>{event.event}</td>
															<td title={eventDetail(event)}>{eventDetail(event)}</td>
															<td>{event.button ?? '—'}</td>
															<td
																title={event.entity_id
																	? `${event.entity_id} · ${event.source_id ?? 'unknown source'} · ${event.entity_type ?? 'entity'}`
																	: undefined}
															>
																{event.entity_title ?? event.entity_id ?? '—'}
															</td>
															<td>{event.path ?? '—'}</td>
															<td>{event.product_slug ?? '—'}</td>
															<td>{event.viewport_width ? `${event.viewport_width}px` : '—'}</td>
															<td title={event.referrer_url ?? undefined}
																>{event.referrer_host ?? 'Direct / unknown'}</td
															>
															<td>{event.country ?? '—'}</td>
															<td>
																{#if event.visitor_id}
																	<button
																		class="visitor-link"
																		type="button"
																		on:click={() => loadJourney(event.visitor_id ?? '')}
																	>
																		{event.visitor_id.slice(0, 8)}
																	</button>
																{:else}
																	—
																{/if}
															</td>
														</tr>
													{/each}
												</tbody>
											</table>
										</div>
										<div class="pagination">
											<button
												class="button button--ghost button--small"
												type="button"
												disabled={eventsPage === 0 || eventsLoading}
												on:click={() => gotoEventsPage(eventsPage - 1)}>← Prev</button
											>
											<span class="muted small">
												Page {eventsPage + 1} of {Math.max(
													1,
													Math.ceil(eventsTotal / eventsPageSize)
												)}
											</span>
											<button
												class="button button--ghost button--small"
												type="button"
												disabled={(eventsPage + 1) * eventsPageSize >= eventsTotal || eventsLoading}
												on:click={() => gotoEventsPage(eventsPage + 1)}>Next →</button
											>
										</div>
									{:else if !eventsLoading}
										<p class="muted">No events match these filters.</p>
									{/if}
								</div>
							</div>
						</details>
					</div>
				{:else if analyticsLoading}
					<p class="muted">Loading analytics…</p>
				{/if}
			</div>
		{:else if tab === 'products'}
			<div class="panel">
				<div class="panel-head">
					<h2>Products</h2>
					<button class="button button--primary" type="button" on:click={startNew}>
						New product
					</button>
				</div>

				{#if productsError}
					<p class="error" role="alert">{productsError}</p>
				{/if}
				{#if saveMessage}
					<p class="notice" role="status">{saveMessage}</p>
				{/if}
				{#if productsLoading}
					<p class="muted">Loading products…</p>
				{/if}

				<div class="metrics metrics--compact product-summary">
					<div class="metric">
						<span class="metric-label">Active</span>
						<span class="metric-value">{productCounts.active}</span>
					</div>
					<div class="metric">
						<span class="metric-label">Draft</span>
						<span class="metric-value">{productCounts.draft}</span>
					</div>
					<div class="metric">
						<span class="metric-label">Archived</span>
						<span class="metric-value">{productCounts.archived}</span>
					</div>
					<div class="metric">
						<span class="metric-label">Total inventory</span>
						<span class="metric-value">{totalInventory}</span>
					</div>
					<div class="metric">
						<span class="metric-label">Low stock (≤5)</span>
						<span class="metric-value">{lowStockCount}</span>
					</div>
				</div>

				<div class="product-toolbar">
					<div class="product-search">
						<input
							bind:value={productSearch}
							on:input={() => (productPage = 0)}
							placeholder="Search products by name or slug…"
							aria-label="Search products"
						/>
					</div>
					<label class="field field--inline">
						<span>Status</span>
						<select bind:value={productStatusFilter} on:change={() => (productPage = 0)}>
							<option value="all">All statuses</option>
							<option value="active">Active</option>
							<option value="draft">Draft</option>
							<option value="archived">Archived</option>
						</select>
					</label>
					<label class="field field--inline">
						<span>Sort</span>
						<select bind:value={productSort} on:change={() => (productPage = 0)}>
							<option value="updated-desc">Last updated</option>
							<option value="name-asc">Name</option>
							<option value="price-asc">Price low → high</option>
							<option value="price-desc">Price high → low</option>
							<option value="status">Status</option>
						</select>
					</label>
					<label class="field field--inline">
						<span>Per page</span>
						<select bind:value={productPageSize} on:change={() => (productPage = 0)}>
							<option value={10}>10</option>
							<option value={20}>20</option>
							<option value={50}>50</option>
						</select>
					</label>
				</div>

				{#if selectedProductSlugs.length > 0}
					<div class="bulk-bar">
						<span>{selectedProductSlugs.length} selected</span>
						<label class="field field--inline">
							<span>Set status</span>
							<select bind:value={bulkStatus} disabled={bulkBusy}>
								<option value="active">Active</option>
								<option value="draft">Draft</option>
								<option value="archived">Archived</option>
							</select>
						</label>
						<button
							class="button button--ghost button--small"
							type="button"
							disabled={bulkBusy}
							on:click={() => bulkUpdateStatus(bulkStatus)}
						>
							Apply edit
						</button>
						<button
							class="button button--ghost button--small"
							type="button"
							disabled={bulkBusy}
							on:click={() => bulkUpdateStatus('archived')}
						>
							Bulk archive
						</button>
						<button
							class="button button--ghost button--small"
							type="button"
							disabled={bulkBusy}
							on:click={bulkDuplicateSelected}
						>
							Duplicate
						</button>
						<button
							class="button button--ghost button--small"
							type="button"
							disabled={bulkBusy}
							on:click={() => (selectedProductSlugs = [])}
						>
							Clear
						</button>
					</div>
				{/if}

				{#if filteredProducts.length > 0}
					<div class="table-wrap">
						<table class="product-table">
							<thead>
								<tr>
									<th>
										<input
											type="checkbox"
											checked={allPageSelected}
											on:change={toggleSelectPage}
											aria-label="Select all products on this page"
										/>
									</th>
									<th>Image</th>
									<th>Product</th>
									<th>Status</th>
									<th>Price / sale</th>
									<th>Stock</th>
									<th>Views</th>
									<th>Add to cart</th>
									<th>Conversion</th>
									<th>Stripe</th>
									<th>Last updated</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{#each pagedProducts as product (product.slug)}
									{@const stats = productStats[product.slug] ?? {
										views: 0,
										addToCarts: 0,
										orders: 0
									}}
									<tr class:is-selected={selectedProductSlugs.includes(product.slug)}>
										<td>
											<input
												type="checkbox"
												checked={selectedProductSlugs.includes(product.slug)}
												on:change={() => toggleProductSelected(product.slug)}
												aria-label={`Select ${product.name}`}
											/>
										</td>
										<td>
											<div class="product-thumb">
												{#if product.images[0]}
													<img src={resolveImageUrl(product.images[0].url)} alt="" />
												{:else}
													<span>No image</span>
												{/if}
											</div>
										</td>
										<td class="product-name-cell">
											<strong>{product.name}</strong>
											<span class="muted small">/{product.slug}</span>
										</td>
										<td>
											<select
												class="inline-status inline-status--{product.status ?? 'active'}"
												value={product.status ?? 'active'}
												disabled={inlineBusy}
												on:change={(e) =>
													onInlineStatus(product, e.currentTarget.value as ProductStatus)}
												aria-label={`Status for ${product.name}`}
											>
												<option value="active">Active</option>
												<option value="draft">Draft</option>
												<option value="archived">Archived</option>
											</select>
										</td>
										<td>
											<div class="inline-price-fields">
												<label>
													<span>Price</span>
													<input
														type="number"
														min="0"
														step="0.01"
														value={priceToInput(product.priceCents)}
														disabled={inlineBusy}
														on:change={(e) =>
															onInlinePrice(
																product,
																'price',
																e.currentTarget.value,
																e.currentTarget
															)}
														aria-label={`Price for ${product.name}`}
													/>
												</label>
												<label>
													<span>Sale</span>
													<input
														type="number"
														min="0"
														step="0.01"
														value={product.salePriceCents !== null
															? priceToInput(product.salePriceCents)
															: ''}
														placeholder="—"
														disabled={inlineBusy}
														on:change={(e) =>
															onInlinePrice(
																product,
																'sale',
																e.currentTarget.value,
																e.currentTarget
															)}
														aria-label={`Sale price for ${product.name}`}
													/>
												</label>
											</div>
										</td>
										<td>
											{#if product.variants.length > 0}
												{#if inlineStockSlug === product.slug}
													<div class="inline-stock-editor">
														{#each inlineStockRows as row (row.id)}
															<label>
																<span>{row.label}</span>
																<input type="number" min="0" step="1" bind:value={row.stock} />
															</label>
														{/each}
														<div class="inline-stock-actions">
															<button
																type="button"
																class="button button--primary button--small"
																disabled={inlineBusy}
																on:click={() => saveInlineStock(product)}
															>
																Save
															</button>
															<button
																type="button"
																class="button button--ghost button--small"
																on:click={cancelInlineStock}
															>
																Cancel
															</button>
														</div>
													</div>
												{:else}
													<button
														class="stock-edit-button"
														type="button"
														title="Edit stock quantities"
														on:click={() => startInlineStock(product)}
													>
														{productStockTotal(product)} <span>edit</span>
													</button>
													<span class="muted small">
														{product.variants.length} size{product.variants.length === 1 ? '' : 's'}
													</span>
												{/if}
											{:else}
												<span class="muted small" title="No size variants — stock is not limited"
													>Unlimited</span
												>
											{/if}
										</td>
										<td class="num-cell">{stats.views}</td>
										<td class="num-cell">{stats.addToCarts}</td>
										<td
											class="num-cell"
											title={`${stats.orders} paid order${stats.orders === 1 ? '' : 's'} / ${stats.views} product view${stats.views === 1 ? '' : 's'}`}
										>
											{productConversion(product)}
										</td>
										<td>
											<span
												class="stripe-badge stripe-badge--{product.stripeSyncStatus ??
													(product.status === 'active' ? 'dynamic' : 'inactive')}"
												title="Stripe Embedded Checkout prices dynamically from the live catalog; no separate Stripe Product sync is required."
											>
												{stripeStatusLabel(product)}
											</span>
										</td>
										<td class="muted small">
											{formatTs(product.updatedAt ?? product.createdAt ?? '', eventsZone)}
										</td>
										<td>
											<div class="product-row-actions">
												<button
													class="button button--ghost button--small"
													type="button"
													on:click={() => startEdit(product)}
												>
													Edit
												</button>
												<button
													class="button button--ghost button--small"
													type="button"
													on:click={() => duplicateProduct(product)}
												>
													Duplicate
												</button>
											</div>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
					<div class="pagination">
						<button
							class="button button--ghost button--small"
							type="button"
							disabled={productPage === 0}
							on:click={() => (productPage = Math.max(0, productPage - 1))}
						>
							← Prev
						</button>
						<span class="muted small">
							Page {productPage + 1} of {productPageCount} · {filteredProducts.length} product{filteredProducts.length ===
							1
								? ''
								: 's'}
						</span>
						<button
							class="button button--ghost button--small"
							type="button"
							disabled={productPage >= productPageCount - 1}
							on:click={() => (productPage = Math.min(productPageCount - 1, productPage + 1))}
						>
							Next →
						</button>
					</div>
				{:else if !productsLoading}
					<p class="muted">No products match these filters.</p>
				{/if}

				{#if editorOpen}
					<form class="editor" on:submit={onSave}>
						<div class="panel-head">
							<h3>{isNewProduct ? 'New product' : `Edit: ${editingSlug}`}</h3>
							<button class="button button--ghost" type="button" on:click={closeEditor}
								>Close</button
							>
						</div>

						{#if formError}
							<p class="error" role="alert">{formError}</p>
						{/if}

						<div class="form-grid">
							<label class="field">
								<span>Name</span>
								<input bind:value={fName} on:input={onNameInput} required />
							</label>
							<label class="field">
								<span>Slug</span>
								<input
									bind:value={fSlug}
									on:input={() => (fSlugEdited = true)}
									disabled={!isNewProduct}
									required
									placeholder="e.g. black-tee"
								/>
							</label>
							<label class="field">
								<span>Status</span>
								<select bind:value={fStatus}>
									<option value="active">Active</option>
									<option value="draft">Draft</option>
									<option value="archived">Archived</option>
								</select>
							</label>
							<label class="field">
								<span>Original price (USD)</span>
								<input type="number" min="0" step="0.01" bind:value={fPrice} required />
							</label>
							<label class="field">
								<span>Sale price (USD, optional)</span>
								<input
									type="number"
									min="0"
									step="0.01"
									placeholder="Leave empty for no sale"
									bind:value={fSalePrice}
								/>
							</label>
							<label class="field field--full">
								<span>Lead</span>
								<textarea rows="2" bind:value={fLead}></textarea>
							</label>
							<label class="field field--full">
								<span>Details — one per line as Label: Value</span>
								<textarea rows="4" bind:value={fDetails}></textarea>
							</label>
							<label class="field field--full">
								<span
									>Story — use &quot;## Heading&quot; and blank lines between paragraphs; Markdown
									(bold, lists, links) is supported</span
								>
								<textarea rows="10" bind:value={fStory}></textarea>
							</label>
						</div>

						<div class="variants">
							<h4>Sizes &amp; stock</h4>
							<p class="muted small">
								Add sizes to track stock per variant. Leave empty if the product has one option.
							</p>
							{#if fVariants.length}
								<div class="variant-rows">
									{#each fVariants as variant, index}
										<div class="variant-row">
											<label class="field">
												<span>Size label</span>
												<input bind:value={variant.label} placeholder="e.g. Medium" />
											</label>
											<label class="field">
												<span>Stock</span>
												<input type="number" min="0" step="1" bind:value={variant.stock} />
											</label>
											<button
												type="button"
												class="button button--ghost"
												on:click={() => removeVariant(index)}
											>
												Remove
											</button>
										</div>
									{/each}
								</div>
							{/if}
							<button type="button" class="button button--ghost" on:click={addVariant}>
								Add size
							</button>
						</div>

						<div class="images">
							<h4>Images</h4>
							{#if fImages.length}
								<div class="image-grid">
									{#each fImages as image, index (image.id)}
										<div class="image-item">
											<img src={resolveImageUrl(image.url)} alt={image.alt} />
											<div class="image-actions">
												{#if index === 0}
													<span class="image-default">Default</span>
												{:else}
													<button
														type="button"
														class="image-action"
														on:click={() => makeDefaultImage(image.id)}
													>
														Make default
													</button>
												{/if}
												<button
													type="button"
													class="image-remove"
													on:click={() => removeImage(image.id)}
												>
													Remove
												</button>
											</div>
										</div>
									{/each}
								</div>
							{:else}
								<p class="muted small">No images yet.</p>
							{/if}

							{#if isNewProduct}
								<p class="muted small">Save the product first to upload images.</p>
							{:else}
								<label class="upload">
									<span>{uploading ? 'Uploading…' : 'Upload image'}</span>
									<input
										type="file"
										accept="image/jpeg,image/png,image/webp"
										multiple
										disabled={uploading}
										on:change={onFileChange}
									/>
								</label>
							{/if}
						</div>

						<div class="form-actions">
							<button class="button button--primary" type="submit" disabled={saving}>
								{saving ? 'Saving…' : isNewProduct ? 'Create product' : 'Save changes'}
							</button>
							{#if !isNewProduct}
								<button class="button button--danger" type="button" on:click={deleteProduct}>
									Delete product
								</button>
							{/if}
						</div>
					</form>
				{/if}
			</div>
		{:else if tab === 'orders'}
			<div class="panel">
				<div class="panel-head">
					<h2>Orders</h2>
					<div class="panel-actions">
						<button
							class="button button--ghost"
							type="button"
							on:click={exportOrdersCsv}
							disabled={filteredOrders.length === 0}
						>
							Export CSV
						</button>
						<button
							class="button button--ghost"
							type="button"
							on:click={() => {
								markOrdersSeen();
								void loadOrders();
							}}
							disabled={ordersLoading}
						>
							{ordersLoading ? 'Loading…' : 'Refresh'}
						</button>
					</div>
				</div>

				{#if ordersError}
					<p class="error" role="alert">{ordersError}</p>
				{/if}
				{#if saveMessage}
					<p class="notice" role="status">{saveMessage}</p>
				{/if}

				{#if ordersLoading && orders.length === 0}
					<p class="muted">Loading orders…</p>
				{:else if orders.length === 0}
					<div class="order-empty">
						<h3>No orders yet</h3>
						<p class="muted">
							Run a test checkout through the storefront to see orders, revenue, and fulfillment
							here.
						</p>
						<a
							class="button button--primary"
							href="/store"
							target="_blank"
							rel="noopener noreferrer"
						>
							Open storefront for a test checkout →
						</a>
					</div>
				{:else}
					<div class="metrics metrics--compact order-kpis">
						<div class="metric">
							<span class="metric-label">Revenue</span>
							<span class="metric-value">{formatPrice(orderKpis.revenueCents)}</span>
							<span class="muted small">paid + fulfilled</span>
						</div>
						<div class="metric">
							<span class="metric-label">Orders</span>
							<span class="metric-value">{orderKpis.orders}</span>
							<span class="muted small">{orderKpis.paid} paid · {orderKpis.fulfilled} shipped</span>
						</div>
						<div class="metric">
							<span class="metric-label">Average order value</span>
							<span class="metric-value">{formatPrice(orderKpis.aovCents)}</span>
						</div>
						<div class="metric">
							<span class="metric-label">Refunds</span>
							<span class="metric-value">{orderKpis.refunds}</span>
							<span class="muted small">{formatPrice(orderKpis.refundedCents)} refunded</span>
						</div>
						<div class="metric">
							<span class="metric-label">Conversion (orders / sessions)</span>
							<span class="metric-value">{orderConversion.toFixed(1)}%</span>
							<span class="muted small">
								{ordersSummary?.sessions ?? 0} session{ordersSummary?.sessions === 1 ? '' : 's'}
							</span>
						</div>
					</div>

					<div class="product-toolbar order-toolbar">
						<div class="product-search">
							<input
								bind:value={orderSearch}
								on:input={() => (orderPage = 0)}
								placeholder="Search customer, email, or order #…"
								aria-label="Search orders"
							/>
						</div>
						<label class="field field--inline">
							<span>Status</span>
							<select bind:value={orderStatusFilter} on:change={() => (orderPage = 0)}>
								<option value="all">All statuses</option>
								<option value="pending">Pending</option>
								<option value="paid">Paid</option>
								<option value="fulfilled">Fulfilled</option>
								<option value="refunded">Refunded</option>
								<option value="cancelled">Cancelled</option>
							</select>
						</label>
						<label class="field field--inline">
							<span>From</span>
							<input type="date" bind:value={orderDateFrom} on:change={onOrderDateChange} />
						</label>
						<label class="field field--inline">
							<span>To</span>
							<input type="date" bind:value={orderDateTo} on:change={onOrderDateChange} />
						</label>
						<label class="field field--inline">
							<span>Sort</span>
							<select bind:value={orderSort} on:change={() => (orderPage = 0)}>
								<option value="date-desc">Newest first</option>
								<option value="date-asc">Oldest first</option>
								<option value="total-desc">Total high → low</option>
								<option value="total-asc">Total low → high</option>
							</select>
						</label>
						<label class="field field--inline">
							<span>Per page</span>
							<select bind:value={orderPageSize} on:change={() => (orderPage = 0)}>
								<option value={10}>10</option>
								<option value={25}>25</option>
								<option value={50}>50</option>
							</select>
						</label>
						{#if orderSearch || orderStatusFilter !== 'all' || orderDateFrom || orderDateTo}
							<button
								class="button button--ghost button--small"
								type="button"
								on:click={() => {
									orderSearch = '';
									orderStatusFilter = 'all';
									orderDateFrom = '';
									orderDateTo = '';
									orderPage = 0;
									void loadOrdersSummary();
								}}
							>
								Clear filters
							</button>
						{/if}
					</div>

					{#if filteredOrders.length > 0}
						<div class="table-wrap">
							<table class="order-table">
								<thead>
									<tr>
										<th>Order</th>
										<th>Date</th>
										<th>Customer</th>
										<th>Items</th>
										<th>Total</th>
										<th>Status</th>
										<th>Tracking</th>
										<th>Stripe</th>
										<th></th>
									</tr>
								</thead>
								<tbody>
									{#each pagedOrders as order (order.id)}
										<tr class="order-row" on:click={() => openOrder(order)}>
											<td class="order-number-cell">{order.orderNumber}</td>
											<td>{formatTs(order.createdAt, eventsZone)}</td>
											<td>
												<strong>{order.customer.name}</strong>
												<span class="muted small order-customer-email">{order.customer.email}</span>
											</td>
											<td>
												{order.items.reduce((sum, item) => sum + item.quantity, 0)} item{order.items.reduce(
													(sum, item) => sum + item.quantity,
													0
												) === 1
													? ''
													: 's'}
											</td>
											<td class="num-cell">{formatPrice(order.totalCents)}</td>
											<td>
												<span class="order-badge order-badge--{order.status}">{order.status}</span>
											</td>
											<td>{order.trackingNumber || '—'}</td>
											<td>
												{#if orderStripeUrl(order)}
													<a
														class="stripe-link"
														href={orderStripeUrl(order) ?? '#'}
														target="_blank"
														rel="noopener noreferrer"
														on:click|stopPropagation
													>
														Stripe ↗
													</a>
												{:else}
													—
												{/if}
											</td>
											<td>
												<button
													class="button button--ghost button--small"
													type="button"
													on:click|stopPropagation={() => openOrder(order)}
												>
													Details
												</button>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
						<div class="pagination">
							<button
								class="button button--ghost button--small"
								type="button"
								disabled={orderPage === 0}
								on:click={() => (orderPage = Math.max(0, orderPage - 1))}
							>
								← Prev
							</button>
							<span class="muted small">
								Page {orderPage + 1} of {orderPageCount} · {filteredOrders.length} order{filteredOrders.length ===
								1
									? ''
									: 's'}
							</span>
							<button
								class="button button--ghost button--small"
								type="button"
								disabled={orderPage >= orderPageCount - 1}
								on:click={() => (orderPage = Math.min(orderPageCount - 1, orderPage + 1))}
							>
								Next →
							</button>
						</div>
					{:else}
						<p class="muted">No orders match these filters.</p>
					{/if}
				{/if}
			</div>

			<Dialog.Root
				open={selectedOrder !== null}
				onOpenChange={(open) => {
					if (!open) closeOrderDrawer();
				}}
			>
				<Dialog.Portal>
					<Dialog.Overlay class="order-overlay" />
					<Dialog.Content class="order-drawer" aria-describedby="order-drawer-desc">
						{#if selectedOrder}
							<div class="order-drawer-head">
								<div>
									<p class="eyebrow">Order</p>
									<Dialog.Title class="order-drawer-title">
										{selectedOrder.orderNumber}
									</Dialog.Title>
									<Dialog.Description id="order-drawer-desc" class="muted small">
										{formatTs(selectedOrder.createdAt, eventsZone)} · {formatPrice(
											selectedOrder.totalCents
										)}
									</Dialog.Description>
								</div>
								<div class="order-drawer-head-right">
									<span class="order-badge order-badge--{selectedOrder.status}">
										{selectedOrder.status}
									</span>
									<Dialog.Close class="order-drawer-close" aria-label="Close order details">
										×
									</Dialog.Close>
								</div>
							</div>

							<div class="order-drawer-body">
								<section class="order-detail-section">
									<h4>Items</h4>
									<ul class="order-items">
										{#each selectedOrder.items as item (item.id)}
											<li>
												<span>
													{item.quantity} ×
													<a
														href={`/store/${item.productSlug}`}
														target="_blank"
														rel="noopener noreferrer"
													>
														{item.name}
													</a>
													{item.variantLabel ? ` (${item.variantLabel})` : ''}
													<span class="muted small">
														· {formatPrice(item.unitPriceCents)} each
													</span>
												</span>
												<span>{formatPrice(item.lineTotalCents)}</span>
											</li>
										{/each}
										<li class="order-shipping">
											<span>Subtotal</span>
											<span>{formatPrice(selectedOrder.subtotalCents)}</span>
										</li>
										<li class="order-shipping">
											<span>
												{selectedOrder.shippingService
													? `Shipping — ${selectedOrder.shippingService}`
													: 'Shipping'}
											</span>
											<span>{formatPrice(selectedOrder.shippingCents)}</span>
										</li>
										<li class="order-total-row">
											<span>Total</span>
											<span>{formatPrice(selectedOrder.totalCents)}</span>
										</li>
									</ul>
								</section>

								<section class="order-detail-section">
									<h4>Customer</h4>
									<p class="order-text">
										{selectedOrder.customer.name}<br />
										<a href={`mailto:${selectedOrder.customer.email}`}>
											{selectedOrder.customer.email}
										</a>
										{#if selectedOrder.customer.phone}<br />{selectedOrder.customer.phone}{/if}
									</p>
									{#if selectedOrder.notes}
										<p class="order-text order-notes">
											<strong>Notes:</strong>
											{selectedOrder.notes}
										</p>
									{/if}
								</section>

								<section class="order-detail-section">
									<h4>Shipping address</h4>
									<p class="order-text">
										{selectedOrder.customer.addressLine1}<br />
										{#if selectedOrder.customer.addressLine2}
											{selectedOrder.customer.addressLine2}<br />
										{/if}
										{selectedOrder.customer.city}{#if selectedOrder.customer.region}, {selectedOrder
												.customer.region}{/if}
										{selectedOrder.customer.postalCode}<br />
										{selectedOrder.customer.country}
									</p>
									{#if selectedOrder.shippingService}
										<p class="muted small">
											{selectedOrder.shippingService}
											{#if selectedOrder.shippingCarrier}
												· {selectedOrder.shippingCarrier}{/if}
											· {formatPrice(selectedOrder.shippingCents)}
										</p>
									{/if}
								</section>

								<section class="order-detail-section">
									<h4>Payment &amp; Stripe</h4>
									{#if selectedOrder.paidAt}
										<p class="muted small">
											Paid {formatTs(selectedOrder.paidAt, eventsZone)}
										</p>
									{/if}
									{#if selectedOrder.stripePaymentIntentId || selectedOrder.stripeSessionId}
										<p class="order-stripe-ids">
											{#if selectedOrder.stripePaymentIntentId}
												<span
													>Payment intent: <code>{selectedOrder.stripePaymentIntentId}</code></span
												>
											{/if}
											{#if selectedOrder.stripeSessionId}
												<span>Checkout session: <code>{selectedOrder.stripeSessionId}</code></span>
											{/if}
										</p>
										{#if orderStripeUrl(selectedOrder)}
											<a
												class="stripe-link"
												href={orderStripeUrl(selectedOrder) ?? '#'}
												target="_blank"
												rel="noopener noreferrer"
											>
												Open in Stripe dashboard ↗
											</a>
										{/if}
									{:else}
										<p class="muted small">No Stripe payment IDs recorded.</p>
									{/if}
								</section>

								<section class="order-detail-section">
									<h4>Fulfillment &amp; tracking</h4>
									{#if selectedOrder.trackingNumber}
										<p class="order-text">
											Tracking: <strong>{selectedOrder.trackingNumber}</strong>
											{#if selectedOrder.fulfilledAt}
												<span class="muted small">
													· shipped {formatTs(selectedOrder.fulfilledAt, eventsZone)}
												</span>
											{/if}
										</p>
									{/if}
									{#if selectedOrder.status === 'paid' || selectedOrder.status === 'fulfilled'}
										<label class="field order-tracking-field">
											<span>Tracking number</span>
											<input
												bind:value={orderTrackingNumber}
												placeholder="e.g. 9400 1000 0000 0000 0000 00"
											/>
										</label>
										<button
											class="button button--primary"
											type="button"
											disabled={orderFulfilling}
											on:click={fulfillSelectedOrder}
										>
											{orderFulfilling
												? 'Saving…'
												: selectedOrder.status === 'fulfilled'
													? 'Update tracking'
													: 'Mark shipped'}
										</button>
									{:else}
										<p class="muted small">Only paid or fulfilled orders can be marked shipped.</p>
									{/if}
									{#if orderActionError}
										<p class="error" role="alert">{orderActionError}</p>
									{/if}
								</section>
							</div>
						{/if}
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>
		{:else if tab === 'charts'}
			<div class="panel">
				<div class="panel-head">
					<h2>Tracked Thema charts</h2>
					<button
						class="button button--ghost button--small"
						type="button"
						on:click={loadChartRecords}
						disabled={chartsLoading}
					>
						{chartsLoading ? 'Refreshing…' : 'Refresh'}
					</button>
				</div>
				{#if chartsError}
					<p class="error" role="alert">{chartsError}</p>
				{/if}
				{#if chartsLoading && chartRecords.length === 0}
					<p class="muted">Loading charts…</p>
				{:else if chartRecords.length === 0}
					<p class="muted">No tracked Thema charts yet.</p>
				{:else}
					<div class="charts-table-wrap">
						<table class="charts-table">
							<thead>
								<tr>
									<th>Time</th>
									<th>Email</th>
									<th>Type</th>
									<th>Birth data</th>
									<th>Chart</th>
								</tr>
							</thead>
							<tbody>
								{#each chartRecords as record (record.id)}
									<tr>
										<td>{formatTs(record.ts)}</td>
										<td>{record.email ?? '—'}</td>
										<td>
											{record.chart_type === 'thema_mundi' ? 'Thema Mundi' : 'Birth chart'}
										</td>
										<td>
											{#if record.chart_type === 'thema_mundi' || !record.birth_date}
												—
											{:else}
												{record.birth_date}
												{record.birth_time ?? ''}<br />
												<span class="muted small">
													{record.birth_place ??
														''}{#if record.birth_lat !== null && record.birth_lon !== null}
														· {record.birth_lat.toFixed(4)}, {record.birth_lon.toFixed(4)}
													{/if}{#if record.birth_tz}
														· {record.birth_tz}{/if}
												</span>
											{/if}
										</td>
										<td>
											{#if record.chart_summary}
												<details>
													<summary>View chart</summary>
													<pre class="chart-summary">{record.chart_summary}</pre>
												</details>
											{:else}
												—
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>
		{/if}
	{/if}
</section>

<style>
	.admin {
		max-width: 1080px;
		margin: 0 auto;
		padding: 36px 20px 64px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	.admin-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 20px;
	}

	.browser-analytics-status {
		margin: 8px 0 0;
		font-size: 0.8rem;
		color: #5c554d;
	}

	.browser-analytics-status strong {
		color: #1e7d47;
	}

	.browser-analytics-status strong.is-off {
		color: #a5281b;
	}

	.browser-analytics-actions {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-left: 8px;
	}

	.browser-analytics-actions a {
		color: #5e35b1;
		text-decoration-color: #c9a86a;
	}

	.browser-analytics-actions a.is-current {
		font-weight: 600;
		text-decoration: none;
		color: #3d3832;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #8a8178;
	}

	h1 {
		margin: 6px 0 0;
		font-size: 1.6rem;
		font-weight: 500;
	}

	h2 {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 500;
	}

	h3 {
		margin: 0 0 14px;
		font-size: 0.95rem;
		font-weight: 500;
	}

	h4 {
		margin: 0 0 10px;
		font-size: 0.85rem;
		font-weight: 500;
	}

	.tabs {
		display: flex;
		gap: 6px;
		margin-bottom: 18px;
	}

	.tab {
		position: relative;
		padding: 8px 16px;
		border: 1px solid #e8e4dd;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.875rem;
		color: #3d3832;
		cursor: pointer;
	}

	.tab.is-active {
		background: #1d1a16;
		border-color: #1d1a16;
		color: #fff;
	}

	.tab-badge {
		position: absolute;
		top: -6px;
		right: -6px;
		min-width: 16px;
		height: 16px;
		padding: 0 4px;
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 999px;
		background: #d32f2f;
		color: #fff;
		font-size: 0.65rem;
		font-weight: 500;
		line-height: 1;
		box-shadow: 0 0 0 2px #fff;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	.panel {
		background: #fff;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.panel-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 18px;
	}

	.metrics {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}

	.metric {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 16px;
		background: #f8f6f1;
		border: 1px solid #e8e4dd;
		border-radius: 12px;
	}

	.metric-label {
		font-size: 0.75rem;
		color: #8a8178;
	}

	.metric-value {
		font-size: 1.6rem;
		font-weight: 500;
	}

	.muted {
		color: #8a8178;
		font-size: 0.875rem;
	}

	.small {
		font-size: 0.78rem;
	}

	.card {
		margin-top: 16px;
		padding: 18px;
		border: 1px solid #e8e4dd;
		border-radius: 12px;
		background: #fff;
	}

	.grid-two {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
	}

	.grid-two .card {
		margin-top: 0;
	}

	.grid-two {
		margin-top: 16px;
	}

	.chart {
		display: flex;
		align-items: flex-end;
		gap: 2px;
		height: 180px;
		padding: 20px 6px 4px;
		background: #f8f6f1;
		border-radius: 8px;
		overflow: hidden;
	}

	.bar-wrap {
		flex: 1 1 0;
		min-width: 6px;
		height: 100%;
		display: flex;
		align-items: flex-end;
	}

	.bar {
		position: relative;
		width: 100%;
		min-height: 0;
		background: #5e35b1;
		border-radius: 2px 2px 0 0;
	}

	.bar-value {
		position: absolute;
		left: 50%;
		bottom: 100%;
		transform: translateX(-50%);
		margin-bottom: 2px;
		font-size: 0.54rem;
		line-height: 1;
		color: #5c5348;
		white-space: nowrap;
		pointer-events: none;
	}

	.chart--dense .bar-value {
		display: none;
	}

	.chart-axis {
		display: flex;
		justify-content: space-between;
		margin-top: 6px;
		font-size: 0.72rem;
		color: #8a8178;
	}

	.row {
		display: grid;
		grid-template-columns: minmax(90px, 1.1fr) minmax(0, 2fr) 92px;
		align-items: center;
		gap: 10px;
		margin-top: 8px;
		font-size: 0.82rem;
	}

	.row--clickable {
		margin-left: -6px;
		margin-right: -6px;
		padding: 3px 6px;
		border-radius: 6px;
		cursor: pointer;
	}

	.row--clickable:hover,
	.row--clickable:focus-visible {
		background: #f8f6f1;
		outline: none;
	}

	.row--clickable.is-active {
		background: #f0ecfa;
		box-shadow: inset 0 0 0 1px #d4c8f5;
	}

	.row--warning .row-label {
		color: #a5281b;
		font-weight: 500;
	}

	.flag {
		color: #a5281b;
	}

	.row-count {
		white-space: nowrap;
		font-size: 0.75rem;
	}

	.row-label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.row-label a {
		color: inherit;
	}

	.row-bar {
		height: 8px;
		background: #f4f1ea;
		border-radius: 999px;
		overflow: hidden;
	}

	.row-bar div {
		height: 100%;
		background: #5e35b1;
		border-radius: 999px;
	}

	.row-count {
		text-align: right;
		color: #3d3832;
		font-variant-numeric: tabular-nums;
	}

	.chart-subhead {
		margin: 0 0 6px;
		color: #8a8178;
		font-size: 0.75rem;
		font-weight: 500;
	}

	.chart-subhead--spaced {
		margin-top: 14px;
	}

	.visitor-link {
		padding: 0;
		border: none;
		background: none;
		font: inherit;
		color: #5e35b1;
		text-decoration: underline;
		cursor: pointer;
	}

	.journey-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
		margin-bottom: 14px;
	}

	.journey-head h3 {
		margin-bottom: 4px;
	}

	.journey-head .muted {
		margin: 0;
	}

	.journey-form {
		display: flex;
		align-items: flex-end;
		gap: 8px;
	}

	.journey-form .field {
		min-width: 220px;
	}

	.journey-session {
		margin-top: 14px;
		padding-top: 14px;
		border-top: 1px solid #f0ece4;
	}

	.journey-results > .journey-session:first-child {
		margin-top: 0;
		padding-top: 0;
		border-top: none;
	}

	.journey-session-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
		margin-bottom: 10px;
	}

	.journey-session-title {
		font-size: 0.82rem;
		font-weight: 500;
	}

	.journey-flow {
		display: flex;
		align-items: stretch;
		gap: 8px;
		overflow-x: auto;
		padding: 4px 2px 10px;
	}

	.journey-node {
		flex: 0 0 auto;
		width: 190px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px;
		border: 1px solid #e4ddd1;
		border-radius: 12px;
		background: #f8f6f1;
	}

	.journey-node--last {
		border-style: dashed;
		background: #fff;
	}

	.journey-step {
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #8a8178;
	}

	.journey-path {
		font-size: 0.82rem;
		font-weight: 500;
		color: #1d1a16;
		overflow-wrap: anywhere;
	}

	.journey-duration {
		margin-top: 2px;
		font-size: 0.8rem;
		color: #5e35b1;
		font-variant-numeric: tabular-nums;
	}

	.journey-clock {
		font-size: 0.72rem;
		color: #8a8178;
	}

	.journey-node-clicks {
		margin-top: 2px;
		padding-top: 6px;
		border-top: 1px solid #e8e2d8;
	}

	.journey-node-clicks-label {
		display: block;
		margin-bottom: 4px;
		font-size: 0.64rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	.journey-node-clicks ul {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.journey-node-clicks li {
		padding: 4px 6px;
		border-radius: 6px;
		background: #fff;
		border: 1px solid #ece5d9;
	}

	.journey-node-click-title {
		display: block;
		font-size: 0.74rem;
		font-weight: 500;
		color: #221420;
		overflow-wrap: anywhere;
	}

	.journey-node-click-meta {
		display: block;
		margin-top: 1px;
		font-size: 0.62rem;
		color: #8a8178;
		overflow-wrap: anywhere;
	}

	.journey-arrow {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		color: #5e35b1;
	}

	.table-wrap {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
	}

	th,
	td {
		padding: 8px 10px;
		text-align: left;
		border-bottom: 1px solid #f0ece4;
		white-space: nowrap;
	}

	th {
		color: #8a8178;
		font-weight: 500;
	}

	.error {
		margin: 0 0 12px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #fbeae7;
		color: #a5281b;
		font-size: 0.85rem;
	}

	.notice {
		margin: 0 0 12px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #eef7f1;
		color: #1e7d47;
		font-size: 0.85rem;
	}

	.button {
		padding: 8px 14px;
		border-radius: 8px;
		border: 1px solid transparent;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		cursor: pointer;
	}

	.button:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.button--primary {
		background: #1d1a16;
		color: #fff;
	}

	.button--primary:hover {
		background: #5e35b1;
	}

	.button--ghost {
		background: #fff;
		border-color: #ddd6ca;
		color: #3d3832;
	}

	.button--ghost:hover {
		background: #f8f6f1;
	}

	.button--danger {
		background: #fff;
		border-color: #e3b7b0;
		color: #a5281b;
	}

	.button--danger:hover {
		background: #fbeae7;
	}

	.product-summary {
		margin-bottom: 16px;
	}

	.product-toolbar {
		display: flex;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 10px;
		margin: 0 0 12px;
	}

	.product-search {
		flex: 1 1 240px;
		min-width: 200px;
	}

	.product-search input {
		width: 100%;
		box-sizing: border-box;
		padding: 7px 9px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		font: inherit;
		font-size: 0.82rem;
	}

	.bulk-bar {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 0 12px;
		padding: 8px 10px;
		border: 1px solid #d4c8f5;
		border-radius: 10px;
		background: #f0ecfa;
		font-size: 0.8rem;
	}

	.product-table {
		min-width: 1180px;
	}

	.product-table tr.is-selected td {
		background: #faf8ff;
	}

	.product-table td {
		vertical-align: middle;
	}

	.product-name-cell {
		min-width: 160px;
	}

	.product-name-cell strong {
		display: block;
		font-weight: 500;
		color: #1d1a16;
	}

	.product-name-cell .muted {
		display: block;
	}

	.product-thumb {
		width: 44px;
		height: 44px;
		flex: 0 0 auto;
		border-radius: 8px;
		overflow: hidden;
		background: #f4f1ea;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.6rem;
		color: #8a8178;
	}

	.product-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.inline-status {
		padding: 4px 6px;
		border: 1px solid #ddd6ca;
		border-radius: 6px;
		background: #fff;
		font: inherit;
		font-size: 0.74rem;
		color: #1d1a16;
	}

	.inline-status--active {
		border-color: #b9dfc7;
		background: #eef7f1;
		color: #1e7d47;
	}

	.inline-status--draft {
		border-color: #e9d39d;
		background: #fff8e8;
		color: #8a6a15;
	}

	.inline-status--archived {
		border-color: #ddd6ca;
		background: #f4f1ea;
		color: #6f6860;
	}

	.inline-price-fields {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.inline-price-fields label {
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 0.68rem;
		color: #8a8178;
	}

	.inline-price-fields input {
		width: 78px;
		box-sizing: border-box;
		padding: 3px 5px;
		border: 1px solid #ddd6ca;
		border-radius: 6px;
		font: inherit;
		font-size: 0.76rem;
	}

	.inline-stock-editor {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 118px;
	}

	.inline-stock-editor label {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		font-size: 0.7rem;
		color: #5c5348;
	}

	.inline-stock-editor input {
		width: 56px;
		padding: 3px 5px;
		border: 1px solid #ddd6ca;
		border-radius: 6px;
		font: inherit;
		font-size: 0.76rem;
	}

	.inline-stock-actions {
		display: flex;
		gap: 4px;
	}

	.stock-edit-button {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 4px 7px;
		border: 1px solid #ddd6ca;
		border-radius: 7px;
		background: #f8f6f1;
		font: inherit;
		font-size: 0.78rem;
		font-weight: 500;
		color: #1d1a16;
		cursor: pointer;
	}

	.stock-edit-button span {
		font-size: 0.65rem;
		font-weight: 400;
		color: #5e35b1;
	}

	.stock-edit-button:hover {
		border-color: #5e35b1;
	}

	.num-cell {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.stripe-badge {
		display: inline-block;
		padding: 2px 6px;
		border-radius: 999px;
		font-size: 0.68rem;
		font-weight: 500;
		white-space: nowrap;
	}

	.stripe-badge--dynamic {
		background: #eef7f1;
		color: #1e7d47;
	}

	.stripe-badge--inactive {
		background: #f4f1ea;
		color: #6f6860;
	}

	.stripe-badge--not_configured {
		background: #fff8e8;
		color: #8a6a15;
	}

	.product-row-actions {
		display: flex;
		gap: 6px;
		white-space: nowrap;
	}

	.editor {
		margin-top: 22px;
		padding-top: 20px;
		border-top: 1px solid #f0ece4;
	}

	.form-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.field--full {
		grid-column: 1 / -1;
	}

	.field span {
		font-size: 0.78rem;
		color: #3d3832;
	}

	input,
	textarea,
	select {
		font: inherit;
	}

	.field input,
	.field textarea {
		width: 100%;
		box-sizing: border-box;
		padding: 9px 11px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		font-size: 0.9rem;
		color: #1d1a16;
		background: #fff;
	}

	.field textarea {
		resize: vertical;
		line-height: 1.5;
	}

	.field input:disabled {
		background: #f8f6f1;
		color: #8a8178;
	}

	.field input:focus-visible,
	.field textarea:focus-visible,
	select:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 1px;
		border-color: #5e35b1;
	}

	.variants {
		margin-top: 20px;
	}

	.variants .muted {
		margin: 0 0 12px;
	}

	.variant-rows {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-bottom: 12px;
	}

	.variant-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 140px auto;
		gap: 10px;
		align-items: end;
	}

	.images {
		margin-top: 20px;
	}

	.image-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 12px;
	}

	.image-item {
		width: 108px;
		border: 1px solid #e8e4dd;
		border-radius: 10px;
		overflow: hidden;
		background: #f8f6f1;
	}

	.image-item img {
		width: 100%;
		height: 108px;
		object-fit: cover;
		display: block;
	}

	.image-actions {
		display: flex;
		flex-direction: column;
		border-top: 1px solid #f0ece4;
		background: #fff;
	}

	.image-default {
		padding: 6px;
		font-size: 0.72rem;
		font-weight: 500;
		color: #5e35b1;
		text-align: center;
		background: #f4f1ea;
	}

	.image-action,
	.image-remove {
		width: 100%;
		padding: 5px 6px;
		border: none;
		background: #fff;
		font: inherit;
		font-size: 0.72rem;
		cursor: pointer;
	}

	.image-action {
		color: #3d3832;
	}

	.image-action:hover {
		background: #f8f6f1;
	}

	.image-remove {
		color: #a5281b;
	}

	.image-remove:hover {
		background: #fbeae7;
	}

	.upload {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		border: 1px dashed #cdc5b8;
		border-radius: 8px;
		font-size: 0.82rem;
		color: #3d3832;
		cursor: pointer;
	}

	.upload input {
		font-size: 0.78rem;
	}

	.form-actions {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		margin-top: 22px;
	}

	.panel-actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.order-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 36px 20px;
		border: 1px dashed #ddd6ca;
		border-radius: 12px;
		text-align: center;
		background: #faf8f4;
	}

	.order-empty h3 {
		margin: 0;
		font-size: 1rem;
		font-weight: 500;
	}

	.order-empty p {
		margin: 0 0 8px;
		max-width: 420px;
	}

	.order-kpis {
		margin: 0 0 16px;
	}

	.order-toolbar {
		align-items: flex-end;
	}

	.order-toolbar .field--inline input[type='date'] {
		max-width: 150px;
	}

	.order-table {
		min-width: 960px;
	}

	.order-table td {
		vertical-align: middle;
	}

	.order-row {
		cursor: pointer;
	}

	.order-row:hover td {
		background: #faf8ff;
	}

	.order-number-cell {
		font-weight: 500;
		color: #221420;
		font-variant-numeric: tabular-nums;
	}

	.order-customer-email {
		display: block;
	}

	.order-badge {
		display: inline-block;
		padding: 3px 9px;
		border-radius: 999px;
		background: #f4f1ea;
		color: #5e35b1;
		font-size: 0.68rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.order-badge--pending {
		background: #fbf1dc;
		color: #8a5a00;
	}

	.order-badge--paid {
		background: #e6f4ec;
		color: #1e7d47;
	}

	.order-badge--fulfilled {
		background: #ece8fa;
		color: #4a2f96;
	}

	.order-badge--refunded {
		background: #e8eef8;
		color: #2d4f8a;
	}

	.order-badge--cancelled {
		background: #fbeae7;
		color: #a5281b;
	}

	.stripe-link {
		color: #5e35b1;
		text-decoration: none;
		font-weight: 500;
	}

	.stripe-link:hover {
		text-decoration: underline;
	}

	.order-text {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.55;
		color: #3d3832;
	}

	.order-notes {
		margin-top: 10px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #f8f6f1;
		font-size: 0.8rem;
	}

	.order-items {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-size: 0.82rem;
	}

	.order-items li {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}

	.order-items a {
		color: #3d3832;
		text-decoration-color: #c9a86a;
	}

	.order-shipping {
		color: #8a8178;
		padding-top: 6px;
		border-top: 1px solid #f0ece4;
	}

	.order-total-row {
		padding-top: 8px;
		border-top: 1px solid #e8e4dd;
		font-weight: 500;
		font-size: 0.9rem;
	}

	.order-stripe-ids {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 0 0 10px;
		font-size: 0.74rem;
		color: #5c554d;
	}

	.order-stripe-ids code {
		font-size: 0.72rem;
		word-break: break-all;
	}

	.order-tracking-field {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 5px;
		margin: 0 0 10px;
	}

	.order-tracking-field input {
		width: 100%;
		box-sizing: border-box;
		padding: 8px 10px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		font: inherit;
		font-size: 0.82rem;
	}

	:global(.order-overlay) {
		position: fixed;
		inset: 0;
		z-index: 1200;
		background: rgba(34, 20, 32, 0.45);
	}

	:global(.order-drawer) {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 1201;
		width: min(480px, 100vw);
		box-sizing: border-box;
		overflow-y: auto;
		padding: 22px;
		background: #fff;
		border-left: 1px solid #e8e4dd;
		box-shadow: -12px 0 32px rgba(40, 32, 20, 0.18);
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	:global(.order-drawer-head) {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 16px;
		border-bottom: 1px solid #ece7df;
	}

	:global(.order-drawer-title) {
		margin: 2px 0 4px;
		font-size: 1.2rem;
		font-weight: 500;
	}

	:global(.order-drawer-head-right) {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	:global(.order-drawer-close) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 30px;
		height: 30px;
		border: 1px solid #e0d9cd;
		border-radius: 8px;
		background: #fff;
		color: #3d3832;
		font-size: 1.1rem;
		line-height: 1;
		cursor: pointer;
	}

	:global(.order-drawer-close:hover) {
		background: #f8f6f1;
	}

	:global(.order-drawer-body) {
		display: flex;
		flex-direction: column;
		gap: 18px;
		padding-top: 16px;
	}

	:global(.order-detail-section h4) {
		margin: 0 0 8px;
		font-size: 0.72rem;
		font-weight: 500;
		color: #8a8178;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	@media (max-width: 760px) {
		.admin {
			padding: 24px 12px 48px;
		}

		.panel {
			padding: 16px;
		}

		.metrics {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.grid-two,
		.form-grid {
			grid-template-columns: 1fr;
		}

		.row {
			grid-template-columns: minmax(70px, 1fr) minmax(0, 1.4fr) 36px;
		}
	}

	.analytics-panel {
		position: relative;
	}

	.analytics-filter-bar {
		position: sticky;
		top: 62px;
		z-index: 30;
		margin: -8px 0 18px;
		padding: 10px 0 12px;
		background: #fff;
		border-bottom: 1px solid #ece7df;
	}

	.filter-row {
		display: flex;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 10px 12px;
	}

	.filter-row + .filter-row {
		margin-top: 8px;
	}

	.preset-group {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.preset-group button {
		padding: 6px 9px;
		border: 1px solid #e1dbd0;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.78rem;
		color: #3d3832;
		cursor: pointer;
	}

	.preset-group button:hover {
		background: #f8f6f1;
	}

	.preset-group button.is-active {
		background: #1d1a16;
		border-color: #1d1a16;
		color: #fff;
	}

	.filter-custom {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
	}

	.filter-chip {
		padding: 3px 7px;
		border-radius: 999px;
		background: #f0ecfa;
		color: #5e35b1;
		font-size: 0.7rem;
		font-weight: 500;
	}

	.check {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.78rem;
		color: #3d3832;
		cursor: pointer;
	}

	.field--inline {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin: 0;
	}

	.field--inline > span {
		font-size: 0.72rem;
		color: #8a8178;
		white-space: nowrap;
	}

	.field--inline input,
	.field--inline select {
		padding: 6px 8px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		background: #fff;
		font: inherit;
		font-size: 0.8rem;
		color: #1d1a16;
		max-width: 190px;
	}

	.filter-range {
		margin-left: auto;
	}

	.loading-status,
	.loading-inline {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin: 0;
		font-size: 0.78rem;
		color: #5e35b1;
	}

	.spinner {
		width: 12px;
		height: 12px;
		border: 2px solid #d9d0f4;
		border-top-color: #5e35b1;
		border-radius: 50%;
		animation: admin-spin 0.7s linear infinite;
		flex: 0 0 auto;
	}

	@keyframes admin-spin {
		to {
			transform: rotate(360deg);
		}
	}

	.analytics-results {
		transition: opacity 120ms ease;
	}

	.analytics-results.is-loading,
	.events-card.is-loading {
		opacity: 0.55;
	}

	.button--small {
		padding: 5px 9px;
		font-size: 0.76rem;
	}

	.metrics + .dash-section {
		margin-top: 18px;
	}

	.metrics--compact {
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		margin-top: 16px;
	}

	.metric-value--small {
		font-size: 1.15rem;
	}

	.metric-delta {
		font-size: 0.72rem;
		color: #1e7d47;
	}

	.metric-delta.is-down {
		color: #a5281b;
	}

	.dash-section {
		margin-top: 16px;
		border-top: 1px solid #ece7df;
		padding-top: 4px;
	}

	.dash-section > summary {
		display: flex;
		align-items: baseline;
		gap: 10px;
		flex-wrap: wrap;
		padding: 12px 2px;
		cursor: pointer;
		list-style: none;
	}

	.dash-section > summary::-webkit-details-marker {
		display: none;
	}

	.dash-section > summary::after {
		content: '▾';
		margin-left: auto;
		color: #8a8178;
		font-size: 0.8rem;
		transition: transform 120ms ease;
	}

	.dash-section[open] > summary::after {
		transform: rotate(180deg);
	}

	.dash-section > summary h3 {
		margin: 0;
		font-size: 1rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.dash-section-body {
		padding-bottom: 8px;
	}

	.card-sub {
		margin: 4px 0 8px;
	}

	.chart-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
	}

	.chart-head h3 {
		margin: 0;
	}

	.metric-toggle {
		display: inline-flex;
		gap: 3px;
		padding: 3px;
		border-radius: 8px;
		background: #f4f1ea;
	}

	.metric-toggle button {
		padding: 5px 8px;
		border: none;
		border-radius: 6px;
		background: transparent;
		font: inherit;
		font-size: 0.74rem;
		color: #5c5348;
		cursor: pointer;
	}

	.metric-toggle button.is-active {
		background: #fff;
		color: #1d1a16;
		box-shadow: 0 1px 3px rgba(40, 32, 20, 0.12);
	}

	.chart-shell {
		display: flex;
		gap: 8px;
		margin-top: 10px;
	}

	.chart-y {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: flex-end;
		height: 180px;
		padding: 20px 0 4px;
		box-sizing: border-box;
		font-size: 0.64rem;
		color: #8a8178;
		font-variant-numeric: tabular-nums;
	}

	.chart-scroll {
		flex: 1 1 auto;
		min-width: 0;
		overflow-x: auto;
	}

	.funnel-card {
		margin-top: 0;
	}

	.funnel-row {
		display: grid;
		grid-template-columns: minmax(90px, 0.8fr) minmax(0, 2fr) 110px 76px;
		align-items: center;
		gap: 10px;
		margin-top: 8px;
		font-size: 0.82rem;
	}

	.funnel-bar-wrap {
		height: 12px;
		border-radius: 999px;
		background: #f4f1ea;
		overflow: hidden;
	}

	.funnel-bar {
		height: 100%;
		border-radius: 999px;
		background: #5e35b1;
	}

	.funnel-step {
		text-align: right;
	}

	.events-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
	}

	.events-head h3 {
		margin: 0 0 3px;
	}

	.events-head .muted {
		margin: 0;
	}

	.events-controls {
		display: flex;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 10px;
		margin: 12px 0;
	}

	.events-search {
		display: flex;
		align-items: center;
		gap: 6px;
		flex: 1 1 240px;
		min-width: 200px;
	}

	.events-search input {
		flex: 1 1 auto;
		min-width: 0;
		padding: 7px 9px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		font: inherit;
		font-size: 0.82rem;
	}

	.pagination {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		margin-top: 12px;
	}

	@media (max-width: 720px) {
		.analytics-filter-bar {
			position: static;
		}

		.funnel-row {
			grid-template-columns: minmax(80px, 0.8fr) minmax(0, 1.4fr) 96px;
		}

		.funnel-step {
			display: none;
		}

		.row {
			grid-template-columns: minmax(80px, 1.1fr) minmax(0, 1.4fr) 82px;
		}
	}
	.charts-table-wrap {
		overflow-x: auto;
	}
	.charts-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.82rem;
	}
	.charts-table th,
	.charts-table td {
		padding: 8px 10px;
		border-bottom: 1px solid #e4d9c5;
		text-align: left;
		vertical-align: top;
	}
	.charts-table th {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #6f665b;
	}
	.chart-summary {
		margin: 8px 0 0;
		max-width: 420px;
		white-space: pre-wrap;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.74rem;
		line-height: 1.5;
		color: #3d3832;
	}
</style>
