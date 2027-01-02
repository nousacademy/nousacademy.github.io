<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import {
		applyAnalyticsUrlParam,
		captureAttribution,
		escort,
		destroyHeartbeat,
		destroyEngagementTracking,
		externalReferrerHost,
		externalReferrerUrl,
		initButtonClickTracking,
		initEngagementTracking,
		initHeartbeat,
		recordHeartbeatActivity,
		startEngagementView,
		type AnalyticsProps
	} from '$lib/analytics';

	import '$lib/styles/bodymap.css';
	import Header from '$lib/components/header/Header.svelte';
	import Sidebar from '$lib/components/sidebar/Sidebar.svelte';
	import CartWidget from '$lib/components/store/CartWidget.svelte';
	import { initCart } from '$lib/store/cart';
	import { initCartAbandonmentTracking } from '$lib/store/cartTracking';
	import { bodymapSource, DEFAULT_SOURCE } from '$lib/stores/bodymap';
	import { SOURCE_IDS, type SourceId } from '$lib/constants/sources';
	import {
		DEFAULT_DESCRIPTION,
		SITE_NAME,
		SITE_URL,
		absoluteAssetUrl,
		INSTAGRAM_URL
	} from '$lib/seo';

	let { children } = $props();

	const sourceIds = new Set<string>(SOURCE_IDS);
	const organizationJsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: SITE_NAME,
		url: SITE_URL,
		logo: absoluteAssetUrl('/img/main/i-exist.jpg'),
		description: DEFAULT_DESCRIPTION,
		sameAs: [INSTAGRAM_URL]
	}).replace(/</g, '\\u003c');

	onMount(() => {
		initCart();
		initCartAbandonmentTracking();
		initButtonClickTracking();
		initHeartbeat();
		initEngagementTracking();
	});

	onDestroy(() => {
		destroyHeartbeat();
		destroyEngagementTracking();
	});

	afterNavigate(({ from, to }) => {
		if (!to) return;
		applyAnalyticsUrlParam(to.url.searchParams.get('analytics'));
		startEngagementView(to.url.pathname);
		if (to.url.pathname === '/admin' || to.url.pathname.startsWith('/admin/')) return;
		captureAttribution();
		recordHeartbeatActivity();
		const props: AnalyticsProps = { path: to.url.pathname };
		const source = to.url.searchParams.get('source');
		if (source && sourceIds.has(source)) props.source_id = source;
		if (!from) {
			const referrerHost = externalReferrerHost();
			if (referrerHost) props.referrer_host = referrerHost;
			const referrerUrl = externalReferrerUrl();
			if (referrerUrl) props.referrer_url = referrerUrl;
		}
		escort('pageview', props);
	});

	// Keep the map in sync with ?source= for every route. Effects never run
	// during SSR, so the module-singleton store can't leak between requests.
	$effect(() => {
		const selected = $page.url.searchParams.get('source') ?? '';
		bodymapSource.set(sourceIds.has(selected) ? (selected as SourceId) : DEFAULT_SOURCE);
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.ico" sizes="48x48" />
	<link rel="icon" type="image/png" href="/favicon-32.png" sizes="32x32" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" />
	<link
		href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap"
		rel="stylesheet"
	/>
	<meta name="theme-color" content="#221420" />
	<meta name="google-site-verification" content="DKpy3KxuIomBYURMKpZUR9fBgyQ2SEbjVtQnwKIZi0U" />
	<meta name="msvalidate.01" content="1035A3F0C9758A5ED6F0D442A8E199AD" />
	{@html `<script type="application/ld+json">${organizationJsonLd}</script>`}
</svelte:head>

<div class="app-shell">
	<a class="skip-link" href="#main-content">Skip to main content</a>
	<Header />

	<main
		id="main-content"
		tabindex="-1"
		class="site-main"
		class:site-main--home={$page.url.pathname === '/'}
	>
		{@render children()}
	</main>

	<footer class="site-footer">
		<nav class="footer-nav" aria-label="Footer">
			<a href="/">Home</a>
			<a href="/how-to-read">How to Read</a>
			<a href="/about">About</a>
			<a href="/about#data">Data</a>
			<a href="/contact">Contact</a>
			<a href="/careers">Careers</a>
			<a href="/shipping">Shipping</a>
			<a href="/privacy">Privacy</a>
			<a href="/terms">Terms</a>
			<a href="/refund-policy">Refund &amp; Return Policy</a>
		</nav>
		<small>
			© {new Date().getFullYear()} Nous Academy · An atlas of symbolic anatomy
		</small>
	</footer>

	<Sidebar />
	<CartWidget />
</div>

<style>
	:global(:root) {
		--focus-ring: #7a5c28;
		--focus-ring-dark: #c9a86a;
	}

	:global(body) {
		margin: 0;
		background: #f6f0e4;
	}

	:global(*:focus-visible) {
		outline: 2px solid var(--focus-ring) !important;
		outline-offset: 2px !important;
	}

	:global(.site-header *:focus-visible),
	:global(.hero-copy *:focus-visible),
	:global(.drawer *:focus-visible),
	:global(.drawer-close:focus-visible) {
		outline-color: var(--focus-ring-dark) !important;
	}

	.skip-link {
		position: fixed;
		top: 8px;
		left: 8px;
		z-index: 300;
		padding: 10px 16px;
		border-radius: 999px;
		background: #fffdf8;
		color: #221420;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			sans-serif;
		font-size: 0.9rem;
		font-weight: 600;
		text-decoration: none;
		box-shadow: 0 6px 20px rgba(34, 20, 32, 0.25);
		transform: translateY(-200%);
	}

	.skip-link:focus,
	.skip-link:focus-visible {
		transform: translateY(0);
	}

	.site-main:focus {
		outline: none !important;
	}

	.app-shell {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	.site-main {
		flex: 1;
		min-height: calc(100vh - 96px);
		padding-top: 56px;
		box-sizing: border-box;
	}

	.site-main--home {
		padding-top: 0;
	}

	.site-footer {
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		font-size: 0.875rem; /* MUI default-ish */
		min-height: 40px;
		padding: 8px 12px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		text-align: center;
		border-top: 1px solid #d8cfc0;
		color: #3d3832;
		background: #f6f0e4;
	}

	.footer-nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 6px 18px;
	}

	.footer-nav a {
		font-size: 0.8rem;
		color: #3d3832;
		text-decoration: none;
	}

	.site-footer small {
		color: #4a443c;
	}

	.footer-nav a:hover,
	.footer-nav a:focus-visible {
		color: #7a5c28;
		text-decoration: underline;
	}
</style>
