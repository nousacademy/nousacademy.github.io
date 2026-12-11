<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { get } from 'svelte/store';

	import type { SourceItem } from '$lib/types/sources';
	import { SOURCE_META } from '$lib/constants/sources';
	import { fetchSources, getRegion, getSelectedSource, setSourceInUrl } from './header.logic';

	// Seed from the shared registry, refresh from the API.
	const sharedSources: SourceItem[] = Object.entries(SOURCE_META).map(([id, meta]) => ({
		id,
		label: meta.label,
		regions: meta.regions
	}));

	let sources: SourceItem[] = sharedSources;
	let selected = '';

	// searchParams is unavailable during prerendering; read it on the client.
	$: if (browser) selected = getSelectedSource($page.url);
	$: region = getRegion($page.url.pathname);
	// Only offer sources that declare the current view.
	$: visibleSources = sources.filter((s) => s.regions?.includes(region));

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

<div class="source-control">
	<label class="source-label" for="source-select">Knowledge set</label>
	{#if visibleSources.length === 0}
		<select id="source-select" class="source-select" disabled aria-label="Knowledge set">
			<option>No knowledge sets for this view</option>
		</select>
	{:else}
		<select id="source-select" class="source-select" on:change={onChange} bind:value={selected}>
			<option value="" disabled>Select…</option>
			{#each visibleSources as s}
				<option value={s.id}>{s.label}</option>
			{/each}
		</select>
	{/if}
</div>
