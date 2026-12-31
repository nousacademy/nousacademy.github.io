<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	type Marker = {
		id: string;
		cx: number;
		cy: number;
		hitR: number;
		dotR: number;
		text: string;
		label: string;
	};

	type Panel = {
		id: string;
		title: string;
		span: string;
		viewBox: string;
		ariaLabel: string;
		markers: Marker[];
	};

	const huneferImage = '/img/articles/hunefer-judgement.webp';

	const panels: Panel[] = [
		{
			id: 'panel-1',
			title: 'I. Entrance and Weighing',
			span: '1–4 · 14',
			viewBox: '0 0 690 717',
			ariaLabel: 'Hunefer enters and his heart is weighed',
			markers: [
				{
					id: 'witnesses',
					cx: 430,
					cy: 150,
					hitR: 58,
					dotR: 25,
					text: '14',
					label: 'Fourteen witnesses'
				},
				{ id: 'source', cx: 72, cy: 455, hitR: 58, dotR: 23, text: '1', label: 'Hunefer unjudged' },
				{ id: 'guide', cx: 190, cy: 455, hitR: 58, dotR: 23, text: '2', label: 'Anubis guiding' },
				{
					id: 'heart',
					cx: 285,
					cy: 570,
					hitR: 52,
					dotR: 23,
					text: '♥',
					label: 'The divided heart'
				},
				{
					id: 'measure',
					cx: 405,
					cy: 500,
					hitR: 58,
					dotR: 23,
					text: '3',
					label: 'Anubis measuring'
				},
				{ id: 'ammit', cx: 525, cy: 545, hitR: 58, dotR: 23, text: '4', label: 'Ammit waiting' },
				{ id: 'feather', cx: 625, cy: 570, hitR: 52, dotR: 23, text: 'M', label: 'Feather of Maat' }
			]
		},
		{
			id: 'panel-2',
			title: 'II. Record and Presentation',
			span: '5–7 · 14 + 1 = 15',
			viewBox: '545 0 690 717',
			ariaLabel: 'Thoth records the verdict and Horus presents justified Hunefer',
			markers: [
				{
					id: 'witnesses',
					cx: 820,
					cy: 150,
					hitR: 58,
					dotR: 25,
					text: '14',
					label: 'Fourteen witnesses'
				},
				{
					id: 'feather',
					cx: 625,
					cy: 570,
					hitR: 52,
					dotR: 23,
					text: 'M',
					label: 'Feather of Maat'
				},
				{ id: 'thoth', cx: 750, cy: 455, hitR: 58, dotR: 23, text: '5', label: 'Thoth recording' },
				{
					id: 'justified',
					cx: 875,
					cy: 455,
					hitR: 58,
					dotR: 23,
					text: '6',
					label: 'Hunefer justified'
				},
				{ id: 'horus', cx: 990, cy: 455, hitR: 58, dotR: 23, text: '7', label: 'Horus presenting' }
			]
		},
		{
			id: 'panel-3',
			title: 'III. Osiris’s Shrine',
			span: '7 · 14 · 28',
			viewBox: '910 0 690 717',
			ariaLabel: 'Osiris enthroned in his shrine',
			markers: [
				{
					id: 'uraei',
					cx: 1370,
					cy: 125,
					hitR: 62,
					dotR: 26,
					text: '28',
					label: 'Twenty-eight uraei'
				},
				{ id: 'horus', cx: 990, cy: 455, hitR: 58, dotR: 23, text: '7', label: 'Horus presenting' },
				{ id: 'eye', cx: 1225, cy: 255, hitR: 58, dotR: 23, text: '◉', label: 'Left Eye of Horus' },
				{ id: 'columns', cx: 1128, cy: 390, hitR: 58, dotR: 23, text: 'L', label: 'Lotus columns' },
				{
					id: 'sons',
					cx: 1215,
					cy: 475,
					hitR: 62,
					dotR: 24,
					text: '4',
					label: 'Four Sons of Horus'
				},
				{
					id: 'osiris',
					cx: 1370,
					cy: 405,
					hitR: 66,
					dotR: 24,
					text: '7',
					label: 'Osiris enthroned'
				},
				{
					id: 'sisters',
					cx: 1505,
					cy: 405,
					hitR: 62,
					dotR: 25,
					text: '14',
					label: 'Isis and Nephthys'
				}
			]
		}
	];

	const panelDefaults = {
		panel1: {
			kicker: 'Panel I · Entrance and Weighing',
			title: 'The scales and the heart',
			text: 'Tap a numbered point to follow Hunefer from the source through separation, measurement, and the devouring form beside the scales. Fourteen witnesses preside above.'
		},
		panel2: {
			kicker: 'Panel II · Record and Presentation',
			title: 'Verdict and presentation',
			text: 'Tap a numbered point to follow Thoth recording the verdict, Hunefer justified, and Horus presenting him to Osiris. The fourteen witnesses remain above the scales.'
		},
		panel3: {
			kicker: 'Panel III · Osiris’s Shrine',
			title: 'The guarded completion',
			text: 'Tap a point to inspect the twenty-eight uraei, the restored Eye of Horus, the lotus columns, the Four Sons, Osiris enthroned, and Isis with Nephthys.'
		}
	} as const;

	const details: Record<string, { kicker: string; title: string; text: string }> = {
		witnesses: {
			kicker: '14 · Displayed heart',
			title: 'The Fourteen Witnesses',
			text: 'Ra, Atum, Shu, Tefnut, Geb, Nut, Horus, Isis, Nephthys, Hu, Sia, and the Southern, Northern, and Western Roads. They are the heart displayed outwardly as origin, elements, family, utterance, perception, and passage. With Hunefer before them, fourteen becomes fifteen.'
		},
		source: {
			kicker: '1 · Source',
			title: 'Hunefer Unjudged',
			text: 'One life enters carrying a divided heart: thought, memory, desire, speech, intention, and deed not yet gathered into one testimony.'
		},
		guide: {
			kicker: '2 · Separation',
			title: 'Anubis Guiding',
			text: 'The first division. Hunefer is separated from his former state and led across the threshold into measure.'
		},
		heart: {
			kicker: 'Hidden center · 14',
			title: 'The Divided Heart',
			text: 'The body gives division visible form, but judgement weighs the heart. Its parts are scattered through the life that was lived and reflected back by the fourteen witnesses.'
		},
		measure: {
			kicker: '3 · Distinction',
			title: 'Anubis Measuring',
			text: 'Guidance becomes exact distinction. Heart and feather are separated into opposite pans so their relation can be known.'
		},
		ammit: {
			kicker: '4 · Material form',
			title: 'Ammit Waiting',
			text: 'The devouring womb at the center of the seven. If the heart cannot be gathered, appetite consumes it and transformation fails.'
		},
		feather: {
			kicker: 'Maat',
			title: 'The Feather',
			text: 'Truth is not another possession added to the heart. It is the measure against which the divided center becomes whole.'
		},
		thoth: {
			kicker: '5 · Record',
			title: 'Thoth Recording',
			text: 'The verdict is fixed in form. Thoth also holds the fifteenth nome in both lands; in Hermopolis Parva he is the divider and reconciler of Horus and Set.'
		},
		justified: {
			kicker: '6 · Reconstitution',
			title: 'Hunefer Justified',
			text: 'The same man who entered at position one now stands gathered. The divided heart has become one true testimony.'
		},
		horus: {
			kicker: '7 · Presentation',
			title: 'Horus Presenting',
			text: 'The virgin number carries the justified dead before Osiris. The son bears his father’s number, seven, into the shrine.'
		},
		uraei: {
			kicker: '28 · Guarded completion',
			title: 'Twenty-Eight Uraei',
			text: 'Fourteen doubled into a fiery perimeter. Fourteen witnesses above the scales plus twenty-eight uraei above Osiris complete forty-two.'
		},
		eye: {
			kicker: 'Restored sight',
			title: 'Left Eye of Horus',
			text: 'The injured eye made whole watches over the Four Sons: healing, bodily completeness, protection, and lunar renewal.'
		},
		columns: {
			kicker: 'Regeneration as architecture',
			title: 'Lotus Columns',
			text: 'Closed lotus-bud capitals carry the shrine canopy, repeating the living lotus rising from the water before Osiris.'
		},
		sons: {
			kicker: 'Four principles',
			title: 'Four Sons of Horus',
			text: 'Imsety 1, Mist and liver; Hapy 9, Taw and lungs; Duamutef 3, Khet and stomach; Qebehsenuef 7, Mht and intestines. Around Geb 5, their odd cross sums to twenty-five.'
		},
		osiris: {
			kicker: '7 · Moisture',
			title: 'Osiris Enthroned',
			text: 'The divided god gathered and seated. Seven embodied figures fill the shrine: Osiris, Isis, Nephthys, and the Four Sons.'
		},
		sisters: {
			kicker: '6 + 8 = 14',
			title: 'Isis and Nephthys',
			text: 'Isis the hot and Nephthys the cold support Osiris the moist. Their sum restores the fourteen behind the throne, exactly twice his seven.'
		}
	};

	const sectionTargets: Record<string, string> = {
		witnesses: 'fourteen-witnesses',
		source: 'figure-1-source',
		guide: 'figure-2-guide',
		heart: 'plutarchs-fourteen',
		measure: 'figure-3-measure',
		ammit: 'figure-4-ammit',
		feather: 'plutarchs-fourteen',
		thoth: 'figure-5-thoth',
		justified: 'figure-6-justified',
		horus: 'figure-7-horus',
		uraei: 'twenty-eight-uraei',
		eye: 'shrine-seven',
		columns: 'shrine-seven',
		sons: 'four-sons',
		osiris: 'shrine-seven',
		sisters: 'shrine-seven'
	};

	const dispatch = createEventDispatcher<{ point: { target: string } }>();

	export let mode: 'overview' | 'panel1' | 'panel2' | 'panel3' = 'overview';
	export let focusRequest: { mode: string; point: string; nonce: number } | null = null;

	let selectedId = '';
	let lastFocusNonce = 0;
	let detailEl: HTMLElement;
	$: if (focusRequest && focusRequest.nonce !== lastFocusNonce) {
		lastFocusNonce = focusRequest.nonce;
		if (focusRequest.mode === mode) selectedId = focusRequest.point;
	}
	$: panelDefault = mode === 'overview' ? panelDefaults.panel1 : panelDefaults[mode];
	$: activeDetail = selectedId ? (details[selectedId] ?? panelDefault) : panelDefault;
	$: activePanel =
		mode === 'panel1'
			? panels[0]
			: mode === 'panel2'
				? panels[1]
				: mode === 'panel3'
					? panels[2]
					: null;

	function select(id: string) {
		selectedId = id;
		requestAnimationFrame(() => {
			detailEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
		});
	}

	function navigateSelected() {
		if (!selectedId) return;
		const target = sectionTargets[selectedId];
		if (target) dispatch('point', { target });
	}

	function onMarkerKeydown(event: KeyboardEvent, id: string) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			select(id);
		}
	}
</script>

{#if mode === 'overview'}
	<div class="hunefer hunefer--overview">
		<section class="overview" aria-label="Complete Hunefer judgement scene">
			<svg
				viewBox="0 0 1600 717"
				role="img"
				aria-label="Complete judgement scene divided into three overlapping panels"
			>
				<image href={huneferImage} width="1600" height="717" preserveAspectRatio="none"></image>
				<rect class="zone" x="8" y="45" width="674" height="610"></rect>
				<rect class="zone" x="553" y="45" width="674" height="610"></rect>
				<rect class="zone" x="918" y="45" width="674" height="610"></rect>
				<text class="zone-label" x="38" y="98">I</text>
				<text class="zone-label" x="583" y="98">II</text>
				<text class="zone-label" x="948" y="98">III</text>
			</svg>
		</section>
	</div>
{:else if activePanel}
	<div class="hunefer hunefer--panel">
		<section class="panel" id={activePanel.id}>
			<div class="panel-head">
				<h3>{activePanel.title}</h3>
				<span>{activePanel.span}</span>
			</div>
			<svg viewBox={activePanel.viewBox} role="img" aria-label={activePanel.ariaLabel}>
				<image href={huneferImage} width="1600" height="717" preserveAspectRatio="none"></image>
				{#each activePanel.markers as marker (marker.id)}
					<g
						id={`${mode}-${marker.id}`}
						class="marker"
						class:active={selectedId === marker.id}
						role="button"
						tabindex="0"
						aria-label={marker.label}
						on:click={() => select(marker.id)}
						on:keydown={(event) => onMarkerKeydown(event, marker.id)}
					>
						<circle class="hit" cx={marker.cx} cy={marker.cy} r={marker.hitR}></circle>
						<circle class="dot" cx={marker.cx} cy={marker.cy} r={marker.dotR}></circle>
						<text x={marker.cx} y={marker.cy + 1}>{marker.text}</text>
					</g>
				{/each}
			</svg>
		</section>

		<aside class="detail" aria-live="polite" bind:this={detailEl}>
			<small>{activeDetail.kicker}</small>
			<h3>{activeDetail.title}</h3>
			<p>{activeDetail.text}</p>
			{#if selectedId && sectionTargets[selectedId]}
				<a
					class="section-link"
					href={`#${sectionTargets[selectedId]}`}
					on:click|preventDefault={navigateSelected}
				>
					Read this point in the article ↓
				</a>
			{/if}
		</aside>
	</div>
{/if}

<style>
	.hunefer {
		max-width: 1100px;
		margin: 28px auto 8px;
		padding: 18px;
		font-family: Georgia, 'Times New Roman', serif;
		background: #221420;
		color: #f4ead8;
		border-radius: 18px;
	}

	.overview,
	.panel {
		background: #2d1b2a;
		border: 1px solid rgba(216, 180, 106, 0.45);
		border-radius: 16px;
		padding: 12px;
		margin: 14px 0;
	}

	.panel-head {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		align-items: baseline;
		margin: 2px 2px 10px;
	}

	.panel-head h3 {
		margin: 0;
		font-size: clamp(19px, 3vw, 27px);
		font-weight: 500;
	}

	.panel-head span {
		color: #d8b46a;
		white-space: nowrap;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 10px;
		background: #d9b77c;
	}

	.zone {
		fill: rgba(34, 20, 32, 0.08);
		stroke: rgba(255, 244, 214, 0.9);
		stroke-width: 3;
	}

	.zone-label {
		fill: #fff4d6;
		font:
			700 34px Georgia,
			serif;
		paint-order: stroke;
		stroke: #221420;
		stroke-width: 7px;
	}

	.marker {
		cursor: pointer;
		outline: none;
	}

	.marker .hit {
		fill: transparent;
	}

	.marker .dot {
		fill: #221420;
		stroke: #f0cf8a;
		stroke-width: 3;
		transition:
			r 0.15s ease,
			fill 0.15s ease;
	}

	.marker text {
		fill: #fff4d6;
		font:
			700 19px Arial,
			sans-serif;
		text-anchor: middle;
		dominant-baseline: central;
		pointer-events: none;
	}

	.marker:hover .dot,
	.marker:focus .dot,
	.marker.active .dot {
		fill: #8c2f39;
	}

	.detail {
		margin-top: 10px;
		scroll-margin-bottom: 12px;
		background: #221420;
		border: 1px solid #d8b46a;
		border-radius: 14px;
		padding: 14px 16px;
		box-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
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

	@media (max-width: 640px) {
		.hunefer {
			padding: 10px;
		}

		.overview,
		.panel {
			padding: 8px;
			border-radius: 12px;
		}

		.marker text {
			font-size: 21px;
		}
	}
</style>
