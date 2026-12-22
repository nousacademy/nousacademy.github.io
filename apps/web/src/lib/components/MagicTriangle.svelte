<script lang="ts">
	import MagicCube from '$lib/components/MagicCube.svelte';
	import { magicSquare } from '$lib/magic/squares';

	export let size = 130;

	// 3×3 Saturn, 4×4 Jupiter, and 5×5 Mars magic squares, Arabic numerals
	const loShu = magicSquare(3).flat();
	const jupiter = magicSquare(4).flat();
	const mars = magicSquare(5).flat();
</script>

<figure class="tri-wrap" style={`--tri-w:${size}px`}>
	<div class="tri-canvas">
		<div
			class="tri-figure"
			role="group"
			aria-label="Right triangle with legs 3 and 4 and hypotenuse 5; each side is a link to its matching 3 by 3, 4 by 4, or 5 by 5 magic square"
		>
			<div class="tri-outer"><div class="tri-inner"></div></div>
			<a
				class="tri-center"
				href="/magic/squares"
				aria-label="Open Magic Squares"
				title="Open Magic Squares"
			></a>
			<a
				class="tri-square"
				href="/magic/squares?grid=3x3"
				aria-label="Open the 3 by 3 magic square"
				title="Open 3×3 Magic Square"
			>
				{#each loShu as n}
					<span class:tri-cell--odd={n % 2 === 1}>{n}</span>
				{/each}
			</a>
			<a
				class="tri-square tri-square--base"
				href="/magic/squares?grid=4x4"
				aria-label="Open the 4 by 4 magic square"
				title="Open 4×4 Magic Square"
			>
				{#each jupiter as n}
					<span class:tri-cell--odd={n % 2 === 1}>{n}</span>
				{/each}
			</a>
			<a
				class="tri-square tri-square--hyp"
				href="/magic/squares?grid=5x5"
				aria-label="Open the 5 by 5 magic square"
				title="Open 5×5 Magic Square"
			>
				{#each mars as n}
					<span class:tri-cell--odd={n % 2 === 1}>{n}</span>
				{/each}
			</a>
		</div>
	</div>
	<figcaption class="tri-caption">
		<p class="tri-caption-title">The 3-4-5 Triangle, according to Plutarch</p>
		<p>3<sup>2</sup> The upright, Osiris. First perfect odd number, male, origin, logos.</p>
		<p>4<sup>2</sup> The base, Isis. Square of the even 2, female, receptacle, matter that receives form.</p>
		<p>
			5<sup>2</sup> The hypotenuse, Horus. Offspring of both, made of 3 and 2, resembling father and mother,
			the perceptible cosmos.
		</p>
		<MagicCube />
		<p class="tri-caption-title">The 3-4-5-6 Cube</p>
		<p>3<sup>3</sup> Osiris cubed. Logos given volume, origin made solid.</p>
		<p>4<sup>3</sup> Isis cubed. Receptacle given volume, matter made solid.</p>
		<p>5<sup>3</sup> Horus cubed. Offspring given volume, perceptible cosmos made solid.</p>
		<p>
			6<sup>3</sup> Father, mother, and child, dissolved to unit and reseated together, fill the Throne of Horus
			exactly, nothing left over, nothing missing.
		</p>
	</figcaption>
</figure>

<style>
	.tri-wrap {
		--tri-effective-w: var(--tri-w, 130px);
		flex: 0 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: fit-content;
		max-width: 100%;
		margin: 0;
	}

	.tri-canvas {
		padding: calc(var(--tri-effective-w) + 8px) calc(var(--tri-effective-w) * 0.75 + 12px)
			calc(var(--tri-effective-w) + 16px) calc(var(--tri-effective-w) * 0.75 + 12px);
	}

	.tri-caption {
		width: 100%;
		margin: 0;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		font-size: 0.78rem;
		line-height: 1.5;
		color: #3d3832;
		text-align: left;
	}

	.tri-caption p {
		margin: 0;
	}

	.tri-caption p + p {
		margin-top: 3px;
	}

	.tri-caption .tri-caption-title {
		margin-bottom: 5px;
		font-weight: 600;
		color: #221420;
	}

	.tri-figure {
		position: relative;
		width: var(--tri-effective-w);
		max-width: 100%;
		aspect-ratio: 4 / 3;
	}

	.tri-outer {
		position: absolute;
		inset: 0;
		background: #6e6e6e;
		clip-path: polygon(0 0, 0 100%, 100% 100%);
	}

	.tri-inner {
		position: absolute;
		inset: 0;
		background: #c9daef;
		clip-path: polygon(2px 4px, 2px calc(100% - 2px), calc(100% - 6px) calc(100% - 2px));
	}

	.tri-center {
		position: absolute;
		inset: 0;
		z-index: 1;
		clip-path: polygon(0 0, 0 100%, 100% 100%);
		cursor: pointer;
		text-decoration: none;
		transition: background 120ms ease;
	}

	.tri-center:hover,
	.tri-center:focus-visible {
		background: rgba(255, 255, 255, 0.14);
		outline: none;
	}

	.tri-square {
		position: absolute;
		z-index: 2;
		right: 100%;
		top: 0;
		width: calc(var(--tri-effective-w) * 0.75);
		height: calc(var(--tri-effective-w) * 0.75);
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		grid-template-rows: repeat(3, 1fr);
		background: #161616;
		color: #fff;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			sans-serif;
		font-size: calc(var(--tri-effective-w) * 0.08);
		font-weight: 600;
		line-height: 1;
		text-decoration: none;
		cursor: pointer;
		transition: filter 120ms ease;
	}

	.tri-square:hover,
	.tri-square:focus-visible {
		filter: brightness(1.1);
		outline: 2px solid #221420;
		outline-offset: 2px;
	}

	.tri-square span {
		display: grid;
		place-items: center;
	}

	.tri-square .tri-cell--odd {
		background: #fff;
		color: #000;
	}

	.tri-square--base {
		right: auto;
		left: 0;
		top: 100%;
		width: var(--tri-effective-w);
		height: var(--tri-effective-w);
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(4, 1fr);
		background: #5e35b1;
	}

	.tri-square--hyp {
		left: 0;
		top: 0;
		right: auto;
		width: calc(var(--tri-effective-w) * 1.25);
		height: calc(var(--tri-effective-w) * 1.25);
		grid-template-columns: repeat(5, 1fr);
		grid-template-rows: repeat(5, 1fr);
		background: #a5281b;
		transform-origin: 0 0;
		transform: rotate(36.86989765deg) translateY(-100%);
	}

	@media (max-width: 600px) {
		.tri-wrap {
			--tri-effective-w: min(var(--tri-w, 130px), 100px);
		}
	}
</style>
