<script lang="ts">
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import { applyAnalyticsUrlParam, escort, externalReferrerHost } from '$lib/analytics';

	import '$lib/styles/bodymap.css';
	import Header from '$lib/components/header/Header.svelte';
	import Sidebar from '$lib/components/sidebar/Sidebar.svelte';
	import CartWidget from '$lib/components/store/CartWidget.svelte';
	import { bodymapSource, DEFAULT_SOURCE } from '$lib/stores/bodymap';
	import { SOURCE_IDS, type SourceId } from '$lib/constants/sources';
	import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, absoluteAssetUrl } from '$lib/seo';

	let { children } = $props();

	const sourceIds = new Set<string>(SOURCE_IDS);
	const organizationJsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: SITE_NAME,
		url: SITE_URL,
		logo: absoluteAssetUrl('/img/i-exist.jpg'),
		description: DEFAULT_DESCRIPTION
	}).replace(/</g, '\\u003c');

	afterNavigate(({ from, to }) => {
		if (!to) return;
		applyAnalyticsUrlParam(to.url.searchParams.get('analytics'));
		const props: { path: string; referrer_host?: string } = { path: to.url.pathname };
		if (!from) {
			const referrerHost = externalReferrerHost();
			if (referrerHost) props.referrer_host = referrerHost;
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
	<meta name="theme-color" content="#1d1a16" />
	{@html `<script type="application/ld+json">${organizationJsonLd}</script>`}
</svelte:head>

<div class="app-shell">
	<Header />

	<main class="site-main">
		{@render children()}
	</main>

	<footer class="site-footer">
		<nav class="footer-nav" aria-label="Footer">
			<a href="/">Home</a>
			<a href="/contact">Contact</a>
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
	:global(body) {
		margin: 0;
	}

	.app-shell {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	.site-main {
		flex: 1;
		min-height: calc(100vh - 96px);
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
		gap: 2px;
		text-align: center;
		border-top: 1px solid #eee;
	}

	.footer-nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 2px 14px;
	}

	.footer-nav a {
		font-size: 0.8rem;
		color: #6f6860;
		text-decoration: none;
	}

	.footer-nav a:hover,
	.footer-nav a:focus-visible {
		color: #5e35b1;
		text-decoration: underline;
		outline: none;
	}
</style>
