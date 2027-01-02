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
			},
			{
				'@type': 'WebPage',
				name: 'Magic Cubes — Nous Academy',
				url: `${SITE_URL}/magic/cube`
			},
			{
				'@type': 'WebPage',
				name: 'Thema: The Birth Figure — Nous Academy',
				url: `${SITE_URL}/magic/thema`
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

	@media (max-width: 600px) {
		.magic-index {
			padding: 0 12px 48px;
		}
	}
</style>
