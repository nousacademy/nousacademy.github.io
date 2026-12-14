<script lang="ts">
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import { applyAnalyticsUrlParam, escort } from '$lib/analytics';

	import '$lib/styles/bodymap.css';
	import Header from '$lib/components/header/Header.svelte';
	import Sidebar from '$lib/components/sidebar/Sidebar.svelte';
	import CartWidget from '$lib/components/store/CartWidget.svelte';
	import { bodymapSource, DEFAULT_SOURCE } from '$lib/stores/bodymap';
	import { SOURCE_IDS, type SourceId } from '$lib/constants/sources';

	let { children } = $props();

	const sourceIds = new Set<string>(SOURCE_IDS);

	afterNavigate(({ to }) => {
		if (!to) return;
		applyAnalyticsUrlParam(to.url.searchParams.get('analytics'));
		escort('pageview', { path: to.url.pathname });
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
</svelte:head>

<div class="app-shell">
	<Header />

	<main class="site-main">
		{@render children()}
	</main>

	<footer class="site-footer">
		<small>
			© {new Date().getFullYear()} Nous Academy · An atlas of symbolic anatomy
		</small>
		<span class="footer-sep" aria-hidden="true">·</span>
		<a class="footer-link" href="/refund-policy">Refund &amp; Return Policy</a>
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
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 2px 10px;
		border-top: 1px solid #eee;
	}

	.footer-sep {
		color: #b7afa3;
	}

	.footer-link {
		font-size: 0.82rem;
		color: #6f6860;
		text-decoration: none;
	}

	.footer-link:hover,
	.footer-link:focus-visible {
		color: #5e35b1;
		text-decoration: underline;
		outline: none;
	}
</style>
