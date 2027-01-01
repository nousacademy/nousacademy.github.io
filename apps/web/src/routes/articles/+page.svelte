<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import NewsletterSignup from '$lib/components/NewsletterSignup.svelte';
	import { AUTHOR_HANDLE, INSTAGRAM_URL, SITE_URL } from '$lib/seo';
	import { humanizeTag } from '$lib/tags';
	import type { PageData } from './$types';

	export let data: PageData;

	let titleQuery = '';
	let selectedTag = '';

	const description =
		'Articles and notes from Nous Academy — essays on symbolic anatomy, the graphs, and the classical traditions behind them.';
	$: articles = data.articles;
	$: allTags = [...new Set(articles.flatMap((article) => article.tags))].sort();
	$: titleTerms = titleQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
	$: filteredArticles = selectedTag
		? articles.filter((article) =>
				article.tags.some((tag) => tag.toLowerCase() === selectedTag.toLowerCase())
			)
		: titleTerms.length === 0
			? articles
			: articles.filter((article) => {
					const title = article.title.toLowerCase();
					return titleTerms.every((term) => title.includes(term));
				});
	$: featuredArticle = filteredArticles[0] ?? null;
	$: rowArticles = filteredArticles.slice(1);

	function selectTag(tag: string) {
		if (selectedTag.toLowerCase() === tag.toLowerCase()) {
			selectedTag = '';
			return;
		}
		selectedTag = tag;
		titleQuery = '';
	}

	function onTitleInput() {
		selectedTag = '';
	}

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

	<div class="articles-newsletter">
		<NewsletterSignup source="articles" heading="Get new essays by email" />
	</div>

	{#if articles.length}
		<div class="search">
			<div class="search-field">
				<span class="search-icon" aria-hidden="true">
					<svg
						viewBox="0 0 24 24"
						width="16"
						height="16"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
					>
						<circle cx="11" cy="11" r="7" />
						<path d="m20 20-3.5-3.5" />
					</svg>
				</span>
				<label class="sr-only" for="article-title-search">Search articles by title</label>
				<input
					id="article-title-search"
					type="text"
					placeholder="Search articles by title…"
					autocomplete="off"
					bind:value={titleQuery}
					on:input={onTitleInput}
				/>
			</div>
			{#if allTags.length}
				<div class="tag-suggestions" aria-label="Filter by tag">
					{#each allTags as tag (tag)}
						<button
							type="button"
							class:is-active={selectedTag.toLowerCase() === tag.toLowerCase()}
							on:click={() => selectTag(tag)}
						>
							{humanizeTag(tag)}
						</button>
					{/each}
				</div>
			{/if}
			{#if selectedTag}
				<p class="search-meta" role="status">
					{filteredArticles.length}
					{filteredArticles.length === 1 ? 'article' : 'articles'} tagged “{humanizeTag(
						selectedTag
					)}”
				</p>
			{:else if titleTerms.length}
				<p class="search-meta" role="status">
					{filteredArticles.length}
					{filteredArticles.length === 1 ? 'article' : 'articles'} matching “{titleQuery.trim()}” in
					title
				</p>
			{/if}
		</div>

		{#if filteredArticles.length}
			<div class="article-list">
				{#if featuredArticle}
					<article class="featured">
						{#if featuredArticle.cover}
							<a
								class="preview"
								href={`/articles/${featuredArticle.slug}`}
								tabindex="-1"
								aria-hidden="true"
							>
								<img src={featuredArticle.cover} alt="" loading="eager" />
							</a>
						{:else}
							<a
								class="preview preview--placeholder"
								href={`/articles/${featuredArticle.slug}`}
								tabindex="-1"
								aria-hidden="true"
							></a>
						{/if}
						<div class="featured-body">
							<p class="meta">
								{formatDate(featuredArticle.date)} · {featuredArticle.readingMinutes} min read · By
								<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">{AUTHOR_HANDLE}</a
								>
							</p>
							<h2><a href={`/articles/${featuredArticle.slug}`}>{featuredArticle.title}</a></h2>
							<p class="desc">{featuredArticle.description}</p>
							{#if featuredArticle.tags.length}
								<ul class="tags">
									{#each featuredArticle.tags as tag (tag)}
										<li>
											<button
												type="button"
												on:click={() => selectTag(tag)}
												title={`Filter by ${humanizeTag(tag)}`}
											>
												{humanizeTag(tag)}
											</button>
										</li>
									{/each}
								</ul>
							{/if}
							<a class="read" href={`/articles/${featuredArticle.slug}`}>Read article →</a>
						</div>
					</article>
				{/if}

				{#each rowArticles as article, index (article.slug)}
					<article class="row" class:row--reverse={index % 2 === 1}>
						{#if article.cover}
							<a
								class="preview"
								href={`/articles/${article.slug}`}
								tabindex="-1"
								aria-hidden="true"
							>
								<img src={article.cover} alt="" loading="lazy" />
							</a>
						{:else}
							<a
								class="preview preview--placeholder"
								href={`/articles/${article.slug}`}
								tabindex="-1"
								aria-hidden="true"
							></a>
						{/if}
						<div class="row-body">
							<p class="meta">
								{formatDate(article.date)} · {article.readingMinutes} min read · By
								<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">{AUTHOR_HANDLE}</a
								>
							</p>
							<h2><a href={`/articles/${article.slug}`}>{article.title}</a></h2>
							<p class="desc">{article.description}</p>
							{#if article.tags.length}
								<ul class="tags">
									{#each article.tags as tag (tag)}
										<li>
											<button
												type="button"
												on:click={() => selectTag(tag)}
												title={`Filter by ${humanizeTag(tag)}`}
											>
												{humanizeTag(tag)}
											</button>
										</li>
									{/each}
								</ul>
							{/if}
							<a class="read" href={`/articles/${article.slug}`}>Read article →</a>
						</div>
					</article>
				{/each}
			</div>
		{:else if selectedTag}
			<p class="empty">No articles tagged “{humanizeTag(selectedTag)}”.</p>
		{:else if titleTerms.length}
			<p class="empty">No articles with “{titleQuery.trim()}” in the title.</p>
		{/if}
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

	.articles-newsletter {
		margin-bottom: 24px;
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

	.search {
		margin: 0 0 24px;
	}

	.search-field {
		position: relative;
	}

	.search-icon {
		position: absolute;
		left: 14px;
		top: 50%;
		transform: translateY(-50%);
		display: inline-flex;
		color: #8a8178;
		pointer-events: none;
	}

	.search-field input {
		width: 100%;
		box-sizing: border-box;
		padding: 11px 16px 11px 38px;
		border: 1px solid #ddd6ca;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.9rem;
		color: #1d1a16;
	}

	.search-field input:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
		border-color: #7a5c28;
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

	.tag-suggestions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 10px;
	}

	.tag-suggestions button {
		padding: 4px 10px;
		border: 1px solid #e2dbcf;
		border-radius: 999px;
		background: #f8f6f1;
		font: inherit;
		font-size: 0.75rem;
		color: #6f6860;
		cursor: pointer;
	}

	.tag-suggestions button:hover,
	.tag-suggestions button:focus-visible,
	.tag-suggestions button.is-active {
		border-color: #7a5c28;
		background: #f6eedb;
		color: #7a5c28;
		outline: none;
	}

	.search-meta {
		margin: 10px 0 0;
		font-size: 0.78rem;
		color: #8a8178;
	}

	.article-list {
		display: flex;
		flex-direction: column;
		gap: 28px;
	}

	.featured {
		padding: 20px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.preview {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		border-radius: 12px;
		overflow: hidden;
		background: #221420;
	}

	.preview img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.preview--placeholder {
		background: #221420;
	}

	.featured-body {
		padding: 20px 2px 2px;
	}

	.row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		align-items: center;
		padding: 18px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.row--reverse .preview {
		order: 2;
	}

	.row--reverse .row-body {
		order: 1;
	}

	.row-body {
		min-width: 0;
	}

	.meta {
		margin: 0;
		font-size: 0.76rem;
		color: #8a8178;
	}

	.meta a {
		color: #7a5c28;
		text-decoration: underline;
	}

	.meta a:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
	}

	.featured h2,
	.row h2 {
		margin: 8px 0 0;
		font-weight: 500;
		line-height: 1.3;
	}

	.featured h2 {
		font-size: 1.6rem;
		line-height: 1.25;
	}

	.row h2 {
		font-size: 1.25rem;
	}

	.featured h2 a,
	.row h2 a {
		color: inherit;
		text-decoration: none;
	}

	.featured h2 a:hover,
	.row h2 a:hover {
		color: #7a5c28;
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
		margin: 0;
	}

	.tags button {
		padding: 3px 9px;
		border: 1px solid #e2dbcf;
		border-radius: 999px;
		background: #f8f6f1;
		font: inherit;
		font-size: 0.72rem;
		color: #6f6860;
		cursor: pointer;
	}

	.tags button:hover,
	.tags button:focus-visible {
		border-color: #7a5c28;
		color: #7a5c28;
		outline: none;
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
		color: #7a5c28;
		border-color: #7a5c28;
	}

	@media (max-width: 767px) {
		.row,
		.row--reverse {
			grid-template-columns: 1fr;
			gap: 14px;
			padding: 16px;
		}

		.row--reverse .preview,
		.row--reverse .row-body {
			order: 0;
		}

		.featured {
			padding: 16px;
		}

		.featured-body {
			padding: 16px 0 0;
		}

		.featured h2 {
			font-size: 1.35rem;
		}
	}

	@media (max-width: 640px) {
		.articles {
			padding: 28px 12px 56px;
		}
	}
</style>
