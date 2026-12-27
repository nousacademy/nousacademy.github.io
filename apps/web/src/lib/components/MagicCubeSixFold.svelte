<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { magicCube, magicCubeFaces, magicCubeParityFaces } from '$lib/magic/cubes';

	const cube = magicCube(6);
	if (!cube) throw new Error('Order 6 magic cube is unavailable');
	const faces = magicCubeFaces(cube);
	const parity = magicCubeParityFaces(6);
	if (!parity) throw new Error('Order 6 magic cube parity is unavailable');

	const FACE_NAMES = ['front', 'top', 'left', 'right', 'bottom'] as const;
	const coreCells = Array.from({ length: 16 }, (_, i) => i);

	const DURATION = 12000;
	const FLAT_SCALE = 0.34;
	const CUBE_SCALE = 0.92;

	type CubeState = {
		fold: number;
		scale: number;
		rx: number;
		ry: number;
		reveal: boolean;
	};

	export let revealCenterRequest = 0;

	let wrap: HTMLDivElement;
	let revealed = false;
	let lastRevealCenterRequest = 0;
	let isExpanded = true;
	let raf = 0;
	let reducedMotion = false;
	let dragging = false;
	let dragStartX = 0;
	let dragStartY = 0;
	let dragStartRx = 0;
	let dragStartRy = 0;
	let currentState: CubeState = {
		fold: 0,
		scale: FLAT_SCALE,
		rx: 0,
		ry: 0,
		reveal: false
	};

	function easeInOut(value: number): number {
		return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
	}

	function lerp(from: number, to: number, amount: number): number {
		return from + (to - from) * amount;
	}

	function applyState(state: CubeState) {
		currentState = state;
		wrap.style.setProperty('--fold', state.fold.toFixed(4));
		wrap.style.setProperty('--scale', state.scale.toFixed(4));
		wrap.style.setProperty('--rx', `${state.rx.toFixed(3)}deg`);
		wrap.style.setProperty('--ry', `${state.ry.toFixed(3)}deg`);
		if (revealed !== state.reveal) revealed = state.reveal;
		const expanded = state.fold < 0.5;
		if (isExpanded !== expanded) isExpanded = expanded;
	}

	function animateTo(target: CubeState) {
		cancelAnimationFrame(raf);
		const from = { ...currentState };
		if (reducedMotion) {
			applyState(target);
			return;
		}
		const started = performance.now();
		const duration = 650;
		const step = (now: number) => {
			const raw = Math.min(1, (now - started) / duration);
			const p = easeInOut(raw);
			applyState({
				fold: lerp(from.fold, target.fold, p),
				scale: lerp(from.scale, target.scale, p),
				rx: lerp(from.rx, target.rx, p),
				ry: lerp(from.ry, target.ry, p),
				reveal: target.reveal
			});
			if (raw < 1) raf = requestAnimationFrame(step);
		};
		raf = requestAnimationFrame(step);
	}

	function onPointerDown(event: PointerEvent) {
		if (event.button !== 0 && event.pointerType === 'mouse') return;
		cancelAnimationFrame(raf);
		raf = 0;
		dragging = true;
		dragStartX = event.clientX;
		dragStartY = event.clientY;
		dragStartRx = currentState.rx;
		dragStartRy = currentState.ry;
		try {
			(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
		} catch {
			// Pointer capture can fail for synthetic events.
		}
	}

	function onPointerMove(event: PointerEvent) {
		if (!dragging) return;
		const dx = event.clientX - dragStartX;
		const dy = event.clientY - dragStartY;
		applyState({
			...currentState,
			rx: dragStartRx - dy * 0.45,
			ry: dragStartRy + dx * 0.45
		});
	}

	function endDrag(event: PointerEvent) {
		if (!dragging) return;
		dragging = false;
		try {
			(event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
		} catch {
			// Ignore failed pointer capture release.
		}
	}

	$: if (revealCenterRequest !== lastRevealCenterRequest) {
		lastRevealCenterRequest = revealCenterRequest;
		revealCenter();
	}

	export function revealCenter() {
		cancelAnimationFrame(raf);
		raf = 0;
		animateTo({ fold: 1, scale: CUBE_SCALE, rx: 0, ry: 0, reveal: true });
	}

	function toggleReveal() {
		cancelAnimationFrame(raf);
		raf = 0;
		animateTo({ ...currentState, reveal: !revealed });
	}

	function toggleFold() {
		if (isExpanded) {
			animateTo({ fold: 1, scale: CUBE_SCALE, rx: 0, ry: 0, reveal: false });
		} else {
			animateTo({ fold: 0, scale: FLAT_SCALE, rx: 0, ry: 0, reveal: false });
		}
	}

	onMount(() => {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reducedMotion) {
			applyState({ fold: 1, scale: CUBE_SCALE, rx: 0, ry: 0, reveal: true });
			return;
		}

		const started = performance.now();
		const frame = (now: number) => {
			const t = ((now - started) % DURATION) / DURATION;
			let fold = 0;
			let scale = FLAT_SCALE;
			let rx = 0;
			let ry = 0;
			let reveal = false;

			if (t < 0.08) {
				// Hold the flat unfolded net.
			} else if (t < 0.3) {
				// Fold the net into the 6×6×6 cube while easing closer.
				const p = easeInOut((t - 0.08) / 0.22);
				fold = p;
				scale = lerp(FLAT_SCALE, 0.88, p);
			} else if (t < 0.4) {
				fold = 1;
				scale = lerp(0.88, CUBE_SCALE, easeInOut((t - 0.3) / 0.1));
				rx = -10 * Math.sin(Math.PI * ((t - 0.3) / 0.1));
			} else if (t < 0.58) {
				// Full turn around the vertical axis.
				const p = easeInOut((t - 0.4) / 0.18);
				fold = 1;
				scale = CUBE_SCALE;
				ry = 360 * p;
				rx = -10 * Math.sin(Math.PI * p);
			} else if (t < 0.76) {
				// Settle at the front and reveal the hidden 4×4×4 centre.
				fold = 1;
				scale = CUBE_SCALE + 0.04 * Math.sin(Math.PI * ((t - 0.58) / 0.18));
				ry = 360;
				reveal = true;
			} else if (t < 0.82) {
				fold = 1;
				scale = CUBE_SCALE;
				ry = 360;
			} else if (t < 0.96) {
				// Unfold back into the flat net.
				const p = easeInOut((t - 0.82) / 0.14);
				fold = 1 - p;
				scale = lerp(CUBE_SCALE, FLAT_SCALE, p);
				ry = 360;
			} else {
				scale = FLAT_SCALE;
				ry = 360;
			}

			if (wrap) applyState({ fold, scale, rx, ry, reveal });
			raf = requestAnimationFrame(frame);
		};

		raf = requestAnimationFrame(frame);
	});

	onDestroy(() => {
		if (raf) cancelAnimationFrame(raf);
	});
</script>

<div
	class="wrap"
	class:reveal={revealed}
	bind:this={wrap}
	role="img"
	aria-label="Animated 6 by 6 by 6 magic cube folding from its net into a cube, rotating, and revealing its hidden 4 by 4 by 4 interior of 64 cells"
>
	<div
		class="scene"
		class:is-dragging={dragging}
		aria-hidden="true"
		on:pointerdown={onPointerDown}
		on:pointermove={onPointerMove}
		on:pointerup={endDrag}
		on:pointercancel={endDrag}
	>
		<div class="world">
			{#each FACE_NAMES as name (name)}
				<div class={`face ${name}`}>
					{#each faces[name] as row, rowIndex}
						{#each row as value, colIndex}
							<div
								class="cell"
								class:odd={parity[name][rowIndex][colIndex] === 1}
								class:even={parity[name][rowIndex][colIndex] === 0}
							>
								{value}
							</div>
						{/each}
					{/each}

					{#if name === 'bottom'}
						<div class="face back">
							<div class="back-inner">
								{#each faces.back as row, rowIndex}
									{#each row as value, colIndex}
										<div
											class="cell"
											class:odd={parity.back[rowIndex][colIndex] === 1}
											class:even={parity.back[rowIndex][colIndex] === 0}
										>
											{value}
										</div>
									{/each}
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{/each}

			<div class="core">
				<div class="core-face core-front">
					{#each coreCells as i (i)}<i></i>{/each}
				</div>
				<div class="core-face core-back">
					{#each coreCells as i (i)}<i></i>{/each}
				</div>
				<div class="core-face core-right">
					{#each coreCells as i (i)}<i></i>{/each}
				</div>
				<div class="core-face core-left">
					{#each coreCells as i (i)}<i></i>{/each}
				</div>
				<div class="core-face core-top">
					{#each coreCells as i (i)}<i></i>{/each}
				</div>
				<div class="core-face core-bottom">
					{#each coreCells as i (i)}<i></i>{/each}
				</div>
				<div class="core-label">64<small>4³ INTERIOR</small></div>
			</div>
		</div>
	</div>

	<div class="controls">
		<button type="button" class="fold-toggle" on:click={toggleFold}>
			{isExpanded ? 'Fold into cube' : 'Expand'}
		</button>
		<button type="button" class="fold-toggle" on:click={toggleReveal}>
			{revealed ? 'Hide 64' : 'Reveal 64'}
		</button>
	</div>
</div>

<style>
	.wrap {
		--fold: 0;
		--scale: 0.34;
		--rx: 0deg;
		--ry: 0deg;
		background: #f6f0e4;
		border-radius: 18px;
		padding: 16px;
		overflow: hidden;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
		margin-top: 70px;
		padding: 0 0 6px;
	}

	.fold-toggle {
		padding: 8px 18px;
		border: 1px solid #221420;
		border-radius: 999px;
		background: #221420;
		color: #f6f0e4;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		font-size: 0.82rem;
		font-weight: 500;
		line-height: 1.2;
		cursor: pointer;
		transition:
			background 120ms ease,
			transform 120ms ease;
	}

	.fold-toggle:hover {
		background: #3a251f;
	}

	.fold-toggle:active {
		transform: translateY(1px);
	}

	.scene {
		height: 470px;
		display: grid;
		place-items: center;
		perspective: 1200px;
		touch-action: none;
		user-select: none;
		cursor: grab;
	}

	.scene.is-dragging {
		cursor: grabbing;
	}

	.world {
		position: relative;
		width: 300px;
		height: 300px;
		transform-style: preserve-3d;
		transform: scale(var(--scale)) rotateX(var(--rx)) rotateY(var(--ry));
	}

	.face {
		position: absolute;
		width: 300px;
		height: 300px;
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		grid-template-rows: repeat(6, 1fr);
		transform-style: preserve-3d;
		backface-visibility: visible;
		transition: opacity 0.35s ease;
	}

	.cell {
		display: grid;
		place-items: center;
		border: 1px solid #5b4354;
		font-size: 15px;
		font-weight: 750;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.odd {
		background: #fff;
		color: #221420;
	}

	/* Match the order-6 square: Sun gold for even cells. */
	.even {
		background: #e9a91a;
		color: #241a00;
	}

	.front {
		left: 0;
		top: 0;
		transform: translateZ(150px);
	}

	.top {
		left: 0;
		top: -300px;
		transform-origin: 50% 100%;
		transform: translateZ(150px) rotateX(calc(90deg * var(--fold)));
	}

	.bottom {
		left: 0;
		top: 300px;
		transform-origin: 50% 0;
		transform: translateZ(150px) rotateX(calc(-90deg * var(--fold)));
	}

	.left {
		left: -300px;
		top: 0;
		transform-origin: 100% 50%;
		transform: translateZ(150px) rotateY(calc(-90deg * var(--fold)));
	}

	.right {
		left: 300px;
		top: 0;
		transform-origin: 0 50%;
		transform: translateZ(150px) rotateY(calc(90deg * var(--fold)));
	}

	/* Back is nested inside Bottom, hinged to Bottom's far edge. */
	.back {
		left: 0;
		top: 300px;
		transform-origin: 50% 0;
		transform: rotateX(calc(-90deg * var(--fold)));
	}

	.back-inner {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		grid-template-rows: repeat(6, 1fr);
		transform: rotate(180deg);
		transform-origin: 50% 50%;
	}

	.core {
		position: absolute;
		left: 50px;
		top: 50px;
		width: 200px;
		height: 200px;
		transform-style: preserve-3d;
		opacity: 0;
		transition: opacity 0.35s ease;
		pointer-events: none;
	}

	.core-face {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(4, 1fr);
		background: rgba(122, 18, 48, 0.88);
		border: 2px solid #ffd166;
	}

	.core-face i {
		border: 1px solid rgba(255, 209, 102, 0.55);
	}

	.core-front {
		transform: translateZ(100px);
	}

	.core-back {
		transform: rotateY(180deg) translateZ(100px);
	}

	.core-right {
		transform: rotateY(90deg) translateZ(100px);
	}

	.core-left {
		transform: rotateY(-90deg) translateZ(100px);
	}

	.core-top {
		transform: rotateX(90deg) translateZ(100px);
	}

	.core-bottom {
		transform: rotateX(-90deg) translateZ(100px);
	}

	.core-label {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%) translateZ(104px);
		color: #fff;
		text-align: center;
		font-size: 34px;
		font-weight: 800;
		line-height: 1;
		text-shadow: 0 2px 8px #000;
	}

	.core-label small {
		display: block;
		margin-top: 7px;
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.12em;
	}

	.reveal .face {
		opacity: 0.24;
	}

	/* Clear the front shell so the 4×4×4 interior reads cleanly. */
	.reveal .face.front {
		opacity: 0;
	}

	.reveal .core {
		opacity: 1;
	}

	@media (max-width: 600px) {
		.scene {
			height: 420px;
		}

		.cell {
			font-size: 13px;
		}
	}
</style>
