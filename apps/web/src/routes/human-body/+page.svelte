<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Explore the Human Body symbolic anatomy atlas — front, back, head, and subtle views mapping the body as microcosm across classical, philosophical, and esoteric traditions.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Human Body — Symbolic Anatomy Atlas | Nous Academy',
		description,
		url: `${SITE_URL}/human-body`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		hasPart: [
			{
				'@type': 'WebPage',
				name: 'Front of the Body — Symbolic Anatomy Atlas',
				url: `${SITE_URL}/human-body/front`
			},
			{
				'@type': 'WebPage',
				name: 'Back of the Body — Symbolic Anatomy Atlas',
				url: `${SITE_URL}/human-body/back`
			},
			{
				'@type': 'WebPage',
				name: 'Human Head — Symbolic Anatomy Atlas',
				url: `${SITE_URL}/human-body/head`
			},
			{
				'@type': 'WebPage',
				name: 'Subtle — Symbolic Anatomy Atlas',
				url: `${SITE_URL}/human-body/subtle`
			}
		]
	};
</script>

<Seo
	title="Human Body — Symbolic Anatomy Atlas | Nous Academy"
	{description}
	path="/human-body"
	{jsonLd}
/>

<section class="human-body-index" aria-labelledby="human-body-views-title">
	<h1>Human Body</h1>
	<p class="lead">
		The Human Body atlas reads the body as a symbolic map of the cosmos, the soul, and culture.
		Choose a view to explore how each tradition organizes the body’s regions, senses, and organs.
	</p>

	<h2 id="human-body-views-title">Choose a view</h2>
	<div class="view-cards">
		<a class="view-card" href="/human-body/front">
			<span class="eyebrow">View</span>
			<h3>Front of the Body</h3>
			<p>
				Nodes of awareness, speech, breath, digestion, and the organs and limbs of the front body.
			</p>
			<span class="card-link">Explore the front →</span>
		</a>
		<a class="view-card" href="/human-body/back">
			<span class="eyebrow">View</span>
			<h3>Back of the Body</h3>
			<p>
				The spine, skull, shoulders, and soles — the posterior axis of ascent, orientation, and
				hidden structure.
			</p>
			<span class="card-link">Explore the back →</span>
		</a>
		<a class="view-card" href="/human-body/head">
			<span class="eyebrow">View</span>
			<h3>Human Head</h3>
			<p>
				The gates of perception, speech, and breath across traditions — ears, eyes, nostrils, mouth,
				brows, brain, and throat, including the seven doubles of Sefer Yetzirah.
			</p>
			<span class="card-link">Explore the head →</span>
		</a>
		<a class="view-card" href="/human-body/subtle">
			<span class="eyebrow">View</span>
			<h3>Subtle</h3>
			<p>
				The threefold regions — head, chest/diaphragm, and torso — mapped onto the luminous subtle
				body.
			</p>
			<span class="card-link">Explore the subtle →</span>
		</a>
	</div>
</section>

<style>
	.human-body-index {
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

	h2 {
		margin: 28px 0 12px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.15rem;
		font-weight: 600;
		color: #221420;
	}

	.view-cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 14px;
	}

	.view-card {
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

	.view-card:hover {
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

	.view-card h3 {
		margin: 8px 0 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.2rem;
		font-weight: 600;
		color: #221420;
	}

	.view-card p {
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
		.human-body-index {
			padding: 0 12px 48px;
		}

		.view-cards {
			grid-template-columns: 1fr;
		}
	}
</style>
