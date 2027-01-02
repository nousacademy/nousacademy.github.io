<script lang="ts">
	import { createEventDispatcher, onMount } from 'svelte';
	import { SIGNS, computeAspects, letterRecordsForSign, type Placement } from '$lib/magic/thema';

	export let planets: Placement[] = [];
	export let ascendant = 0;
	export let selectedSign: number | null = null;
	export let showAspects = true;

	const dispatch = createEventDispatcher<{ 'wedge-select': { index: number } }>();

	const CX = 320;
	const CY = 320;
	const R_OUTER = 280;
	const R_WEDGE = 242;
	const R_LETTER_INNER = 195;
	const LETTER_R = 219;
	const LETTER_OFFSET = 5.8;
	const PHRASE_CENTER_R = 167;
	const PHRASE_GAP = 12.2;
	const GLYPH_R = 60;
	const STAR_PERIOD_MS = 360000;
	let starDelaySeconds = 0;

	onMount(() => {
		// Negative animation delay ties the phase to the clock so the rotation keeps
		// moving seamlessly across route changes and reloads instead of starting over.
		starDelaySeconds = -((Date.now() % STAR_PERIOD_MS) / 1000);
	});

	const NAVY = '#1b2a6b';
	const BLUE = '#3555a5';
	const RED = '#a63a2e';
	const GOLD = '#f0d060';
	const INK = '#160b16';

	const GLYPH_FONT =
		"'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif";
	const SERIF_FONT =
		"'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif";

	type Point = { x: number; y: number };

	function polar(radius: number, angleDeg: number): Point {
		const a = (angleDeg * Math.PI) / 180;
		return { x: CX + radius * Math.cos(a), y: CY + radius * Math.sin(a) };
	}

	function f(n: number): string {
		return n.toFixed(2);
	}

	function wedgePath(a0: number, a1: number): string {
		const p0 = polar(R_WEDGE, a0);
		const p1 = polar(R_WEDGE, a1);
		return [
			`M${f(CX)},${f(CY)}`,
			`L${f(p0.x)},${f(p0.y)}`,
			`A${R_WEDGE},${R_WEDGE} 0 0 1 ${f(p1.x)},${f(p1.y)}`,
			'Z'
		].join(' ');
	}

	// Aries starts at the 9 o'clock position and the signs run clockwise,
	// matching the Greek letter wheel.
	function longitudeAngle(lon: number): number {
		return 180 + lon;
	}

	function signCenterAngle(index: number): number {
		return 180 + index * 30 + 15;
	}

	function tangentRotation(angleDeg: number): number {
		return (angleDeg + 90) % 360;
	}

	/* Deterministic star field in the outer navy ring. */
	function mulberry32(seed: number): () => number {
		let a = seed >>> 0;
		return () => {
			a |= 0;
			a = (a + 0x6d2b79f5) | 0;
			let t = Math.imul(a ^ (a >>> 15), 1 | a);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	function starPath(
		cx: number,
		cy: number,
		outer: number,
		points: number,
		rotationDeg: number,
		innerRatio: number
	): string {
		const inner = outer * innerRatio;
		const coords: string[] = [];
		for (let i = 0; i < points * 2; i++) {
			const radius = i % 2 === 0 ? outer : inner;
			const angle = ((rotationDeg + (i * 180) / points) * Math.PI) / 180;
			coords.push(`${f(cx + radius * Math.cos(angle))},${f(cy + radius * Math.sin(angle))}`);
		}
		return `M${coords.join(' L')} Z`;
	}

	function buildStars(): string[] {
		const rng = mulberry32(0x7a1e2026);
		const out: string[] = [];
		// Large stars spaced around the ring.
		for (let i = 0; i < 18; i++) {
			const angle = i * 20 + (rng() - 0.5) * 12;
			const radius = 254 + rng() * 8;
			const outer = 7.8 + rng() * 4.4;
			const p = polar(radius, angle);
			const points = rng() > 0.55 ? 6 : 5;
			out.push(starPath(p.x, p.y, outer, points, rng() * 360, points === 6 ? 0.52 : 0.45));
		}
		// Small scattered stars.
		for (let i = 0; i < 112; i++) {
			const angle = rng() * 360;
			const radius = 247 + rng() * 22;
			const outer = 1.6 + Math.pow(rng(), 1.4) * 3;
			const p = polar(radius, angle);
			const points = rng() > 0.76 ? 4 : rng() > 0.45 ? 5 : 6;
			const ratio = points === 4 ? 0.32 : 0.45;
			out.push(starPath(p.x, p.y, outer, points, rng() * 360, ratio));
		}
		return out;
	}

	const STARS = buildStars();

	$: wedges = SIGNS.map((sign) => {
		const start = 180 + sign.index * 30;
		const end = start + 30;
		const center = start + 15;
		const rotation = tangentRotation(center);
		const letterA = polar(LETTER_R, center - LETTER_OFFSET);
		const letterB = polar(LETTER_R, center + LETTER_OFFSET);
		const glyphPos = polar(GLYPH_R, center);

		const lines = sign.phraseLines;
		const startR = PHRASE_CENTER_R + ((lines.length - 1) * PHRASE_GAP) / 2;
		const phraseLines = lines.map((text, index) => {
			const radius = startR - index * PHRASE_GAP;
			const p = polar(radius, center);
			return { text, x: p.x, y: p.y, rotation };
		});

		// Letter glyphs come from /data/letters.json through the sign's pair.
		const [firstLetter, secondLetter] = letterRecordsForSign(sign);

		return {
			sign,
			path: wedgePath(start, end),
			letters: [
				{ char: firstLetter.glyph, x: letterA.x, y: letterA.y, rotation },
				{ char: secondLetter.glyph, x: letterB.x, y: letterB.y, rotation }
			],
			phraseLines,
			glyphPos,
			rotation
		};
	});

	// Spread planets that sit close together within the same sign slightly in
	// radius so glyphs don't collide; their angle stays at the exact degree.
	const PLANET_RADII = [110, 94, 124, 82, 130];

	$: planetPoints = (() => {
		const bySign = new Map<number, Placement[]>();
		for (const p of planets) {
			const list = bySign.get(p.signIndex) ?? [];
			list.push(p);
			bySign.set(p.signIndex, list);
		}
		const out: { placement: Placement; x: number; y: number; radius: number }[] = [];
		for (const list of bySign.values()) {
			const sorted = [...list].sort((a, b) => a.degree - b.degree);
			let level = 0;
			let prevDeg: number | null = null;
			for (const p of sorted) {
				if (prevDeg !== null && p.degree - prevDeg < 9) {
					level += 1;
				} else {
					level = 0;
				}
				const radius = PLANET_RADII[level % PLANET_RADII.length];
				const pt = polar(radius, longitudeAngle(p.longitude));
				out.push({ placement: p, x: pt.x, y: pt.y, radius });
				prevDeg = p.degree;
			}
		}
		return out;
	})();

	$: planetPointByKey = new Map(planetPoints.map((p) => [p.placement.key, p]));

	$: aspectLines = showAspects
		? computeAspects(planets)
				.map((asp) => {
					const pa = planetPointByKey.get(asp.a);
					const pb = planetPointByKey.get(asp.b);
					if (!pa || !pb) return null;
					const a = polar(PLANET_RADII[0], longitudeAngle(pa.placement.longitude));
					const b = polar(PLANET_RADII[0], longitudeAngle(pb.placement.longitude));
					return { ...asp, x1: a.x, y1: a.y, x2: b.x, y2: b.y };
				})
				.filter((x): x is NonNullable<typeof x> => x !== null)
		: [];

	$: ascAngle = longitudeAngle(ascendant);
	$: ascTip = polar(R_OUTER - 7, ascAngle);
	$: ascLeft = polar(R_OUTER + 9, ascAngle - 2.4);
	$: ascRight = polar(R_OUTER + 9, ascAngle + 2.4);
	$: ascLabel = polar(R_OUTER + 21, ascAngle);

	function selectWedge(index: number) {
		dispatch('wedge-select', { index });
	}

	function onWedgeKeydown(event: KeyboardEvent, index: number) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			selectWedge(index);
		}
	}
</script>

<div class="wheel-wrap">
	<svg
		id="thema-wheel-svg"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 640 640"
		width="640"
		height="640"
		role="group"
		aria-label="Thema wheel of the twelve zodiac signs"
	>
		<!-- Navy star field / outer disc -->
		<circle cx={CX} cy={CY} r={R_OUTER} fill={NAVY} />

		<!-- Gold stars in the outer ring -->
		<g
			class="stars"
			pointer-events="none"
			style={`pointer-events:none; animation-delay:${starDelaySeconds}s;`}
		>
			{#each STARS as d, i (i)}
				<path {d} fill={GOLD} />
			{/each}
		</g>

		<!-- Blue wedges with red rays, letters band included -->
		<g>
			{#each wedges as w (w.sign.index)}
				<path
					class="wedge"
					class:is-selected={selectedSign === w.sign.index}
					d={w.path}
					data-index={w.sign.index}
					data-letters={w.sign.letters}
					data-phrase={w.sign.phrase}
					fill={selectedSign === w.sign.index ? RED : BLUE}
					stroke={selectedSign === w.sign.index ? GOLD : RED}
					stroke-width={selectedSign === w.sign.index ? 3 : 2.2}
					stroke-linejoin="round"
					role="button"
					tabindex="0"
					aria-label={`${w.sign.name}, ${w.sign.letters}, ${w.sign.phrase}`}
					aria-pressed={selectedSign === w.sign.index}
					on:click={() => selectWedge(w.sign.index)}
					on:keydown={(e) => onWedgeKeydown(e, w.sign.index)}
				/>
			{/each}
		</g>

		<!-- Red circular borders: outer rim, star-ring edge, letter-band edge -->
		<g pointer-events="none" style="pointer-events:none;" fill="none" stroke={RED}>
			<circle cx={CX} cy={CY} r={R_OUTER} stroke-width="9" />
			<circle cx={CX} cy={CY} r={R_OUTER - 5.5} stroke-width="1.2" />
			<circle cx={CX} cy={CY} r={R_WEDGE} stroke-width="3.4" />
			<circle cx={CX} cy={CY} r={R_LETTER_INNER} stroke-width="2.4" />
		</g>

		<!-- Aspect lines across the wheel -->
		{#if showAspects}
			<g class="aspects" pointer-events="none" style="pointer-events:none;">
				{#each aspectLines as line (`${line.a}-${line.b}`)}
					<line
						x1={f(line.x1)}
						y1={f(line.y1)}
						x2={f(line.x2)}
						y2={f(line.y2)}
						stroke={GOLD}
						stroke-width="1"
						opacity="0.3"
					/>
				{/each}
			</g>
		{/if}

		<!-- Wedge labels: Greek letter pair, phrase, zodiac glyph -->
		<g class="wheel-text" pointer-events="none" style="pointer-events:none; user-select:none;">
			{#each wedges as w (w.sign.index)}
				{#each w.letters as letter (letter.char)}
					<text
						x={f(letter.x)}
						y={f(letter.y)}
						transform={`rotate(${f(letter.rotation)} ${f(letter.x)} ${f(letter.y)})`}
						text-anchor="middle"
						dominant-baseline="central"
						font-family={SERIF_FONT}
						font-size="24"
						font-weight="600"
						fill={GOLD}
					>
						{letter.char}
					</text>
				{/each}
				{#each w.phraseLines as line (line.text)}
					<text
						x={f(line.x)}
						y={f(line.y)}
						transform={`rotate(${f(line.rotation)} ${f(line.x)} ${f(line.y)})`}
						text-anchor="middle"
						dominant-baseline="central"
						font-family={SERIF_FONT}
						font-size="10.4"
						font-weight="600"
						fill={GOLD}
					>
						{line.text}
					</text>
				{/each}
				<text
					x={f(w.glyphPos.x)}
					y={f(w.glyphPos.y)}
					text-anchor="middle"
					dominant-baseline="central"
					font-family={GLYPH_FONT}
					font-size="15"
					fill={GOLD}
				>
					{w.sign.glyph}
				</text>
			{/each}
		</g>

		<!-- Center point where the red rays meet -->
		<circle cx={CX} cy={CY} r="3.6" fill={RED} pointer-events="none" />

		<!-- Ascendant marker on the rim -->
		<g pointer-events="none" style="pointer-events:none;">
			<polygon
				points={`${f(ascTip.x)},${f(ascTip.y)} ${f(ascLeft.x)},${f(ascLeft.y)} ${f(ascRight.x)},${f(ascRight.y)}`}
				fill={GOLD}
				stroke={RED}
				stroke-width="0.9"
			/>
			<text
				x={f(ascLabel.x)}
				y={f(ascLabel.y)}
				text-anchor="middle"
				dominant-baseline="central"
				font-family={SERIF_FONT}
				font-size="10"
				font-weight="700"
				letter-spacing="0.7"
				fill={GOLD}
			>
				ASC
			</text>
		</g>

		<!-- Planets, gold on the wedges -->
		<g class="planets" pointer-events="none" style="pointer-events:none; user-select:none;">
			{#each planetPoints as p (p.placement.key)}
				<g>
					<title>
						{p.placement.name} — {SIGNS[p.placement.signIndex].name}
						{p.placement.degree.toFixed(1)}°{p.placement.retrograde ? ' ℞' : ''}
					</title>
					<text
						x={f(p.x)}
						y={f(p.y)}
						text-anchor="middle"
						dominant-baseline="central"
						font-family={GLYPH_FONT}
						font-size="23"
						fill={GOLD}
						stroke={INK}
						stroke-width="2.8"
						stroke-linejoin="round"
						paint-order="stroke"
					>
						{p.placement.glyph}
					</text>
					{#if p.placement.retrograde}
						<text
							x={f(p.x + 10)}
							y={f(p.y - 8)}
							text-anchor="middle"
							dominant-baseline="central"
							font-family={SERIF_FONT}
							font-size="9"
							font-weight="700"
							fill={GOLD}
						>
							℞
						</text>
					{/if}
				</g>
			{/each}
		</g>
	</svg>
</div>

<style>
	.wheel-wrap {
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.stars {
		transform-box: view-box;
		transform-origin: 50% 50%;
		animation: thema-stars-spin 360s linear infinite;
	}
	@keyframes thema-stars-spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(-360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stars {
			animation: none;
		}
	}
	.wedge {
		pointer-events: all;
		cursor: pointer;
		transition: opacity 0.15s ease;
	}
	.wedge:hover {
		opacity: 0.88;
	}
	.wedge:focus,
	.wedge:focus-visible {
		outline: none !important;
	}
	.wedge:focus-visible {
		stroke: #f0d060;
		stroke-width: 3 !important;
	}
</style>
