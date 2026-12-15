<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from '$lib/seo';

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
		url: SITE_URL,
		description: DEFAULT_DESCRIPTION,
		inLanguage: 'en'
	};
</script>

<Seo
	title={`${SITE_NAME} — ${SITE_TAGLINE}`}
	description={DEFAULT_DESCRIPTION}
	path="/"
	{jsonLd}
	imageAlt="Raphael’s School of Athens — Nous Academy, an atlas of symbolic anatomy"
/>

<section class="content" aria-label="Raphael’s School of Athens — Nous Academy">
	<div class="sr-only">
		<h1>Nous Academy — An atlas of symbolic anatomy</h1>
		<p>
			Nous Academy is an interactive atlas of symbolic anatomy. Explore how classical traditions —
			Sefer Yetzirah, Plato’s Phaedrus, Homer’s Odyssey, Orphic and Dionysian traditions, the
			Egyptian and Tibetan Books of the Dead, Classical Chinese Qigong, Plutarch, Neoplatonism, the
			Mysteries of Isis, Pythagorean harmony, Mithraism, Gnosticism, and Vedic pranic winds — map
			the soul, cosmos, and body. The atlas includes front and back views of the body, a magic
			squares generator with Greek and Phoenician numerals, and a small store.
		</p>
		<nav aria-label="Explore">
			<a href="/front">Front of the Body</a>
			<a href="/back">Back of the Body</a>
			<a href="/magic-squares">Magic Squares</a>
			<a href="/articles">Articles</a>
			<a href="/store">Store</a>
		</nav>
	</div>
</section>

<style>
	.content {
		min-height: calc(100vh - 96px);
		background-image: url('/img/school-of-athens-hall.jpg');
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		position: relative;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}
</style>
