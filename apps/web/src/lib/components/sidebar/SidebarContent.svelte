<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { get } from 'svelte/store';

	import type { SourceItem } from '$lib/types/sources';
	import { SOURCE_META } from '$lib/constants/sources';
	import { fetchSources, getSelectedSource, setSourceInUrl } from '$lib/components/header/header.logic';
	import './sidebar.styles.css';

	/** Called after navigating from the mobile drawer. */
	export let onNavigate: (() => void) | undefined = undefined;

	// Seed from the shared registry, refresh from the API.
	const sharedSources: SourceItem[] = Object.entries(SOURCE_META).map(([id, meta]) => ({
		id,
		label: meta.label,
		regions: meta.regions
	}));

	let sources: SourceItem[] = sharedSources;
	let selected = getSelectedSource($page.url);

	$: selected = getSelectedSource($page.url);
	$: pathname = $page.url.pathname;
	$: isFront = pathname === '/' || pathname === '/front';
	$: isBack = pathname === '/back';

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
		onNavigate?.();
	}
</script>

<a href="/" class="sidebar-brand" on:click={onNavigate}>
	<img src="img/i-exist.jpg" alt="" />
	<span>Nous Academy</span>
</a>

<nav class="sidebar-nav" aria-label="Primary">
	<a href="/front" aria-current={isFront ? 'page' : undefined} on:click={onNavigate}>
		Front of the body
	</a>
	<a href="/back" aria-current={isBack ? 'page' : undefined} on:click={onNavigate}>
		Back of the body
	</a>
</nav>

<div class="sidebar-section">
	<span class="sidebar-label">Knowledge set</span>
	<select
		class="sidebar-select"
		aria-label="Knowledge set"
		on:change={onChange}
		bind:value={selected}
	>
		<option value="" disabled>Select…</option>
		{#each sources as s}
			<option value={s.id}>{s.label}</option>
		{/each}
	</select>
</div>

<p class="sidebar-footer">An atlas of symbolic anatomy</p>
