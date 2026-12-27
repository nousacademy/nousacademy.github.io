<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	type NomeId = 'l9' | 'l15' | 'u8';

	type NomePoint = {
		id: NomeId;
		label: string;
		cx: number;
		cy: number;
		kicker: string;
		title: string;
		text: string;
		target: string;
	};

	const mapImage = '/img/articles/osiris-principal-nomes-map.webp';

	const points: NomePoint[] = [
		{
			id: 'l9',
			label: 'L9 Busiris / Djedu',
			cx: 276,
			cy: 151,
			kicker: 'L9 · Lower Egypt',
			title: 'Busiris / Djedu',
			text: 'Lower Egyptian nome L9 holds the backbone and djed pillar of Osiris. Structure rises in the north; Busiris asks what holds a life together.',
			target: 'land-and-court'
		},
		{
			id: 'l15',
			label: 'L15 Hermopolis Parva',
			cx: 300,
			cy: 151,
			kicker: 'L15 · Lower Egypt',
			title: 'Hermopolis Parva',
			text: 'The Ibis nome, House of Thoth Who Has Divided the Two Companions. Thoth separates and reconciles Horus and Set; with U15 it gives the land its two fifteenth nomes.',
			target: 'fifteenth-nomes'
		},
		{
			id: 'u8',
			label: 'U8 Abydos',
			cx: 330,
			cy: 619,
			kicker: 'U8 · Upper Egypt',
			title: 'Abydos',
			text: 'Upper Egyptian nome U8 holds the head and tomb of Osiris. Identity stands in the south; Abydos asks who the deceased was.',
			target: 'land-and-court'
		}
	];

	const defaultDetail = {
		kicker: 'Three plotted nomes',
		title: 'Tap a nome',
		text: 'Select L9 Busiris, L15 Hermopolis Parva, or U8 Abydos to read how each nome gathers land, body, and judgement.'
	};

	const dispatch = createEventDispatcher<{ point: { target: string } }>();

	export let focusRequest: { point: string; nonce: number } | null = null;

	let selectedId: NomeId | '' = '';
	let lastFocusNonce = 0;
	let detailEl: HTMLElement;
	$: if (focusRequest && focusRequest.nonce !== lastFocusNonce) {
		lastFocusNonce = focusRequest.nonce;
		if (points.some((point) => point.id === focusRequest.point)) {
			selectedId = focusRequest.point as NomeId;
		}
	}
	$: activePoint = selectedId ? (points.find((point) => point.id === selectedId) ?? null) : null;
	$: activeDetail = activePoint ?? defaultDetail;

	function select(id: NomeId) {
		selectedId = id;
		requestAnimationFrame(() => {
			detailEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
		});
	}

	function navigateSelected() {
		if (!activePoint) return;
		dispatch('point', { target: activePoint.target });
	}

	function onKeydown(event: KeyboardEvent, id: NomeId) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			select(id);
		}
	}
</script>

<div class="map-card" id="nomes-map">
	<div class="map-stage">
		<svg
			viewBox="0 0 600 903"
			role="img"
			aria-label="Ancient Egypt showing the two principal nomes of Osiris, L9 Busiris and U8 Abydos, and L15 Hermopolis Parva"
		>
			<image href={mapImage} width="600" height="903" preserveAspectRatio="none"></image>
			{#each points as point (point.id)}
				<g
					id={`nomes-${point.id}`}
					class="marker"
					class:active={selectedId === point.id}
					role="button"
					tabindex="0"
					aria-label={point.label}
					on:click={() => select(point.id)}
					on:keydown={(event) => onKeydown(event, point.id)}
				>
					<title>{point.label}</title>
					<circle class="hit" cx={point.cx} cy={point.cy} r="20"></circle>
					<circle class="ring" cx={point.cx} cy={point.cy} r="12"></circle>
				</g>
			{/each}
		</svg>
	</div>

	<aside class="detail" aria-live="polite" bind:this={detailEl}>
		<small>{activeDetail.kicker}</small>
		<h3>{activeDetail.title}</h3>
		<p>{activeDetail.text}</p>
		{#if activePoint}
			<a
				class="section-link"
				href={`#${activePoint.target}`}
				on:click|preventDefault={navigateSelected}
			>
				Read this nome in the article ↓
			</a>
		{/if}
	</aside>
</div>

<style>
	.map-card {
		max-width: 600px;
		margin: 24px auto 8px;
		padding: 12px;
		background: #221420;
		border-radius: 18px;
		color: #f4ead8;
		font-family: Georgia, 'Times New Roman', serif;
	}

	.map-stage {
		overflow: hidden;
		border-radius: 10px;
		background: #1a1117;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.marker {
		cursor: pointer;
		outline: none;
	}

	.marker .hit {
		fill: transparent;
	}

	.marker .ring {
		fill: rgba(34, 20, 32, 0.28);
		stroke: #f0cf8a;
		stroke-width: 2.5;
		transition:
			fill 0.15s ease,
			stroke 0.15s ease;
	}

	.marker:hover .ring,
	.marker:focus .ring,
	.marker.active .ring {
		fill: rgba(140, 47, 57, 0.75);
		stroke: #fff4d6;
	}

	.detail {
		margin-top: 12px;
		scroll-margin-bottom: 12px;
		padding: 14px 16px;
		background: #221420;
		border: 1px solid #d8b46a;
		border-radius: 14px;
		box-shadow: 0 12px 35px rgba(0, 0, 0, 0.35);
	}

	.detail small {
		color: #d8b46a;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.detail h3 {
		margin: 4px 0 6px;
		font-size: 23px;
		font-weight: 500;
	}

	.detail p {
		margin: 0;
		line-height: 1.55;
	}

	.section-link {
		display: inline-block;
		margin-top: 10px;
		color: #f0cf8a;
		font-size: 14px;
		text-decoration-color: rgba(240, 207, 138, 0.55);
		text-underline-offset: 2px;
	}

	.section-link:hover {
		color: #fff4d6;
	}
</style>
