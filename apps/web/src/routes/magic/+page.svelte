<script lang="ts">
	import MagicTriangle from '$lib/components/MagicTriangle.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Explore the magic tools of Nous Academy — number, letter, and planetary correspondences rendered as interactive diagrams.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Magic — Nous Academy',
		description,
		url: `${SITE_URL}/magic`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		hasPart: [
			{
				'@type': 'WebPage',
				name: 'Magic Squares — Nous Academy',
				url: `${SITE_URL}/magic/squares`
			}
		]
	};
</script>

<Seo title="Magic — Nous Academy" {description} path="/magic" {jsonLd} />

<section class="magic-index" aria-labelledby="magic-title">
	<header class="magic-hero">
		<div class="magic-hero-copy">
			<h1 id="magic-title">Magic</h1>
			<p class="lead">
				Number, letter, and planetary correspondences rendered as interactive diagrams.
			</p>
		</div>

		<MagicTriangle />
	</header>

	<h2 id="magic-tools-title">Explore</h2>
	<div class="tool-cards" aria-labelledby="magic-tools-title">
		<a class="tool-card" href="/magic/squares">
			<span class="eyebrow">Tool</span>
			<h3>Magic Squares</h3>
			<p>
				Generate normal magic squares from 3×3 to 10×10 with planetary colors, Arabic, Greek
				Ionian, and Proto-Canaanite numerals, Cratylus letter meanings, and magic-constant
				readings.
			</p>
			<span class="card-link">Open Squares →</span>
		</a>
	</div>
</section>

<style>
	.magic-index {
		max-width: 760px;
		margin: 22px auto 0;
		padding: 0 20px 64px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #3d3832;
	}

	h1 {
		margin: 0 0 14px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.9rem;
		font-weight: 600;
		line-height: 1.15;
		color: #221420;
	}

	.lead {
		margin: 0;
		font-size: 0.95rem;
		line-height: 1.7;
	}

	.magic-hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
		text-align: center;
	}

	.magic-hero-copy {
		flex: 0 1 auto;
		min-width: 0;
		max-width: 520px;
	}

	h2 {
		margin: 28px 0 12px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.15rem;
		font-weight: 600;
		color: #221420;
	}

	.tool-cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 14px;
	}

	.tool-card {
		display: block;
		padding: 18px;
		border: 1px solid #e4d9c5;
		border-radius: 14px;
		background: linear-gradient(180deg, #fffdf8, #f8f3e9);
		color: inherit;
		text-decoration: none;
		transition:
			border-color 120ms ease,
			transform 120ms ease;
	}

	.tool-card:hover {
		border-color: #c9a86a;
		transform: translateY(-1px);
	}

	.eyebrow {
		margin: 0;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	.tool-card h3 {
		margin: 8px 0 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.2rem;
		font-weight: 600;
		color: #221420;
	}

	.tool-card p {
		margin: 8px 0 0;
		font-size: 0.87rem;
		line-height: 1.55;
	}

	.card-link {
		display: inline-block;
		margin-top: 14px;
		font-size: 0.84rem;
		font-weight: 500;
		color: #7a5c28;
	}

	@media (max-width: 600px) {
		.magic-index {
			padding: 0 12px 48px;
		}

		.tool-cards {
			grid-template-columns: 1fr;
		}
	}
</style>
