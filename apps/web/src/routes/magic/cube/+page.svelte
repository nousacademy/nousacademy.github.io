<script lang="ts">
	import { onMount } from 'svelte';
	import { Select } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { escort } from '$lib/analytics';
	import {
		MAGIC_CUBE_ORDERS,
		magicCube,
		magicCubeConstant,
		magicCubeFaces,
		magicCubeParityFaces,
		type CubeFaceName,
		type MagicCubeOrder
	} from '$lib/magic/cubes';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Generate normal 3D magic cubes from order 1 to 6 — every row, column, pillar, and space diagonal sums to the same magic constant.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'Magic Cubes — Nous Academy',
		description,
		url: `${SITE_URL}/magic/cube`,
		applicationCategory: 'EducationalApplication',
		operatingSystem: 'Any',
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};

	const FACE_LAYOUT: { name: CubeFaceName; label: string }[] = [
		{ name: 'top', label: 'Top' },
		{ name: 'left', label: 'Left' },
		{ name: 'front', label: 'Front' },
		{ name: 'right', label: 'Right' },
		{ name: 'bottom', label: 'Bottom' },
		{ name: 'back', label: 'Back' }
	];

	const orders = MAGIC_CUBE_ORDERS;
	const items = orders.map((n) => ({ value: String(n), label: `${n}×${n}×${n}` }));

	let orderValue = '3';

	// Read ?order=1..6 on the client; searchParams is unavailable at prerender.
	$: if (browser) {
		const requested = Number($page.url.searchParams.get('order'));
		if (MAGIC_CUBE_ORDERS.includes(requested as MagicCubeOrder)) {
			orderValue = String(requested);
		}
	}

	$: order = Number(orderValue) as MagicCubeOrder;
	$: cube = magicCube(order);
	$: faces = cube ? magicCubeFaces(cube) : null;
	$: parityFaces = cube ? magicCubeParityFaces(order) : null;
	$: constant = magicCubeConstant(order);
	$: cellCount = order ** 3;

	onMount(() => {
		if (browser) {
			escort('magic_cube_view', { path: '/magic/cube', cube_order: Number(orderValue) });
		}
	});

	function onOrderChange(value: string) {
		const next = Number(value);
		if (!MAGIC_CUBE_ORDERS.includes(next as MagicCubeOrder)) return;
		orderValue = String(next);
		escort('magic_cube_order', { path: '/magic/cube', cube_order: next });
		if (browser) {
			const url = new URL(window.location.href);
			url.searchParams.set('order', String(next));
			window.history.replaceState(window.history.state, '', url);
		}
	}
</script>

<Seo title="Magic Cubes — Nous Academy" {description} path="/magic/cube" {jsonLd} />

<section class="cube-page" aria-labelledby="cube-title">
	<div class="cube-head">
		<div>
			<h1 class="cube-title" id="cube-title">Magic Cubes</h1>
			<p class="cube-sub">
				{order}×{order}×{order} · {cellCount} cells · magic constant {constant}
			</p>
		</div>

		<div class="cube-controls">
			<div class="cube-control">
				<span class="cube-label" id="cube-order-label">Order</span>
				<Select.Root type="single" value={orderValue} onValueChange={onOrderChange} {items}>
					<Select.Trigger class="cube-trigger" aria-labelledby="cube-order-label">
						{order}×{order}×{order} <span class="cube-caret" aria-hidden="true">▾</span>
					</Select.Trigger>
					<Select.Portal>
						<Select.Content class="cube-content">
							<Select.Viewport class="cube-viewport">
								{#each orders as n}
									<Select.Item value={String(n)} label={`${n}×${n}×${n}`} class="cube-item">
										{n}×{n}×{n}
									</Select.Item>
								{/each}
							</Select.Viewport>
						</Select.Content>
					</Select.Portal>
				</Select.Root>
			</div>
		</div>
	</div>

	{#if faces && parityFaces}
		<div class="cube-net-wrap">
			<div
				class={`cube-net cube-net--${order}`}
				style={`--n:${order}`}
				role="img"
				aria-label={`Unfolded magic cube of order ${order}: six ${order} by ${order} faces numbered 1 through ${cellCount}, with every line summing to ${constant}`}
			>
				{#each FACE_LAYOUT as face}
					<div class={`cube-face cube-face--${face.name}`}>
						<span class="cube-face-label">{face.label}</span>
						<div class="cube-grid">
							{#each faces[face.name] as row, rowIndex}
								{#each row as value, colIndex}
									<div
										class="cube-cell"
										class:cube-cell--even={parityFaces[face.name][rowIndex][colIndex] === 0}
									>
										{value}
									</div>
								{/each}
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	{:else}
		<div class="cube-message" role="note">
			<p><strong>No normal magic cube exists for order 2.</strong></p>
			<p>
				In a 2×2×2 cube, every line must pair complementary numbers summing to 9. Each cell has
				three distinct partners along its row, column, and pillar, which would force all three
				partners to hold the same value (9 − n) — impossible with the numbers 1–8.
			</p>
		</div>
	{/if}
</section>

<style>
	.cube-page {
		max-width: 640px;
		margin: 0 auto;
		padding: 28px 20px 56px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #3d3832;
	}

	.cube-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 16px;
		margin-bottom: 22px;
	}

	.cube-title {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.cube-sub {
		margin: 4px 0 0;
		font-size: 0.8rem;
		color: #8a8178;
	}

	.cube-controls {
		display: flex;
		align-items: center;
		gap: 14px;
		flex-wrap: wrap;
		justify-content: flex-end;
	}

	.cube-control {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.cube-label {
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #8a8178;
	}

	.cube-trigger {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-width: 108px;
		justify-content: space-between;
		font: inherit;
		font-size: 0.875rem;
		padding: 8px 10px;
		border-radius: 8px;
		border: 1px solid #ddd6ca;
		background: #fff;
		color: #1d1a16;
		cursor: pointer;
	}

	.cube-trigger:hover,
	.cube-trigger:focus-visible {
		background: #faf8f4;
		outline: none;
	}

	.cube-trigger:focus-visible {
		border-color: #1d1a16;
	}

	.cube-caret {
		font-size: 0.7rem;
		color: #8a8178;
	}

	/* Portalled, so these are plain global classes */
	:global(.cube-content) {
		z-index: 1000;
		min-width: 130px;
		padding: 4px;
		background: #fff;
		border: 1px solid #e5ded3;
		border-radius: 10px;
		box-shadow: 0 12px 32px rgba(40, 32, 20, 0.16);
	}

	:global(.cube-viewport) {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	:global(.cube-item) {
		padding: 7px 10px;
		border-radius: 6px;
		font-size: 0.85rem;
		color: #1d1a16;
		cursor: pointer;
		user-select: none;
		outline: none;
	}

	:global(.cube-item[data-highlighted]) {
		background: #f4f1ea;
	}

	:global(.cube-item[data-selected]) {
		background: #221420;
		color: #fff;
	}

	.cube-net-wrap {
		display: flex;
		justify-content: center;
		padding: 10px 0 6px;
	}

	.cube-net {
		--face-size: clamp(94px, 24vw, 150px);
		--cube-even: #111;
		--cube-even-ink: #fff;
		display: grid;
		grid-template-columns: repeat(3, var(--face-size));
		grid-template-rows: repeat(4, var(--face-size));
		grid-template-areas:
			'. top .'
			'left front right'
			'. bottom .'
			'. back .';
		width: max-content;
		padding-top: 12px;
	}

	.cube-face {
		position: relative;
	}

	.cube-face--top {
		grid-area: top;
	}

	.cube-face--left {
		grid-area: left;
	}

	.cube-face--front {
		grid-area: front;
	}

	.cube-face--right {
		grid-area: right;
	}

	.cube-face--bottom {
		grid-area: bottom;
	}

	.cube-face--back {
		grid-area: back;
	}

	.cube-face-label {
		position: absolute;
		z-index: 2;
		top: -10px;
		left: 50%;
		transform: translateX(-50%);
		padding: 0 5px;
		background: #f6f0e4;
		color: #6b6257;
		font-size: 0.6rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		line-height: 1.2;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.cube-grid {
		display: grid;
		grid-template-columns: repeat(var(--n), 1fr);
		grid-template-rows: repeat(var(--n), 1fr);
		width: 100%;
		height: 100%;
		gap: 1px;
		padding: 1px;
		box-sizing: border-box;
		background: #bdb6ab;
	}

	.cube-cell {
		display: grid;
		place-items: center;
		min-width: 0;
		min-height: 0;
		background: #fff;
		color: #111;
		font-weight: 600;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	/* Planetary even-cell colors match /magic/squares: Saturn 3 black,
	   Jupiter 4 violet, Mars 5 rust, Sun 6 gold. Odd cells stay white. */
	.cube-net--3 {
		--cube-even: #161616;
	}

	.cube-net--4 {
		--cube-even: #5e35b1;
	}

	.cube-net--5 {
		--cube-even: #a5281b;
	}

	.cube-net--6 {
		--cube-even: #e9a91a;
		--cube-even-ink: #241a00;
	}

	.cube-cell--even {
		background: var(--cube-even);
		color: var(--cube-even-ink);
	}

	.cube-net--1 .cube-cell {
		font-size: 1.5rem;
	}

	.cube-net--2 .cube-cell {
		font-size: 1.15rem;
	}

	.cube-net--3 .cube-cell {
		font-size: 0.95rem;
	}

	.cube-net--4 .cube-cell {
		font-size: 0.82rem;
	}

	.cube-net--5 .cube-cell {
		font-size: 0.68rem;
	}

	.cube-net--6 .cube-cell {
		font-size: 0.56rem;
	}

	.cube-message {
		max-width: 460px;
		margin: 12px auto 0;
		padding: 16px 18px;
		border-left: 3px solid #c9a86a;
		border-radius: 6px;
		background: #f8f6f1;
		font-size: 0.86rem;
		line-height: 1.6;
	}

	.cube-message p {
		margin: 0;
	}

	.cube-message p + p {
		margin-top: 8px;
	}

	@media (max-width: 600px) {
		.cube-page {
			padding: 22px 12px 48px;
		}

		.cube-net {
			--face-size: clamp(88px, 27vw, 120px);
		}

		.cube-net--5 .cube-cell {
			font-size: 0.63rem;
		}

		.cube-net--6 .cube-cell {
			font-size: 0.52rem;
		}
	}
</style>
