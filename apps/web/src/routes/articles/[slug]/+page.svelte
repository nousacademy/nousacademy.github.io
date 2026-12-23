<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { escort } from '$lib/analytics';
	import 'katex/dist/katex.min.css';
	import Seo from '$lib/components/Seo.svelte';
	import NewsletterSignup from '$lib/components/NewsletterSignup.svelte';
	import RelatedProduct from '$lib/components/RelatedProduct.svelte';
	import { humanizeTag } from '$lib/tags';
	import {
		AUTHOR_HANDLE,
		DEFAULT_OG_IMAGE,
		INSTAGRAM_URL,
		SITE_URL,
		absoluteAssetUrl
	} from '$lib/seo';
	import type { PageData } from './$types';

	export let data: PageData;

	$: article = data.article;
	$: articleImage = article.ogImage
		? absoluteAssetUrl(article.ogImage)
		: article.cover
			? absoluteAssetUrl(article.cover)
			: DEFAULT_OG_IMAGE;
	$: jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: article.title,
		description: article.description,
		datePublished: article.date,
		dateModified: article.updated ?? article.date,
		url: `${SITE_URL}/articles/${article.slug}`,
		mainEntityOfPage: `${SITE_URL}/articles/${article.slug}`,
		image: articleImage,
		keywords: article.tags.join(', '),
		author: {
			'@type': 'Person',
			name: 'Nous Academy',
			alternateName: AUTHOR_HANDLE,
			url: INSTAGRAM_URL,
			sameAs: [INSTAGRAM_URL]
		},
		publisher: {
			'@type': 'Organization',
			name: 'Nous Academy',
			logo: { '@type': 'ImageObject', url: absoluteAssetUrl('/img/i-exist.jpg') }
		}
	};

	const SCROLL_DEPTHS = [25, 50, 75, 100] as const;
	let sentDepths = new Set<number>();
	let scrollSlug = '';

	function checkScrollDepth() {
		if (!browser) return;
		const doc = document.documentElement;
		const maxScroll = doc.scrollHeight - window.innerHeight;
		const pct =
			maxScroll <= 0 ? 100 : Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
		for (const depth of SCROLL_DEPTHS) {
			if (pct >= depth && !sentDepths.has(depth)) {
				sentDepths.add(depth);
				escort('article_scroll', {
					path: window.location.pathname,
					scroll_depth: depth
				});
			}
		}
	}

	$: if (browser && article.slug !== scrollSlug) {
		scrollSlug = article.slug;
		sentDepths = new Set<number>();
		requestAnimationFrame(checkScrollDepth);
	}

	onMount(() => {
		window.addEventListener('scroll', checkScrollDepth, { passive: true });
		window.addEventListener('resize', checkScrollDepth);
		checkScrollDepth();
	});

	onDestroy(() => {
		if (!browser) return;
		window.removeEventListener('scroll', checkScrollDepth);
		window.removeEventListener('resize', checkScrollDepth);
	});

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

<Seo
	title={`${article.title} — Nous Academy`}
	description={article.description}
	path={`/articles/${article.slug}`}
	image={articleImage}
	imageAlt={article.title}
	type="article"
	{jsonLd}
/>

<article class="article" data-slug={article.slug}>
	<a class="back" href="/articles">← Articles</a>

	<header class="article-head">
		<p class="meta">
			{formatDate(article.date)}{#if article.updated && article.updated !== article.date}
				· Updated {formatDate(article.updated)}{/if}
			· {article.readingMinutes} min read · By
			<a class="author-link" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
				>{AUTHOR_HANDLE}</a
			>
		</p>
		<h1>{article.title}</h1>
		<p class="lead">{article.description}</p>
		{#if article.tags.length}
			<ul class="tags">
				{#each article.tags as tag (tag)}
					<li>{humanizeTag(tag)}</li>
				{/each}
			</ul>
		{/if}
	</header>

	{#if article.cover}
		<figure class="cover">
			<img src={article.cover} alt={article.title} />
		</figure>
	{/if}

	<div class="prose">
		{@html article.html}
	</div>

	{#if data.relatedProduct}
		<RelatedProduct product={data.relatedProduct} ctaLabel="Shop the shirt" />
	{/if}

	<div class="article-newsletter">
		<NewsletterSignup source="article" heading="Get the next essay by email" />
	</div>

	<footer class="article-foot">
		<a class="button" href="/articles">More articles</a>
		<a class="button button--ghost" href="/human-body/front">Open the atlas</a>
	</footer>
</article>

<style>
	@font-face {
		font-family: 'Noto Sans Egyptian Hieroglyphs';
		src: url('/fonts/noto-sans-egyptian-hieroglyphs.ttf') format('truetype');
		font-display: swap;
		unicode-range: U+13000-1342F;
		size-adjust: 135%;
	}

	.article {
		max-width: 760px;
		margin: 0 auto;
		padding: 36px 20px 72px;
		font-family:
			'Roboto',
			'Noto Sans Egyptian Hieroglyphs',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	.back {
		display: inline-block;
		margin-bottom: 22px;
		font-size: 0.875rem;
		color: #8a8178;
		text-decoration: none;
	}

	.back:hover {
		color: #1d1a16;
	}

	.article-head h1 {
		margin: 10px 0 0;
		font-size: 2rem;
		font-weight: 500;
		line-height: 1.2;
	}

	.meta {
		margin: 0;
		font-size: 0.78rem;
		color: #8a8178;
	}

	.author-link {
		color: #7a5c28;
		text-decoration: underline;
	}

	.author-link:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
	}

	.lead {
		margin: 14px 0 0;
		font-size: 1rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.tags {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 16px 0 0;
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

	.cover {
		display: flex;
		justify-content: center;
		margin: 26px 0 0;
	}

	.cover img {
		display: block;
		width: auto;
		max-width: 100%;
		max-height: 520px;
		height: auto;
		border-radius: 16px;
	}

	.prose {
		margin-top: 28px;
		font-size: 1rem;
		line-height: 1.75;
		color: #2f2a25;
	}

	.prose :global(h2) {
		margin: 36px 0 14px;
		font-size: 1.35rem;
		font-weight: 500;
		line-height: 1.3;
		color: #1d1a16;
	}

	.article[data-slug='plutarch-3-4-5-osiris-isis-horus'] :global(.prose h3) {
		margin: 28px 0 8px;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: clamp(4rem, 15vw, 7.5rem);
		font-weight: 500;
		line-height: 1;
		color: #221420;
		text-align: center;
		word-spacing: clamp(24px, 7vw, 64px);
	}

	.prose :global(.color-square) {
		display: inline-block;
		width: 1em;
		height: 1em;
		margin-left: 5px;
		vertical-align: -0.14em;
		border: 1px solid rgba(34, 20, 32, 0.35);
		border-radius: 2px;
		box-sizing: border-box;
	}

	.prose :global(.math-block) {
		margin: 22px 0;
		overflow-x: auto;
		text-align: center;
	}

	.prose :global(.math-block .katex-display) {
		margin: 0;
	}

	.prose :global(h3) {
		margin: 28px 0 10px;
		font-size: 1.1rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.prose :global(p) {
		margin: 16px 0 0;
	}

	.prose :global(a) {
		color: #7a5c28;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.prose :global(ul),
	.prose :global(ol) {
		margin: 16px 0 0;
		padding-left: 24px;
	}

	.prose :global(li) {
		margin-top: 6px;
	}

	.prose :global(blockquote) {
		margin: 22px 0 0;
		padding: 4px 0 4px 18px;
		border-left: 3px solid #d8cfc0;
		color: #6f6860;
	}

	.prose :global(img) {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 24px auto;
		border-radius: 12px;
	}

	.prose :global(figure) {
		margin: 24px 0;
	}

	.prose :global(figcaption) {
		margin-top: 8px;
		font-size: 0.8rem;
		color: #8a8178;
		text-align: center;
	}

	.prose :global(code) {
		padding: 2px 5px;
		border-radius: 4px;
		background: #f4f1ea;
		font-size: 0.88em;
	}

	.prose :global(pre) {
		margin: 20px 0;
		padding: 14px 16px;
		border-radius: 10px;
		background: #1d1a16;
		color: #f8f6f1;
		overflow-x: auto;
	}

	.prose :global(pre code) {
		padding: 0;
		background: transparent;
		color: inherit;
	}

	.prose :global(hr) {
		margin: 32px 0;
		border: none;
		border-top: 1px solid #ece7df;
	}

	.prose :global(table) {
		width: 100%;
		margin: 22px 0;
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	.prose :global(th),
	.prose :global(td) {
		padding: 8px 10px;
		border: 1px solid #e8e4dd;
		text-align: left;
	}

	.prose :global(th) {
		background: #f8f6f1;
		font-weight: 500;
	}

	.article[data-slug='light-darkness-and-the-zodiacal-body'] .prose :global(th:nth-child(4)),
	.article[data-slug='light-darkness-and-the-zodiacal-body'] .prose :global(td:nth-child(4)) {
		min-width: 110px;
		white-space: nowrap;
	}

	.article-newsletter {
		margin-top: 40px;
	}

	.article-foot {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 42px;
		padding-top: 22px;
		border-top: 1px solid #ece7df;
	}

	.button {
		display: inline-block;
		padding: 10px 18px;
		border: none;
		border-radius: 999px;
		background: #1d1a16;
		color: #fff;
		font-size: 0.88rem;
		font-weight: 500;
		text-decoration: none;
	}

	.button--ghost {
		background: #fff;
		border: 1px solid #ddd6ca;
		color: #3d3832;
	}

	.button:hover,
	.button:focus-visible {
		background: #3a2636;
		outline: none;
	}

	.button--ghost:hover,
	.button--ghost:focus-visible {
		background: #f8f6f1;
		color: #3d3832;
	}

	@media (max-width: 640px) {
		.article {
			padding: 26px 14px 56px;
		}

		.article-head h1 {
			font-size: 1.55rem;
		}
	}
</style>
