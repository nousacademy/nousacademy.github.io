<script lang="ts">
	import { onMount } from 'svelte';
	import { bindBodymapSvg } from './bodymapView.logic';
	import InfoModal from '$lib/components/InfoModal.svelte';
	import { bodymapSource } from '$lib/stores/bodymap';
	import { resetSvg } from '$lib/bodymap/svg';
	import { SOURCE_IDS, SOURCE_META, type SourceId } from '$lib/constants/sources';
	import { BACK_DESCRIPTION, FRONT_DESCRIPTION } from '$lib/bodymapSeo';
	import './bodymapView.styles.css';

	import type { BodyEntity, RegionId } from '$lib/types/bodymap';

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

	onMount(async () => {
		const res = await fetch(svgPath);
		svgHtml = await res.text();
	});

	$: (async () => {
		const source = $bodymapSource;
		selected = null;
		if (!container || !svgHtml) return;

		if (!source) {
			resetSvg(container);
			return;
		}

		await bindBodymapSvg(container, svgHtml, source, region, (entity) => (selected = entity));
	})();
</script>

<div class="wrap">
	<div class="svg" class:is-empty={!$bodymapSource} bind:this={container}>
		{@html svgHtml}
	</div>

	{#if selected}
		<InfoModal entity={selected} onClose={() => (selected = null)} />
	{/if}

	<section class="atlas-copy" aria-labelledby="atlas-heading">
		<h1 id="atlas-heading">{regionTitle} — Symbolic Anatomy Atlas</h1>
		<p>{regionDescription}</p>
		<h2>Knowledge sets in this view</h2>
		<ul class="atlas-sources">
			{#each regionSources as id (id)}
				<li>
					<a href={`/${region}?source=${id}`}>{SOURCE_META[id].label}</a>
				</li>
			{/each}
		</ul>
		<p class="atlas-hint">
			Choose a knowledge set from the menu above, then click the marked nodes on the figure to read
			each entity&apos;s meaning, tags, and sources.
		</p>
	</section>
</div>

<style>
	.atlas-copy {
		max-width: 760px;
		margin: 24px auto 0;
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

	.atlas-copy h1 {
		margin: 0 0 10px;
		font-size: 1.35rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.atlas-copy p {
		margin: 10px 0 0;
		font-size: 0.92rem;
		line-height: 1.65;
	}

	.atlas-copy h2 {
		margin: 22px 0 10px;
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

	.atlas-hint {
		color: #8a8178;
		font-size: 0.82rem;
	}
</style>
