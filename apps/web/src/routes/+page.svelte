<script lang="ts">
	import { onMount } from 'svelte';
	import { getBodymapCollection } from '$lib/api/bodymap';
	import { buildLookups } from '$lib/bodymap/helpers';
	import { resetSvg, wireSvg } from '$lib/bodymap/svg';
	import { bodymapSource } from '$lib/stores/bodymap';
	import InfoModal from '$lib/components/InfoModal.svelte';

	import type { BodyEntity } from '$lib/types/bodymap';

	let container: HTMLDivElement | null = null;
	let svgHtml = '';
	let selected: BodyEntity | null = null;

	async function loadSvg(filePath: string) {
		const res = await fetch(filePath);
		svgHtml = await res.text();
	}

	// initial SVG load
	onMount(async () => {
		await loadSvg('/svg/human-body-front.svg');
	});

	// fetch data + bind svg when svg/source/region changes
	$: (async () => {
		const source = $bodymapSource;
		selected = null;
		if (!container || !svgHtml) return;

		const collection = await getBodymapCollection(source, 'front');
		// Ignore responses that arrive after a newer source was selected.
		if (source !== $bodymapSource) return;

		const { byId } = buildLookups(collection);

		resetSvg(container);
		wireSvg(container, byId, {
			onSelect: (e) => (selected = e)
		});
	})();
</script>

<section class="content">
	<div class="svgWrap" bind:this={container}>
		{@html svgHtml}
	</div>

	{#if selected}
		<InfoModal entity={selected} onClose={() => (selected = null)} />
	{/if}
</section>

<style>
	.content {
		min-height: calc(100vh - 96px);
		background-image: url('/img/school-of-athens-hall.png');
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
	}

	.svgWrap {
		display: flex;
		justify-content: center;
	}

	.svgWrap :global(svg) {
		display: block;
		width: 100%;
		max-width: 832px;
		height: auto;
	}

	/* everything in the injected SVG ignores clicks */
	:global(svg *) {
		pointer-events: none;
	}

	/* only node hit targets accept clicks */
	:global(circle, rect) {
		fill: transparent;
		/* stroke-width: 1px;  */
		pointer-events: all;
		cursor: pointer;
	}
</style>
