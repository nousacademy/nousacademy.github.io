<script lang="ts">
	import { onMount } from 'svelte';
	import { bindBodymapSvg } from './bodymapView.logic';
	import InfoModal from '$lib/components/InfoModal.svelte';
	import { bodymapSource } from '$lib/stores/bodymap';
	import './bodymapView.styles.css';

	import type { BodyEntity, RegionId } from '$lib/types/bodymap';

	export let svgPath: string;
	export let region: RegionId;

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

		await bindBodymapSvg(
			container,
			svgHtml,
			source,
			region,
			(entity) => (selected = entity)
		);
	})();
</script>

<div class="wrap">
	<div class="svg" bind:this={container}>
		{@html svgHtml}
	</div>

	{#if selected}
		<InfoModal entity={selected} onClose={() => (selected = null)} />
	{/if}
</div>
