<script lang="ts">
	import { onMount } from 'svelte';
	import { bindBodymapSvg } from './bodymapView.logic';
	import SourceSelect from '$lib/components/header/SourceSelect.svelte';
	import InfoModal from '$lib/components/InfoModal.svelte';
	import { trackEntityView } from '$lib/bodymap/tracking';
	import { bodymapSource } from '$lib/stores/bodymap';
	import { SOURCE_IDS, SOURCE_META, type SourceId } from '$lib/constants/sources';
	import { BACK_DESCRIPTION, FRONT_DESCRIPTION } from '$lib/bodymapSeo';
	import './bodymapView.styles.css';

	import type { BodymapCollection, BodyEntity, RegionId } from '$lib/types/bodymap';

	export let svgPath: string;
	export let region: RegionId;

	$: isBack = region === 'back';
	$: regionTitle = isBack ? 'Back of the Body' : 'Front of the Body';
	$: regionDescription = isBack ? BACK_DESCRIPTION : FRONT_DESCRIPTION;
	$: regionSources = SOURCE_IDS.filter((id) =>
		SOURCE_META[id].regions.includes(region)
	) as SourceId[];

	let container: HTMLDivElement | null = null;
	let svgHtml = '';
	let selected: BodyEntity | null = null;
	let collection: BodymapCollection | null = null;
	$: nodeNumbers = collection
		? new Map(
				collection.entities
					.filter((entity) => entity.type === 'node')
					.map((entity, index) => [entity.id, index + 1])
			)
		: new Map<string, number>();
	let loading = false;
	let loadError = '';
	let loadToken = 0;
	let listPanel: HTMLDetailsElement | null = null;

	function selectEntity(entity: BodyEntity, source: SourceId) {
		selected = entity;
		trackEntityView(entity, source);
	}

	function openList(event: Event) {
		event.preventDefault();
		if (listPanel) listPanel.open = true;
		document.getElementById('atlas-list')?.scrollIntoView({ block: 'nearest' });
	}

	onMount(async () => {
		const res = await fetch(svgPath);
		svgHtml = await res.text();
	});

	$: (async () => {
		const source = $bodymapSource;
		selected = null;
		if (!container || !svgHtml) return;

		const token = ++loadToken;
		loading = true;
		loadError = '';
		try {
			const next = await bindBodymapSvg(container, svgHtml, source, region, (entity) => {
				selectEntity(entity, source);
			});
			if (token !== loadToken) return;
			collection = next;
		} catch (err) {
			if (token !== loadToken) return;
			collection = null;
			loadError = err instanceof Error ? err.message : 'Could not load this knowledge set.';
		} finally {
			if (token === loadToken) loading = false;
		}
	})();
</script>

<div class="wrap">
	<header class="atlas-header">
		<h1 id="atlas-heading">{regionTitle} — Symbolic Anatomy Atlas</h1>
		<p>{regionDescription}</p>

		<div class="atlas-toolbar">
			<SourceSelect />
			<details class="atlas-list-panel" id="atlas-list" bind:this={listPanel}>
				<summary class="atlas-list-summary">
					List view
					{#if collection}
						<span class="atlas-list-count">({collection.entities.length})</span>
					{:else if !loadError}
						<span class="atlas-list-count">(loading…)</span>
					{/if}
				</summary>
				{#if collection}
					<div class="atlas-list-body">
						<ul class="entity-list">
							{#each collection.entities as entity (entity.id)}
								<li>
									<button
										type="button"
										class="entity-button"
										on:click={() => selectEntity(entity, collection?.source ?? $bodymapSource)}
									>
										<span class="entity-kind">
											{entity.type === 'region'
												? 'Region'
												: `Node ${nodeNumbers.get(entity.id) ?? ''}`}
										</span>
										<span class="entity-title">{entity.title}</span>
									</button>
								</li>
							{/each}
						</ul>
					</div>
				{:else if !loadError}
					<div class="atlas-list-body">
						<p class="atlas-list-loading" role="status">
							<span class="mini-spinner" aria-hidden="true"></span>
							Loading list of entries…
						</p>
					</div>
				{/if}
			</details>
		</div>

		<p class="atlas-instructions" id="atlas-instructions">
			Choose a knowledge set from the selector, then select a numbered marker on the figure (hover
			or focus to see its label) or open the <a href="#atlas-list" on:click={openList}>list view</a
			>. Keyboard users can Tab through the points and press Enter to open them.
		</p>
	</header>

	<div class="svg-frame">
		{#if !collection && !loadError}
			<div class="atlas-skeleton" role="status" aria-live="polite">
				<div class="skeleton-spinner" aria-hidden="true"></div>
				<p>Loading {regionTitle.toLowerCase()} diagram…</p>
				<div class="skeleton-figure" aria-hidden="true">
					<span class="skeleton-head"></span>
					<span class="skeleton-torso"></span>
				</div>
			</div>
		{/if}
		<div
			class="svg"
			bind:this={container}
			role="group"
			aria-label={`Interactive ${regionTitle.toLowerCase()} diagram`}
			aria-describedby="atlas-instructions"
		>
			{@html svgHtml}
		</div>
	</div>

	{#if loading && collection}
		<p class="atlas-status" role="status">Loading knowledge set…</p>
	{/if}
	{#if loadError}
		<p class="atlas-error" role="alert">{loadError}</p>
	{/if}

	{#if selected}
		<InfoModal entity={selected} onClose={() => (selected = null)} />
	{/if}

	<section class="atlas-copy" aria-labelledby="knowledge-sets-heading">
		<h2 id="knowledge-sets-heading">Knowledge sets in this view</h2>
		<ul class="atlas-sources">
			{#each regionSources as id (id)}
				<li>
					<a href={`/human-body/${region}?source=${id}`}>{SOURCE_META[id].label}</a>
				</li>
			{/each}
		</ul>
	</section>
</div>
