<script lang="ts">
	const innerDisc = '/img/articles/deities-inner-disc.webp';
	const outerFrame = '/img/articles/deities-outer-frame.webp';
</script>

<figure class="dendera-figure">
	<div
		class="dendera-stars"
		role="img"
		aria-label="The Dendera zodiac in stars: the starry inner disc turning slowly counterclockwise inside the outer frame of deities holding up the sky"
	>
		<img class="outer-frame" src={outerFrame} alt="" />
		<img class="inner-disc" src={innerDisc} alt="" />
	</div>
	<figcaption>
		A re-creation of the Dendera zodiac represented in stars, whose outer ring carries the
		thirty-six decans. After the sandstone bas-relief, c. 50 BCE. Musée du Louvre, D 38 / E
		13482.
	</figcaption>
</figure>

<style>
	.dendera-figure {
		margin: 24px 0;
	}

	.dendera-stars {
		position: relative;
		width: min(100%, 720px);
		aspect-ratio: 1200 / 1148;
		margin: 0 auto;
		background: #000;
		overflow: hidden;
		border-radius: 12px;
	}

	.outer-frame {
		position: absolute;
		inset: 0;
		z-index: 2;
		width: 100%;
		height: 100%;
		object-fit: fill;
		display: block;
		mix-blend-mode: screen;
	}

	/* Centered in the outer frame's opening; the disc's 900px image has its
	   circular boundary filling the square crop (radius = 50% of width). */
	.inner-disc {
		position: absolute;
		left: 46.5%;
		top: 50.3%;
		z-index: 1;
		width: 58%;
		aspect-ratio: 1;
		height: auto;
		transform-origin: 50% 50%;
		border-radius: 50%;
		animation: dendera-spin 360s linear infinite;
		will-change: transform;
	}

	figcaption {
		max-width: 720px;
		margin: 8px auto 0;
		font-size: 0.8rem;
		line-height: 1.5;
		color: #8a8178;
		text-align: center;
	}

	/* Counterclockwise seen from below, like standing under the Dendera
	   ceiling with the north celestial pole at the center. */
	@keyframes dendera-spin {
		from {
			transform: translate(-50%, -50%) rotate(0deg);
		}
		to {
			transform: translate(-50%, -50%) rotate(-360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.inner-disc {
			animation: none;
			transform: translate(-50%, -50%);
		}
	}
</style>
