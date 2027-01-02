<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { AUTHOR_HANDLE, INSTAGRAM_URL, SITE_URL } from '$lib/seo';

	const description =
		'About Nous Academy — an independent atlas of symbolic anatomy created by @nousacademy, exploring classical, philosophical, and esoteric maps of the body.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'AboutPage',
		name: 'About Nous Academy — Symbolic Anatomy Atlas & Author',
		url: `${SITE_URL}/about`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		mainEntity: {
			'@type': 'Person',
			name: 'Nous Academy',
			alternateName: AUTHOR_HANDLE,
			url: INSTAGRAM_URL,
			sameAs: [INSTAGRAM_URL],
			description:
				'Creator and maintainer of the Nous Academy symbolic anatomy atlas, articles, magic-squares tool, and store.'
		}
	};
</script>

<Seo
	title="About Nous Academy — Symbolic Anatomy Atlas & Author"
	{description}
	path="/about"
	{jsonLd}
/>

<section class="about">
	<header class="about-head">
		<p class="eyebrow">Nous Academy</p>
		<h1>About Nous Academy</h1>
		<p class="lead">
			Nous Academy is an independent atlas of symbolic anatomy — a study of how classical,
			philosophical, and esoteric traditions mapped the soul, cosmos, and body onto one another.
		</p>
	</header>

	<div class="about-body">
		<section class="about-section">
			<h2>What you&apos;ll find here</h2>
			<p>
				The atlas brings together nineteen knowledge sets across front, back, head, and subtle views
				of the human body. Each clickable point opens the tradition&apos;s own terms, symbolic
				correspondences, and sources, so the same anatomical region can be compared across cultures
				and schools. The site also includes a dynamic magic-squares generator with planetary and
				letter correspondences, articles explaining the maps, and a small store.
			</p>
		</section>

		<section class="about-section">
			<h2>Author</h2>
			<div class="author-card">
				<img src="/img/main/i-exist.jpg" alt="Nous Academy" width="56" height="56" />
				<div>
					<p class="author-name">Nous Academy</p>
					<p class="author-handle">
						<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
							{AUTHOR_HANDLE} on Instagram
						</a>
					</p>
					<p class="author-copy">
						Nous Academy creates and maintains the atlas, articles, and store. Follow
						<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">{AUTHOR_HANDLE}</a>
						on Instagram for new maps, articles, and releases.
					</p>
				</div>
			</div>
		</section>

		<section class="about-section" id="data">
			<h2>Data</h2>
			<p>
				The public datasets behind the Thema wheel and the magic squares are open under
				<a
					href="https://creativecommons.org/licenses/by/4.0/"
					target="_blank"
					rel="noopener noreferrer">CC BY 4.0</a
				>. They are served as static JSON with no server or database calls:
			</p>
			<ul class="about-data-links">
				<li>
					<a href="/api/index.json">/api/index.json</a> — endpoint index, version, and license
				</li>
				<li>
					<a href="/api/letters.json">/api/letters.json</a> — 24 Greek letters with Cratylus glosses and
					citations
				</li>
				<li><a href="/api/signs.json">/api/signs.json</a> — 12 zodiac signs in wheel order</li>
				<li><a href="/api/squares.json">/api/squares.json</a> — magic squares of orders 3 to 10</li>
			</ul>
			<p class="about-data-source">
				Schema and contribution notes live in the
				<a href="https://github.com/nousacademy/nousacademy.github.io/tree/master/data"
					>/data directory on GitHub</a
				>; questions and corrections are welcome in
				<a href="https://github.com/nousacademy/nousacademy.github.io/discussions">Discussions</a>.
			</p>
		</section>

		<section class="about-section">
			<h2>Store &amp; support</h2>
			<p>
				Orders are paid securely through Stripe, and product questions or order issues can be sent
				through the contact page. Returns follow our
				<a href="/refund-policy">14-day refund and return policy</a>; return shipping is covered by
				the customer.
			</p>
			<p class="about-links">
				<a href="/store">Visit the store</a>
				<span aria-hidden="true">·</span>
				<a href="/contact">Contact</a>
				<span aria-hidden="true">·</span>
				<a href="/refund-policy">Refund &amp; Return Policy</a>
			</p>
		</section>
	</div>

	<p class="about-careers">
		Nous Academy is small and growing. See open
		<a href="/careers">contributor and intern roles →</a>.
	</p>
</section>

<style>
	.about {
		max-width: 820px;
		margin: 0 auto;
		padding: 40px 20px 72px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	h1 {
		margin: 10px 0 0;
		font-size: 1.8rem;
		font-weight: 500;
		line-height: 1.2;
	}

	.lead {
		margin: 14px 0 0;
		font-size: 0.98rem;
		line-height: 1.65;
		color: #3d3832;
	}

	.about-body {
		display: grid;
		gap: 24px;
		margin-top: 28px;
		padding: 28px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.about-section h2 {
		margin: 0 0 10px;
		font-size: 1.05rem;
		font-weight: 500;
	}

	.about-section p {
		margin: 0;
		font-size: 0.92rem;
		line-height: 1.7;
		color: #3d3832;
	}

	.about-section a {
		color: #7a5c28;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.about-section a:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
	}

	.author-card {
		display: flex;
		align-items: flex-start;
		gap: 16px;
		padding: 16px;
		border: 1px solid #e8e4dd;
		border-radius: 12px;
		background: #f8f6f1;
	}

	.author-card img {
		flex: 0 0 auto;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		object-fit: cover;
		display: block;
	}

	.author-name {
		margin: 0;
		font-size: 0.95rem !important;
		font-weight: 500;
		color: #1d1a16 !important;
	}

	.author-handle {
		margin: 3px 0 8px !important;
		font-size: 0.85rem !important;
	}

	.author-handle a {
		font-weight: 500;
	}

	.author-copy {
		font-size: 0.9rem !important;
		line-height: 1.65 !important;
	}

	.about-links {
		margin-top: 14px !important;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
	}

	.about-data-links {
		margin: 10px 0 0;
		padding-left: 20px;
		font-size: 0.92rem;
		line-height: 1.7;
		color: #3d3832;
	}
	.about-data-links a,
	.about-data-source a {
		color: #7a5c28;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.about-data-source {
		margin: 10px 0 0;
		font-size: 0.9rem;
		line-height: 1.65;
		color: #3d3832;
	}
	.about-careers {
		margin: 22px 0 0;
		font-size: 0.9rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.about-careers a {
		color: #7a5c28;
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	@media (max-width: 600px) {
		.about {
			padding: 28px 12px 56px;
		}

		.about-body {
			padding: 20px;
		}
	}
</style>
