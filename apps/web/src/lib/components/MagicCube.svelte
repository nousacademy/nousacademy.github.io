<script lang="ts">
	// Visible faces of the assembled 6×6×6 cube, read row by row from the
	// reference projection (top, left, right). G = Osiris green (3³ = 27),
	// O = Isis orange (4³ = 64), M = Horus magenta (5³ = 125).
	const faces = [
		{
			name: 'top',
			rows: ['OOMMMM', 'OMMMMM', 'OMMMMM', 'OMMMMM', 'MMMMMM', 'MMMMMM']
		},
		{
			name: 'left',
			rows: ['OOOOMM', 'OOOOOO', 'GGOOOO', 'GGGGOO', 'GGGGGO', 'GGGGGG']
		},
		{
			name: 'right',
			rows: ['MMMMMM', 'OMMMMM', 'OMMMMM', 'OOMMMM', 'OOOMMM', 'GOOMMM']
		}
	] as const;

	const pieces = ['osiris', 'isis', 'horus'] as const;
</script>

<div
	class="cube-figure"
	role="img"
	aria-label="Assembled 6 by 6 by 6 cube: green Osiris 3 cubed equals 27, orange Isis 4 cubed equals 64, and magenta Horus 5 cubed equals 125 merged into one cube"
>
	<div class="cube-stage" aria-hidden="true">
		<div class="cube">
			{#each pieces as piece}
				<div class="cube-piece cube-piece--{piece}">
					{#each faces as face}
						<div class="cube-face cube-face--{face.name}">
							{#each face.rows as row}
								{#each row.split('') as cell}
									<span
										class="cube-cell"
										class:cube-cell--osiris={cell === 'G'}
										class:cube-cell--isis={cell === 'O'}
										class:cube-cell--horus={cell === 'M'}
										class:cube-cell--hidden={(cell === 'G' && piece !== 'osiris') ||
											(cell === 'O' && piece !== 'isis') ||
											(cell === 'M' && piece !== 'horus')}
									></span>
								{/each}
							{/each}
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.cube-figure {
		width: 100%;
		margin: 16px auto 0;
	}

	.cube-stage {
		position: relative;
		width: min(250px, 100%);
		aspect-ratio: 585 / 637;
		margin: 0 auto;
	}

	.cube {
		position: absolute;
		inset: 0;
	}

	.cube-piece {
		position: absolute;
		inset: 0;
		transform-origin: 50% 50%;
		animation-duration: 6.5s;
		animation-timing-function: cubic-bezier(0.45, 0, 0.25, 1);
		animation-iteration-count: infinite;
		will-change: transform;
	}

	.cube-piece--osiris {
		--explode-x: -34%;
		--explode-y: 22%;
		--piece-shadow: drop-shadow(1.6px 2px 0 #5c8c2c) drop-shadow(1.6px 2px 0 #3a521a)
			drop-shadow(1.6px 2px 0 #253611);
		animation-name: cube-explode-osiris;
	}

	.cube-piece--isis {
		--explode-x: -2%;
		--explode-y: -4%;
		--piece-shadow: drop-shadow(1.6px 2px 0 #b35417) drop-shadow(1.6px 2px 0 #7b3a0e)
			drop-shadow(1.6px 2px 0 #542609);
		animation-name: cube-explode-isis;
	}

	.cube-piece--horus {
		--explode-x: 34%;
		--explode-y: -18%;
		--piece-shadow: drop-shadow(1.6px 2px 0 #6d1d3f) drop-shadow(1.6px 2px 0 #4a1429)
			drop-shadow(1.6px 2px 0 #2e0b19);
		animation-name: cube-explode-horus;
	}

	@keyframes cube-explode-osiris {
		0%,
		10%,
		90%,
		100% {
			transform: translate(0, 0) scale(1);
			filter: drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)
				drop-shadow(0 0 0 transparent);
		}

		40%,
		60% {
			transform: translate(var(--explode-x), var(--explode-y)) scale(0.72);
			filter: var(--piece-shadow);
		}
	}

	@keyframes cube-explode-isis {
		0%,
		10%,
		90%,
		100% {
			transform: translate(0, 0) scale(1);
			filter: drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)
				drop-shadow(0 0 0 transparent);
		}

		40%,
		60% {
			transform: translate(var(--explode-x), var(--explode-y)) scale(0.72);
			filter: var(--piece-shadow);
		}
	}

	@keyframes cube-explode-horus {
		0%,
		10%,
		90%,
		100% {
			transform: translate(0, 0) scale(1);
			filter: drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)
				drop-shadow(0 0 0 transparent);
		}

		40%,
		60% {
			transform: translate(var(--explode-x), var(--explode-y)) scale(0.72);
			filter: var(--piece-shadow);
		}
	}

	/* Each face is a square 6×6 grid whose affine transform maps it onto its
	   projected parallelogram; all sizing is proportional to .cube-stage. */
	.cube-face {
		position: absolute;
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		grid-template-rows: repeat(6, 1fr);
		background: transparent;
		box-sizing: border-box;
		transform-origin: 0 0;
	}

	.cube-face--top {
		left: 0;
		top: 17.1115%;
		width: 44.4444%;
		height: 51.019%;
		z-index: 1;
		transform: matrix(1, -0.419231, 1, 0.273846, 0, 0);
		--cube-osiris: #7caf38;
		--cube-isis: #b95b17;
		--cube-horus: #772249;
	}

	.cube-face--left {
		left: 0;
		top: 17.1115%;
		width: 55.5556%;
		height: 67.5039%;
		z-index: 2;
		transform: matrix(1, 0.273846, 0, 1, 0, 0);
		--cube-osiris: #7caf38;
		--cube-isis: #d5691b;
		--cube-horus: #892754;
	}

	.cube-face--right {
		left: 55.5556%;
		top: 31.0832%;
		width: 44.4444%;
		height: 66.719%;
		z-index: 2;
		transform: matrix(1, -0.419231, 0, 1, 0, 0);
		--cube-osiris: #3a521a;
		--cube-isis: #64320c;
		--cube-horus: #411228;
	}

	.cube-cell {
		position: relative;
		display: block;
		min-width: 0;
		min-height: 0;
	}

	.cube-cell::after {
		content: '';
		position: absolute;
		inset: 0;
		border-top: 1px solid #1a0f17;
		border-left: 1px solid #1a0f17;
		pointer-events: none;
	}

	.cube-cell--osiris {
		background: var(--cube-osiris);
	}

	.cube-cell--isis {
		background: var(--cube-isis);
	}

	.cube-cell--horus {
		background: var(--cube-horus);
	}

	.cube-cell--hidden {
		visibility: hidden;
	}

	@media (max-width: 600px) {
		.cube-piece--osiris {
			--explode-x: -30%;
			--explode-y: 18%;
		}

		.cube-piece--horus {
			--explode-x: 30%;
			--explode-y: -15%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cube-piece {
			animation: none;
		}
	}
</style>
