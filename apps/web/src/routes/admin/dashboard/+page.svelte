<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { clearAdminToken, getAdminToken } from '$lib/admin/auth';
	import {
		AdminApiError,
		adminCreateProduct,
		adminDeleteImage,
		adminDeleteProduct,
		adminListOrders,
		adminListProducts,
		adminSetDefaultImage,
		adminUpdateProduct,
		adminUploadImage,
		fetchRecentEvents,
		fetchSummary,
		fetchVisitorEvents,
		type AnalyticsEventRow,
		type AnalyticsSummary
	} from '$lib/admin/api';
	import { formatPrice, resolveImageUrl } from '$lib/store/api';
	import type { Order, Product, ProductImage, StorySection } from '$lib/store/types';

	const MAX_IMAGE_BYTES = 1_200_000;
	const SEEN_ORDERS_KEY = 'nous_admin_seen_orders_v1';
	const ORDERS_POLL_MS = 15_000;

	let authed = false;
	let tab: 'overview' | 'products' | 'orders' = 'overview';

	// Overview
	let days: number | null = 30;
	let summary: AnalyticsSummary | null = null;
	let events: AnalyticsEventRow[] = [];
	let analyticsLoading = false;
	let analyticsError = '';

	// Products
	let products: Product[] = [];
	let productsLoading = false;
	let productsError = '';
	let saveMessage = '';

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
	let ordersPoll: ReturnType<typeof setInterval> | null = null;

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

	function formatDevice(device: string): string {
		if (device === 'mobile') return 'Mobile (<768px)';
		if (device === 'desktop') return 'Desktop (≥768px)';
		return 'Unknown';
	}

	onMount(() => {
		if (!getAdminToken()) {
			goto('/admin', { replaceState: true });
			return;
		}
		authed = true;
		void loadAnalytics();
		void loadProducts();
		void loadOrders();
		ordersPoll = setInterval(() => {
			if (!document.hidden) void loadOrders({ silent: true });
		}, ORDERS_POLL_MS);
	});

	onDestroy(() => {
		if (ordersPoll) clearInterval(ordersPoll);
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

	async function loadAnalytics() {
		analyticsLoading = true;
		analyticsError = '';
		try {
			const [nextSummary, nextEvents] = await Promise.all([
				fetchSummary(days),
				fetchRecentEvents(25)
			]);
			summary = nextSummary;
			events = nextEvents;
		} catch (err) {
			analyticsError = errorMessage(err);
		} finally {
			analyticsLoading = false;
		}
	}

	function changeDays(event: Event) {
		const value = (event.target as HTMLSelectElement).value;
		days = value === 'all' ? null : Number(value);
		void loadAnalytics();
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
			products = await adminListProducts();
		} catch (err) {
			handleAdminError(err, (message) => (productsError = message));
		} finally {
			productsLoading = false;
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

	function selectTab(nextTab: 'overview' | 'products' | 'orders') {
		tab = nextTab;
		if (nextTab === 'orders') {
			markOrdersSeen();
			void loadOrders({ silent: true });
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
				variants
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
				saveMessage = 'Product created. You can now upload images.';
			} else {
				const updated = await adminUpdateProduct(editingSlug, payload);
				products = products.map((product) => (product.slug === updated.slug ? updated : product));
				fImages = updated.images;
				fVariants = variantsToForm(updated.variants);
				fPrice = priceToInput(updated.priceCents);
				fSalePrice = updated.salePriceCents !== null ? priceToInput(updated.salePriceCents) : '';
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
		if (event.utm_source || event.utm_medium || event.utm_campaign) {
			parts.push(
				[event.utm_source ?? '—', event.utm_medium ?? '—', event.utm_campaign ?? '—'].join(' / ')
			);
		}
		if (event.landing_page) parts.push(`landing ${event.landing_page}`);
		return parts.join(' · ') || '—';
	}

	function formatTs(ts: string): string {
		const date = new Date(ts);
		return Number.isNaN(date.getTime()) ? ts : date.toLocaleString();
	}

	function formatClock(ts: string): string {
		const date = new Date(ts);
		return Number.isNaN(date.getTime())
			? ts
			: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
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
		</div>

		{#if tab === 'overview'}
			<div class="panel">
				<div class="panel-head">
					<h2>Visits</h2>
					<div class="window">
						<label for="analytics-window">Window</label>
						<select
							id="analytics-window"
							value={days === null ? 'all' : String(days)}
							on:change={changeDays}
						>
							<option value="7">Last 7 days</option>
							<option value="30">Last 30 days</option>
							<option value="90">Last 90 days</option>
							<option value="all">All time</option>
						</select>
					</div>
				</div>

				{#if analyticsError}
					<p class="error" role="alert">{analyticsError}</p>
				{/if}

				{#if summary}
					<div class="metrics">
						<div class="metric">
							<span class="metric-label">Events</span>
							<span class="metric-value">{summary.total}</span>
						</div>
						<div class="metric">
							<span class="metric-label">Unique visitors</span>
							<span class="metric-value">{summary.uniqueVisitors}</span>
						</div>
						<div class="metric">
							<span class="metric-label">Sessions</span>
							<span class="metric-value">{summary.sessions}</span>
						</div>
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
						<div class="metric">
							<span class="metric-label">Node views</span>
							<span class="metric-value">{nodeViews}</span>
						</div>
						<div class="metric">
							<span class="metric-label">Avg session</span>
							<span class="metric-value">{formatDuration(summary.avgSessionDurationMs ?? 0)}</span>
						</div>
						<div class="metric">
							<span class="metric-label">Pages / session</span>
							<span class="metric-value">{(summary.avgPagesPerSession ?? 0).toFixed(1)}</span>
						</div>
					</div>
					<p class="muted small">
						New visitors {summary.newVsReturning.new} · Returning {summary.newVsReturning.returning}
					</p>

					<div class="card chart-card">
						<h3>Events per day</h3>
						{#if summary.byDay.length}
							<div class="chart" role="img" aria-label="Events per day">
								{#each summary.byDay as day (day.day)}
									<div class="bar-wrap" title={`${day.day}: ${day.count}`}>
										<div
											class="bar"
											style={`height:${Math.max(2, Math.round((day.count / maxDay) * 100))}%`}
										></div>
									</div>
								{/each}
							</div>
							<div class="chart-axis">
								<span>{summary.byDay[0].day}</span>
								<span>{summary.byDay[summary.byDay.length - 1].day}</span>
							</div>
						{:else}
							<p class="muted">No visits in this window yet.</p>
						{/if}
					</div>

					<div class="grid-two">
						<div class="card chart-card">
							<h3>Events by type</h3>
							{#if summary.byEvent.length}
								{#each summary.byEvent as item (item.event)}
									<div class="row">
										<span class="row-label">{item.event}</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxEvent) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No events yet.</p>
							{/if}
						</div>

						<div class="card chart-card">
							<h3>Top products</h3>
							{#if summary.byProduct.length}
								{#each summary.byProduct as item (item.product_slug)}
									<div class="row">
										<span class="row-label">
											<a href={`/store/${item.product_slug}`}>{item.product_slug}</a>
										</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxProduct) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No product views yet.</p>
							{/if}
						</div>
					</div>

					<div class="grid-two">
						<div class="card chart-card">
							<h3>Top pages</h3>
							{#if summary.byPath.length}
								{#each summary.byPath.slice(0, 10) as item (item.path)}
									<div class="row">
										<span class="row-label">{item.path}</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxPath) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No page views yet.</p>
							{/if}
						</div>

						<div class="card chart-card">
							<h3>Countries</h3>
							{#if summary.byCountry.length}
								{#each summary.byCountry as item}
									<div class="row">
										<span class="row-label">{item.country ?? 'Unknown'}</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxCountry) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No locations yet.</p>
							{/if}
						</div>
					</div>

					<div class="grid-two">
						<div class="card chart-card">
							<h3>Button clicks <span class="muted small">{buttonClicks}</span></h3>
							{#if summary.byButton?.length}
								{#each summary.byButton as item (item.button)}
									<div class="row">
										<span class="row-label" title={item.button}>{item.button}</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxButton) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No button clicks yet.</p>
							{/if}
						</div>

						<div class="card chart-card">
							<h3>Device &amp; viewport</h3>
							<h4 class="chart-subhead">Device</h4>
							{#if summary.byDevice?.length}
								{#each summary.byDevice as item (item.device)}
									<div class="row">
										<span class="row-label">{formatDevice(item.device)}</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxDevice) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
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
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No viewport widths yet.</p>
							{/if}
						</div>
					</div>

					<div class="card chart-card">
						<h3>Top nodes <span class="muted small">{nodeViews}</span></h3>
						{#if summary.byEntity?.length}
							{#each summary.byEntity as item (`${item.source_id ?? ''}:${item.entity_id}`)}
								<div class="row">
									<span
										class="row-label"
										title={`${item.entity_title ?? item.entity_id} — ${item.entity_type ?? 'entity'} · ${item.entity_id} · ${item.source_id ?? 'unknown source'}`}
									>
										{item.entity_title ?? item.entity_id}
										<span class="muted small">· {item.source_id ?? '—'} · {item.entity_id}</span>
									</span>
									<div class="row-bar">
										<div
											style={`width:${Math.max(2, Math.round((item.count / maxEntity) * 100))}%`}
										></div>
									</div>
									<span class="row-count">{item.count}</span>
								</div>
							{/each}
						{:else}
							<p class="muted">No node views yet.</p>
						{/if}
					</div>

					<div class="grid-two">
						<div class="card chart-card">
							<h3>Campaigns (UTM)</h3>
							{#if summary.byUtm?.length}
								{#each summary.byUtm as item (`${item.utm_source ?? ''}:${item.utm_medium ?? ''}:${item.utm_campaign ?? ''}`)}
									<div class="row">
										<span
											class="row-label"
											title={`${item.utm_source ?? '—'} / ${item.utm_medium ?? '—'} / ${item.utm_campaign ?? '—'}`}
										>
											{item.utm_source ?? '—'}
											<span class="muted small">
												· {item.utm_medium ?? '—'} · {item.utm_campaign ?? '—'}
											</span>
										</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxUtm) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No UTM traffic yet.</p>
							{/if}
						</div>

						<div class="card chart-card">
							<h3>Landing pages</h3>
							{#if summary.byLanding?.length}
								{#each summary.byLanding as item (item.landing_page)}
									<div class="row">
										<span class="row-label" title={item.landing_page}>{item.landing_page}</span>
										<div class="row-bar">
											<div
												style={`width:${Math.max(2, Math.round((item.count / maxLanding) * 100))}%`}
											></div>
										</div>
										<span class="row-count">{item.count}</span>
									</div>
								{/each}
							{:else}
								<p class="muted">No landing page data yet.</p>
							{/if}
						</div>
					</div>

					<div class="card chart-card">
						<h3>Referrers</h3>
						{#if summary.byReferrer?.length}
							{#each summary.byReferrer as item (item.referrer_host)}
								<div class="row">
									<span class="row-label">{item.referrer_host}</span>
									<div class="row-bar">
										<div
											style={`width:${Math.max(2, Math.round((item.count / maxReferrer) * 100))}%`}
										></div>
									</div>
									<span class="row-count">{item.count}</span>
								</div>
							{/each}
						{:else}
							<p class="muted">No external referrers yet.</p>
						{/if}
					</div>

					<div class="card" id="visitor-flow">
						<div class="journey-head">
							<div>
								<h3>Visitor flow</h3>
								<p class="muted small">
									Time spent on each page between consecutive pageviews, with nodes clicked on each
									page, grouped by session.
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
												{formatTs(session.startTs)} → {formatClock(session.endTs)} · {session.stops
													.length}
												page{session.stops.length === 1 ? '' : 's'}{#if session.nodeClickCount}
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
													<span class="journey-clock">{formatClock(stop.ts)}</span>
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

					<div class="card">
						<h3>Recent events</h3>
						{#if events.length}
							<div class="table-wrap">
								<table>
									<thead>
										<tr>
											<th>Time</th>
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
												<td>{formatTs(event.ts)}</td>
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
												<td title={event.referrer_url ?? undefined}>{event.referrer_host ?? '—'}</td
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
						{:else}
							<p class="muted">No events recorded yet.</p>
						{/if}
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

				{#if products.length}
					<ul class="product-list">
						{#each products as product (product.slug)}
							<li class="product-row">
								<div class="product-thumb">
									{#if product.images[0]}
										<img src={resolveImageUrl(product.images[0].url)} alt="" />
									{:else}
										<span>No image</span>
									{/if}
								</div>
								<div class="product-meta">
									<strong>{product.name}</strong>
									<span class="muted small">
										/store/{product.slug} · {priceLabel(product)}{#if product.variants.length}
											· {product.variants.length} size{product.variants.length === 1
												? ''
												: 's'}{/if}
									</span>
								</div>
								<button
									class="button button--ghost"
									type="button"
									on:click={() => startEdit(product)}
								>
									Edit
								</button>
							</li>
						{/each}
					</ul>
				{:else if !productsLoading}
					<p class="muted">No products yet.</p>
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
		{:else}
			<div class="panel">
				<div class="panel-head">
					<h2>Orders</h2>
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

				{#if ordersError}
					<p class="error" role="alert">{ordersError}</p>
				{/if}

				{#if ordersLoading && orders.length === 0}
					<p class="muted">Loading orders…</p>
				{:else if orders.length === 0}
					<p class="muted">No orders yet.</p>
				{:else}
					<ul class="order-list">
						{#each orders as order (order.id)}
							<li class="order-card">
								<div class="order-card-head">
									<div>
										<strong>{order.orderNumber}</strong>
										<span class="muted small"> · {formatTs(order.createdAt)}</span>
									</div>
									<div class="order-card-right">
										<span class="order-status">{order.status}</span>
										<strong>{formatPrice(order.totalCents)}</strong>
									</div>
								</div>

								<div class="order-grid">
									<div>
										<h4>Customer</h4>
										<p class="order-text">
											{order.customer.name}<br />
											{order.customer.email}
											{#if order.customer.phone}<br />{order.customer.phone}{/if}
										</p>
									</div>
									<div>
										<h4>Ship to</h4>
										<p class="order-text">
											{order.customer.addressLine1}<br />
											{#if order.customer.addressLine2}
												{order.customer.addressLine2}<br />
											{/if}
											{order.customer.city}{#if order.customer.region}, {order.customer.region}{/if}
											{order.customer.postalCode}<br />
											{order.customer.country}
										</p>
									</div>
									{#if order.notes}
										<div>
											<h4>Notes</h4>
											<p class="order-text">{order.notes}</p>
										</div>
									{/if}
								</div>

								<ul class="order-items">
									{#each order.items as item (item.id)}
										<li>
											<span>
												{item.quantity} × {item.name}{item.variantLabel
													? ` (${item.variantLabel})`
													: ''}
											</span>
											<span>{formatPrice(item.lineTotalCents)}</span>
										</li>
									{/each}
									{#if order.shippingCents > 0 || order.shippingService}
										<li class="order-shipping">
											<span>
												{order.shippingService ? `Shipping — ${order.shippingService}` : 'Shipping'}
											</span>
											<span>{formatPrice(order.shippingCents)}</span>
										</li>
									{/if}
								</ul>
							</li>
						{/each}
					</ul>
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

	.window {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.8rem;
		color: #8a8178;
	}

	.window select {
		padding: 6px 8px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		background: #fff;
		font: inherit;
		font-size: 0.85rem;
		color: #1d1a16;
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
		height: 150px;
		padding: 8px 4px 0;
		background: #f8f6f1;
		border-radius: 8px;
		overflow: hidden;
	}

	.bar-wrap {
		flex: 1 1 0;
		min-width: 2px;
		height: 100%;
		display: flex;
		align-items: flex-end;
	}

	.bar {
		width: 100%;
		background: #5e35b1;
		border-radius: 2px 2px 0 0;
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
		grid-template-columns: minmax(90px, 1.1fr) minmax(0, 2fr) 44px;
		align-items: center;
		gap: 10px;
		margin-top: 8px;
		font-size: 0.82rem;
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

	.product-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.product-row {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 10px;
		border: 1px solid #e8e4dd;
		border-radius: 12px;
	}

	.product-thumb {
		width: 56px;
		height: 56px;
		flex: 0 0 auto;
		border-radius: 8px;
		overflow: hidden;
		background: #f4f1ea;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.65rem;
		color: #8a8178;
	}

	.product-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.product-meta {
		display: flex;
		flex-direction: column;
		gap: 3px;
		flex: 1;
		min-width: 0;
	}

	.product-meta strong {
		font-weight: 500;
		font-size: 0.95rem;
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

	.order-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.order-card {
		padding: 16px;
		border: 1px solid #e8e4dd;
		border-radius: 12px;
	}

	.order-card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
	}

	.order-card-right {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.order-status {
		padding: 3px 9px;
		border-radius: 999px;
		background: #f4f1ea;
		color: #5e35b1;
		font-size: 0.72rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.order-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 16px;
		margin-top: 16px;
	}

	.order-grid h4 {
		margin: 0 0 6px;
		font-size: 0.75rem;
		font-weight: 500;
		color: #8a8178;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.order-text {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.55;
		color: #3d3832;
	}

	.order-items {
		list-style: none;
		margin: 16px 0 0;
		padding: 12px 0 0;
		border-top: 1px solid #f0ece4;
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-size: 0.85rem;
	}

	.order-items li {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}

	.order-shipping {
		color: #8a8178;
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
</style>
