<script lang="ts">
	import { onMount } from 'svelte';
	import { bindBodymapSvg } from './bodymapView.logic';
	import SourceSelect from '$lib/components/header/SourceSelect.svelte';
	import InfoModal from '$lib/components/InfoModal.svelte';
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
		SOURCE_META[id].regions.includes(region as 'front' | 'back')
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
				selected = entity;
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
									<button type="button" class="entity-button" on:click={() => (selected = entity)}>
										<span class="entity-kind">
											{entity.type === 'region' ? 'Region' : `Node ${nodeNumbers.get(entity.id) ?? ''}`}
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
			or focus to see its label) or open the <a href="#atlas-list" on:click={openList}>list view</a>.
			Keyboard users can Tab through the points and press Enter to open them.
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
					<a href={`/${region}?source=${id}`}>{SOURCE_META[id].label}</a>
				</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	.atlas-header {
		max-width: 760px;
		margin: 12px auto 0;
		padding: 0 20px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #3d3832;
	}

	.atlas-header h1 {
		margin: 0 0 10px;
		font-size: 1.35rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.atlas-header p {
		margin: 8px 0 0;
		font-size: 0.92rem;
		line-height: 1.65;
	}

	.atlas-instructions {
		padding: 10px 12px;
		border-left: 3px solid #c9a86a;
		border-radius: 6px;
		background: #f8f6f1;
		font-size: 0.88rem !important;
	}

	.atlas-instructions a {
		color: #7a5c28;
	}

	.atlas-status,
	.atlas-error {
		max-width: 760px;
		margin: 12px auto 0;
		padding: 0 20px;
		font-size: 0.85rem;
	}

	.atlas-status {
		color: #8a8178;
	}

	.atlas-error {
		color: #a5281b;
	}

	.svg-frame {
		position: relative;
		width: 100%;
		max-width: 832px;
		margin: 0 auto;
		aspect-ratio: 2 / 3;
	}

	.atlas-skeleton {
		position: absolute;
		inset: 0;
		z-index: 2;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		gap: 10px;
		padding: 52px 16px 16px;
		border: 1px solid #e4d9c5;
		border-radius: 12px;
		background: #fbf7ef;
		overflow: hidden;
		text-align: center;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #5d4a3f;
	}

	.atlas-skeleton::after {
		content: '';
		position: absolute;
		inset: 0;
		transform: translateX(-100%);
		background: linear-gradient(
			90deg,
			transparent,
			rgba(255, 255, 255, 0.65),
			transparent
		);
		animation: skeleton-shimmer 1.6s infinite;
	}

	.skeleton-figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		opacity: 0.55;
	}

	.skeleton-head {
		width: 46px;
		height: 56px;
		border-radius: 50%;
		background: #e8dcc9;
	}

	.skeleton-torso {
		width: 88px;
		height: 150px;
		border-radius: 44px 44px 26px 26px;
		background: #e8dcc9;
	}

	.skeleton-spinner,
	.mini-spinner {
		border-radius: 50%;
		border: 3px solid #e4d9c5;
		border-top-color: #7a5c28;
		animation: skeleton-spin 0.9s linear infinite;
	}

	.skeleton-spinner {
		width: 26px;
		height: 26px;
	}

	.mini-spinner {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-width: 2px;
		margin-right: 6px;
		vertical-align: -1px;
	}

	.atlas-skeleton p {
		margin: 0;
		font-size: 0.85rem;
		font-weight: 500;
	}

	.atlas-list-loading {
		margin: 10px 0 0;
		font-size: 0.82rem;
		color: #6f5e52;
	}

	@keyframes skeleton-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes skeleton-shimmer {
		to {
			transform: translateX(100%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.skeleton-spinner,
		.mini-spinner,
		.atlas-skeleton::after {
			animation: none;
		}
	}

	.atlas-toolbar {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		flex-wrap: wrap;
		margin-top: 16px;
	}

	.atlas-list-panel {
		flex: 1 1 320px;
		min-width: 0;
		border: 1px solid #e2dbcf;
		border-radius: 10px;
		background: #fffdf8;
	}

	.atlas-list-summary {
		padding: 8px 12px;
		font-size: 0.875rem;
		font-weight: 500;
		color: #1d1a16;
		cursor: pointer;
	}

	.atlas-list-summary:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 2px;
		border-radius: 8px;
	}

	.atlas-list-count {
		margin-left: 4px;
		font-weight: 400;
		color: #6f5e52;
	}

	.atlas-list-body {
		padding: 0 12px 12px;
		border-top: 1px solid #ece7df;
	}

	.entity-list {
		list-style: none;
		margin: 10px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}

	.entity-button {
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
		padding: 10px 12px;
		border: 1px solid #e2dbcf;
		border-radius: 10px;
		background: #fff;
		text-align: left;
		font: inherit;
		color: #1d1a16;
		cursor: pointer;
	}

	.entity-button:hover {
		border-color: #c9a86a;
		background: #f8f6f1;
	}

	.entity-button:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
	}

	.entity-kind {
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #8a8178;
	}

	.entity-title {
		font-size: 0.88rem;
		line-height: 1.4;
	}

	.atlas-copy {
		max-width: 760px;
		margin: 28px auto 0;
		padding: 24px 20px 48px;
		border-top: 1px solid #ece7df;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #3d3832;
	}

	.atlas-copy h2 {
		margin: 0 0 10px;
		font-size: 0.9rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.atlas-sources {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.atlas-sources a {
		display: inline-block;
		padding: 5px 11px;
		border: 1px solid #e2dbcf;
		border-radius: 999px;
		background: #f8f6f1;
		font-size: 0.8rem;
		color: #3d3832;
		text-decoration: none;
	}

	.atlas-sources a:hover,
	.atlas-sources a:focus-visible {
		border-color: #c9a86a;
		color: #7a5c28;
		outline: none;
	}

	@media (max-width: 640px) {
		.entity-list {
			grid-template-columns: 1fr;
		}
	}
</style>
