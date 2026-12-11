<script lang="ts">
	import { page } from '$app/stores';

	import favicon from '$lib/assets/favicon.svg';
	import '$lib/styles/bodymap.css';
	import Header from '$lib/components/header/Header.svelte';
	import Sidebar from '$lib/components/sidebar/Sidebar.svelte';
	import { bodymapSource, DEFAULT_SOURCE } from '$lib/stores/bodymap';
	import { SOURCE_IDS, type SourceId } from '$lib/constants/sources';

	let { children } = $props();

	const sourceIds = new Set<string>(SOURCE_IDS);

	// Keep the map in sync with ?source= for every route. Effects never run
	// during SSR, so the module-singleton store can't leak between requests.
	$effect(() => {
		const selected = $page.url.searchParams.get('source') ?? '';
		bodymapSource.set(sourceIds.has(selected) ? (selected as SourceId) : DEFAULT_SOURCE);
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" />
	<link
		href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="app-shell">
	<Sidebar />

	<div class="app-column">
		<Header />

		<main class="site-main">
			{@render children()}
		</main>

		<footer class="site-footer">
			<small>
				© {new Date().getFullYear()} Nous Academy · An atlas of symbolic anatomy
			</small>
		</footer>
	</div>
</div>

<style>
	.app-shell {
		--sidebar-width: 260px;
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		min-height: 100vh;
	}

	.app-column {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 100vh;
	}

	.site-main {
		flex: 1;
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
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-top: 1px solid #eee;
	}

	@media (max-width: 900px) {
		.app-shell {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
