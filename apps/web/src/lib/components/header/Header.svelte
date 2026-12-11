<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { get } from 'svelte/store';

	import type { SourceItem } from '$lib/types/sources';
	import { bodymapSource, DEFAULT_SOURCE } from '$lib/stores/bodymap';
	import { SOURCE_IDS, SOURCE_META, type SourceId } from '$lib/constants/sources';
	import { fetchSources, getSelectedSource, setSourceInUrl } from './header.logic';
	import './header.styles.css';

	const sourceIds = new Set<string>(SOURCE_IDS);

	// Seed the dropdown from the shared source registry so every source
	// (including ones not yet in the deployed API) is listed immediately.
	// The runtime fetch below replaces it with authoritative labels/regions.
	const sharedSources: SourceItem[] = Object.entries(SOURCE_META).map(([id, meta]) => ({
		id,
		label: meta.label,
		regions: meta.regions
	}));

	let sources: SourceItem[] = sharedSources;

	$: selected = getSelectedSource($page.url);

	// Keep the map in sync with ?source=. Client-only: the store is a
	// module singleton, so mutating it during SSR would leak between requests.
	$: if (browser) {
		bodymapSource.set(sourceIds.has(selected) ? (selected as SourceId) : DEFAULT_SOURCE);
	}

	onMount(async () => {
		try {
			const json = await fetchSources();
			if (json.sources?.length) sources = json.sources;
		} catch {
			// Keep the shared registry as the fallback list.
		}
	});

	function onChange(e: Event) {
		const source = (e.target as HTMLSelectElement).value;
		setSourceInUrl(get(page), source);
	}
</script>

<header class="header site-header">
	<div class="left">
		<a href="/" class="logo">
			<img src="img/i-exist.jpg" alt="I Exist Logo" />
		</a>
	</div>

    <nav class="center">
		<a href="/front">Front</a>
		<a href="/back">Back</a>
	</nav>

	<div class="controls right">
		<div class="label">Knowledge set</div>

		<select class="select" on:change={onChange} bind:value={selected}>
			<option value="" disabled>Select…</option>
			{#each sources as s}
				<option value={s.id}>{s.label}</option>
			{/each}
		</select>
	</div>
</header>
