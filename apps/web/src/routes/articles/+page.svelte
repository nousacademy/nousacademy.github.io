<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';
	import type { PageData } from './$types';

	export let data: PageData;

	const description =
		'Articles and notes from Nous Academy — essays on symbolic anatomy, the graphs, and the classical traditions behind them.';
	$: articles = data.articles;
	$: jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Articles — Nous Academy',
		description,
		url: `${SITE_URL}/articles`,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL },
		mainEntity: {
			'@type': 'ItemList',
			itemListElement: articles.map((article, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				name: article.title,
				url: `${SITE_URL}/articles/${article.slug}`
			}))
		}
	};

	function formatDate(date: string): string {
		const parsed = new Date(`${date}T00:00:00Z`);
		return Number.isNaN(parsed.getTime())
			? date
			: parsed.toLocaleDateString('en-US', {
					year: 'numeric',
					month: 'long',
					day: 'numeric',
					timeZone: 'UTC'
				});
	}
</script>

<Seo title="Articles — Nous Academy" {description} path="/articles" {jsonLd} />

<section class="articles">
	<header class="articles-head">
		<p class="eyebrow">Nous Academy</p>
		<h1>Articles</h1>
		<p class="sub">
			Essays and notes on symbolic anatomy, the graphs, and the traditions behind them.
		</p>
	</header>

	{#if articles.length}
		<div class="article-list">
			{#each articles as article (article.slug)}
				<article class="card">
					{#if article.cover}
						<a class="thumb" href={`/articles/${article.slug}`} tabindex="-1" aria-hidden="true">
							<img src={article.cover} alt="" loading="lazy" />
						</a>
					{/if}
					<div class="card-body">
						<p class="meta">
							{formatDate(article.date)} · {article.readingMinutes} min read
						</p>
						<h2><a href={`/articles/${article.slug}`}>{article.title}</a></h2>
						<p class="desc">{article.description}</p>
						{#if article.tags.length}
							<ul class="tags">
								{#each article.tags as tag (tag)}
									<li>{tag}</li>
								{/each}
							</ul>
						{/if}
						<a class="read" href={`/articles/${article.slug}`}>Read article →</a>
					</div>
				</article>
			{/each}
		</div>
	{:else}
		<p class="empty">Articles are coming soon.</p>
	{/if}
</section>

<style>
	.articles {
		max-width: 860px;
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

	.articles-head {
		margin-bottom: 28px;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #5e35b1;
	}

	h1 {
		margin: 10px 0 0;
		font-size: 1.8rem;
		font-weight: 500;
	}

	.sub {
		margin: 10px 0 0;
		font-size: 0.92rem;
		line-height: 1.6;
		color: #8a8178;
	}

	.empty {
		margin: 24px 0;
		font-size: 0.95rem;
		color: #8a8178;
	}

	.article-list {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.card {
		display: grid;
		grid-template-columns: 180px minmax(0, 1fr);
		gap: 20px;
		padding: 20px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.card-body {
		min-width: 0;
	}

	.card:not(:has(.thumb)) {
		grid-template-columns: 1fr;
	}

	.thumb {
		display: block;
		border-radius: 12px;
		overflow: hidden;
		background: #f4f1ea;
		min-height: 120px;
	}

	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.meta {
		margin: 0;
		font-size: 0.76rem;
		color: #8a8178;
	}

	.card h2 {
		margin: 8px 0 0;
		font-size: 1.25rem;
		font-weight: 500;
		line-height: 1.3;
	}

	.card h2 a {
		color: inherit;
		text-decoration: none;
	}

	.card h2 a:hover {
		color: #5e35b1;
	}

	.desc {
		margin: 10px 0 0;
		font-size: 0.9rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.tags {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 14px 0 0;
		padding: 0;
	}

	.tags li {
		padding: 3px 9px;
		border: 1px solid #e2dbcf;
		border-radius: 999px;
		background: #f8f6f1;
		font-size: 0.72rem;
		color: #6f6860;
	}

	.read {
		display: inline-block;
		margin-top: 14px;
		font-size: 0.82rem;
		color: #1d1a16;
		text-decoration: none;
		border-bottom: 1px solid #1d1a16;
	}

	.read:hover {
		color: #5e35b1;
		border-color: #5e35b1;
	}

	@media (max-width: 640px) {
		.articles {
			padding: 28px 12px 56px;
		}

		.card {
			grid-template-columns: 1fr;
			gap: 14px;
			padding: 16px;
		}

		.thumb {
			max-height: 180px;
		}
	}
</style>
