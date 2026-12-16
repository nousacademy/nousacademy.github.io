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
	let loading = false;
	let loadError = '';
	let loadToken = 0;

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
		<div class="atlas-head-row">
			<div>
				<h1 id="atlas-heading">{regionTitle} — Symbolic Anatomy Atlas</h1>
				<p>{regionDescription}</p>
			</div>
			<SourceSelect />
		</div>
		<p class="atlas-instructions" id="atlas-instructions">
			Choose a knowledge set above, then select a point on the figure (hover or focus to see its
			label) or choose an entry from the <a href="#atlas-list">list view</a>. Keyboard users can Tab
			through the points and press Enter to open them.
		</p>
	</header>

	<div
		class="svg"
		bind:this={container}
		role="group"
		aria-label={`Interactive ${regionTitle.toLowerCase()} diagram`}
		aria-describedby="atlas-instructions"
	>
		{@html svgHtml}
	</div>

	{#if loading && !collection}
		<p class="atlas-status" role="status">Loading knowledge set…</p>
	{/if}
	{#if loadError}
		<p class="atlas-error" role="alert">{loadError}</p>
	{/if}

	{#if selected}
		<InfoModal entity={selected} onClose={() => (selected = null)} />
	{/if}

	<section class="atlas-list" id="atlas-list" aria-labelledby="atlas-list-heading">
		<div class="atlas-list-head">
			<h2 id="atlas-list-heading">List view</h2>
			{#if collection}
				<p class="atlas-list-hint">
					Every region and node in {SOURCE_META[collection.source]?.label ?? collection.source}.
				</p>
			{/if}
		</div>
		{#if collection}
			<ul class="entity-list">
				{#each collection.entities as entity (entity.id)}
					<li>
						<button type="button" class="entity-button" on:click={() => (selected = entity)}>
							<span class="entity-kind">{entity.type === 'region' ? 'Region' : 'Node'}</span>
							<span class="entity-title">{entity.title}</span>
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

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

	.atlas-head-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}

	.atlas-head-row > div {
		flex: 1 1 360px;
		min-width: 0;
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
		border-left: 3px solid #5e35b1;
		border-radius: 6px;
		background: #f8f6f1;
		font-size: 0.88rem !important;
	}

	.atlas-instructions a {
		color: #5e35b1;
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

	.atlas-list {
		max-width: 900px;
		margin: 28px auto 0;
		padding: 0 20px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.atlas-list-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
		margin-bottom: 10px;
	}

	.atlas-list h2 {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.atlas-list-hint {
		margin: 0;
		font-size: 0.82rem;
		color: #8a8178;
	}

	.entity-list {
		list-style: none;
		margin: 0;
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
		border-color: #5e35b1;
		background: #f8f6f1;
	}

	.entity-button:focus-visible {
		outline: 2px solid #5e35b1;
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
		border-color: #5e35b1;
		color: #5e35b1;
		outline: none;
	}

	@media (max-width: 640px) {
		.entity-list {
			grid-template-columns: 1fr;
		}
	}
</style>
