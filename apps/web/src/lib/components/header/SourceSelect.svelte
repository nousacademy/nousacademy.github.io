<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { get } from 'svelte/store';

	import type { SourceItem } from '$lib/types/sources';
	import { SOURCE_META } from '$lib/constants/sources';
	import { DEFAULT_SOURCE } from '$lib/stores/bodymap';
	import { fetchSources, getRegion, getSelectedSource, setSourceInUrl } from './header.logic';
	import { escort } from '$lib/analytics';

	// Seed from the shared registry, refresh from the API.
	const sharedSources: SourceItem[] = Object.entries(SOURCE_META).map(([id, meta]) => ({
		id,
		label: meta.label,
		regions: meta.regions
	}));

	let sources: SourceItem[] = sharedSources;
	let selected = '';

	$: region = getRegion($page.url.pathname);
	// Only offer sources that declare the current view.
	$: visibleSources = sources.filter((s) => s.regions?.includes(region));
	// searchParams is unavailable during prerendering; read it on the client.
	// Fall back to the preselected default source when no valid ?source is present.
	$: if (browser) {
		const raw = getSelectedSource($page.url);
		const matching = visibleSources.find((s) => s.id === raw);
		const fallback = visibleSources.find((s) => s.id === DEFAULT_SOURCE) ?? visibleSources[0];
		selected = matching?.id ?? fallback?.id ?? '';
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
		escort('tradition_select', { path: window.location.pathname, source_id: source });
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

<style>
	.source-control {
		display: flex;
		align-items: center;
		gap: 8px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.source-label {
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: #5d4a3f;
		white-space: nowrap;
	}

	.source-select {
		font: inherit;
		font-size: 0.875rem;
		padding: 6px 8px;
		border-radius: 6px;
		border: 1px solid #c9b89c;
		background: #fffdf8;
		color: #221420;
		max-width: 240px;
	}

	.source-select:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
		border-color: #7a5c28;
	}

	@media (max-width: 600px) {
		.source-label {
			display: none;
		}

		.source-select {
			max-width: 180px;
		}
	}
</style>
