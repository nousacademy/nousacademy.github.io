<script lang="ts">
	import { SIGNS, type Aspect, type Placement } from '$lib/magic/thema';

	export let planets: Placement[] = [];
	export let ascendant = 0;
	export let aspects: Aspect[] = [];
	export let caption = '';
	export let showCaption = false;

	const CX = 320;
	const CY = 320;
	const R = 242;

	const GOLD = '#f0d060';
	const RED = '#a63a2e';
	const PLUM = '#221420';

	const GLYPH_FONT =
		"'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif";
	const SERIF_FONT =
		"'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif";

	const ASPECT_OPACITY: Record<string, number> = {
		conjunction: 0.9,
		opposition: 0.9,
		trine: 0.55,
		square: 0.55,
		sextile: 0.35
	};

	type Point = { x: number; y: number };

	function polar(radius: number, angleDeg: number): Point {
		const a = (angleDeg * Math.PI) / 180;
		return { x: CX + radius * Math.cos(a), y: CY + radius * Math.sin(a) };
	}

	function f(n: number): string {
		return n.toFixed(2);
	}

	// Same 180° offset as the wheel: longitude zero (Aries) sits at the left
	// horizon and signs proceed clockwise in wheel order.
	function longitudeAngle(lon: number): number {
		return 180 + lon;
	}

	$: planetPoints = planets.map((p) => {
		const pt = polar(R, longitudeAngle(p.longitude));
		return { placement: p, x: pt.x, y: pt.y };
	});

	$: pointByKey = new Map(planetPoints.map((p) => [p.placement.key, p]));

	$: aspectLines = aspects
		.map((aspect) => {
			const a = pointByKey.get(aspect.a);
			const b = pointByKey.get(aspect.b);
			if (!a || !b) return null;
			return {
				key: `${aspect.a}-${aspect.b}`,
				type: aspect.type,
				x1: a.x,
				y1: a.y,
				x2: b.x,
				y2: b.y,
				opacity: ASPECT_OPACITY[aspect.type] ?? 0.35
			};
		})
		.filter((line): line is NonNullable<typeof line> => line !== null);

	$: ascAngle = longitudeAngle(ascendant);
	$: ascTip = polar(R - 7, ascAngle);
	$: ascLeft = polar(R + 9, ascAngle - 2.4);
	$: ascRight = polar(R + 9, ascAngle + 2.4);
	$: ascLabel = polar(R + 20, ascAngle);
</script>

<div class="sigil-wrap">
	<svg
		id="thema-sigil-svg"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 640 640"
		width="640"
		height="640"
		role="img"
		aria-label="Chart sigil: planet points on the ecliptic circle with aspect lines"
	>
		<rect x="0" y="0" width="640" height="640" fill={PLUM} />

		<!-- Ecliptic circle -->
		<circle cx={CX} cy={CY} r={R} fill="none" stroke={GOLD} stroke-width="1.6" />

		<!-- Aspect lines: one gold color, opacity varies by aspect type -->
		<g class="sigil-aspects" pointer-events="none" style="pointer-events:none;">
			{#each aspectLines as line (line.key)}
				<line
					x1={f(line.x1)}
					y1={f(line.y1)}
					x2={f(line.x2)}
					y2={f(line.y2)}
					stroke={GOLD}
					stroke-width="1.5"
					opacity={line.opacity}
				/>
			{/each}
		</g>

		<!-- Ascendant marker on the circle, matching the wheel marker -->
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
				font-size="9.5"
				font-weight="700"
				letter-spacing="0.6"
				fill={GOLD}
			>
				ASC
			</text>
		</g>

		<!-- Planet points and glyphs at exact ecliptic longitudes -->
		<g class="sigil-planets" pointer-events="none" style="pointer-events:none; user-select:none;">
			{#each planetPoints as p (p.placement.key)}
				<g>
					<title>
						{p.placement.name} — {SIGNS[p.placement.signIndex].name}
						{p.placement.degree.toFixed(1)}°{p.placement.retrograde ? ' ℞' : ''}
					</title>
					<circle cx={f(p.x)} cy={f(p.y)} r="2.4" fill={GOLD} />
					<text
						x={f(p.x)}
						y={f(p.y)}
						text-anchor="middle"
						dominant-baseline="central"
						font-family={GLYPH_FONT}
						font-size="19"
						fill={GOLD}
						stroke={PLUM}
						stroke-width="2.6"
						paint-order="stroke"
					>
						{p.placement.glyph}
					</text>
					{#if p.placement.retrograde}
						<text
							x={f(p.x + 9)}
							y={f(p.y - 7)}
							text-anchor="middle"
							dominant-baseline="central"
							font-family={SERIF_FONT}
							font-size="8"
							font-weight="700"
							fill={GOLD}
						>
							℞
						</text>
					{/if}
				</g>
			{/each}
		</g>

		{#if showCaption && caption}
			<text
				id="thema-sigil-caption"
				x={CX}
				y="606"
				text-anchor="middle"
				font-family={SERIF_FONT}
				font-size="17"
				letter-spacing="0.4"
				fill={GOLD}
			>
				{caption}
			</text>
		{/if}
	</svg>
</div>

<style>
	.sigil-wrap {
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
