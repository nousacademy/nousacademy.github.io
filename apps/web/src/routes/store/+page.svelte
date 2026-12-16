<script lang="ts">
	import { onMount } from 'svelte';
	import ProductGallery from '$lib/components/store/ProductGallery.svelte';
	import { escort } from '$lib/analytics';
	import { fetchProducts, formatPrice } from '$lib/store/api';
	import Seo from '$lib/components/Seo.svelte';
	import { AUTHOR_HANDLE, INSTAGRAM_URL, SITE_URL } from '$lib/seo';
	import type { Product } from '$lib/store/types';

	const description =
		'Shop the Nous Academy store — apparel and objects from the academy, including symbolic-anatomy and philosophical designs.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'OnlineStore',
		name: 'Nous Academy Store',
		url: `${SITE_URL}/store`,
		description,
		parentOrganization: { '@type': 'Organization', name: 'Nous Academy', url: SITE_URL }
	};

	let products: Product[] = [];
	let loading = true;
	let error = '';

	onMount(async () => {
		escort('store_view', { path: '/store' });
		try {
			products = await fetchProducts();
		} catch {
			error = 'The store is unavailable right now. Please try again later.';
		} finally {
			loading = false;
		}
	});
</script>

<Seo
	title="Store — Nous Academy"
	{description}
	path="/store"
	{jsonLd}
/>

<section class="store">
	<header class="store-head">
		<h1 class="store-title">Store</h1>
		<p class="store-sub">Objects from the academy.</p>
		<p class="store-trust">
			Curated by <a href="/about">Nous Academy</a> · Follow
			<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">{AUTHOR_HANDLE}</a> on Instagram
		</p>
		<p class="store-policy-links">
			<a href="/shipping">Live shipping rates</a> · <a href="/refund-policy">14-day returns</a>
		</p>
	</header>

	{#if loading}
		<p class="store-state">Loading the collection…</p>
	{:else if error}
		<p class="store-state store-state--error">{error}</p>
	{:else if products.length === 0}
		<p class="store-state">Nothing is in the store yet.</p>
	{/if}

	{#each products as product (product.slug)}
		<article class="product">
			<ProductGallery images={product.images} name={product.name} />

			<div class="product-info">
				<p class="product-eyebrow">Apparel</p>
				<h2 class="product-name">
					<a href={`/store/${product.slug}`}>{product.name}</a>
				</h2>
				{#if product.salePriceCents !== null}
					<p class="product-price">
						<span class="price-sale">{formatPrice(product.salePriceCents)}</span>
						<s class="price-original">{formatPrice(product.priceCents)}</s>
					</p>
				{:else}
					<p class="product-price">{formatPrice(product.priceCents)}</p>
				{/if}
				<p class="product-desc">{product.lead}</p>

				{#if product.details.length}
					<dl class="product-details">
						{#each product.details as detail}
							<div class="product-detail">
								<dt>{detail.label}</dt>
								<dd>{detail.value}</dd>
							</div>
						{/each}
					</dl>
				{/if}

				<a class="product-link" href={`/store/${product.slug}`}>View details →</a>
			</div>
		</article>
	{/each}
</section>

<style>
	.store {
		--font-serif: 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		--plum: #221420;
		--gold: #c9a86a;
		--ink: #2a211b;
		--muted: #6f5e52;
		--line: #e4d9c5;
		max-width: 980px;
		margin: 0 auto;
		padding: 44px 20px 64px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: var(--ink);
	}

	.store-head {
		margin-bottom: 28px;
	}

	.store-title {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 600;
		letter-spacing: 0.01em;
		color: var(--plum);
	}

	.store-sub {
		margin: 6px 0 0;
		font-family: var(--font-serif);
		font-size: 1rem;
		font-style: italic;
		color: var(--muted);
	}

	.store-trust,
	.store-policy-links {
		margin: 10px 0 0;
		font-size: 0.82rem;
		color: var(--muted);
	}

	.store-policy-links {
		margin-top: 6px;
	}

	.store-trust a,
	.store-policy-links a {
		color: var(--plum);
		text-decoration: underline;
		text-decoration-color: var(--gold);
		text-underline-offset: 2px;
	}

	.store-trust a:hover,
	.store-policy-links a:hover {
		color: #7a5c28;
	}

	.store-trust a:focus-visible,
	.store-policy-links a:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 1px;
	}

	.store-state {
		margin: 24px 0;
		font-size: 0.95rem;
		color: #8a8178;
	}

	.store-state--error {
		color: #a5281b;
	}

	.product {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: 32px;
		align-items: center;
		background: #fffdf8;
		border: 1px solid var(--line);
		border-radius: 18px;
		padding: 24px;
		box-shadow: 0 12px 30px rgba(34, 20, 32, 0.08);
	}

	.product + .product {
		margin-top: 28px;
	}

	.product-info {
		padding: 4px 4px 4px 0;
	}

	.product-eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	.product-name {
		margin: 8px 0 0;
		font-family: var(--font-serif);
		font-size: 1.75rem;
		font-weight: 600;
		color: var(--plum);
	}

	.product-name a {
		color: inherit;
		text-decoration: none;
	}

	.product-name a:hover {
		text-decoration: underline;
		text-decoration-color: var(--gold);
	}

	.product-price {
		margin: 10px 0 0;
		font-family: var(--font-serif);
		font-size: 1.35rem;
		font-weight: 600;
		color: var(--plum);
	}

	.price-sale {
		color: #a5281b;
	}

	.price-original {
		margin-left: 8px;
		font-size: 0.85em;
		font-weight: 400;
		color: #8a8178;
	}

	.product-desc {
		margin: 16px 0 0;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--ink);
	}

	.product-details {
		display: grid;
		gap: 6px;
		margin: 18px 0 0;
	}

	.product-detail {
		display: grid;
		grid-template-columns: 88px minmax(0, 1fr);
		gap: 8px;
		font-size: 0.85rem;
	}

	.product-detail dt {
		color: var(--muted);
	}

	.product-detail dd {
		margin: 0;
		color: var(--ink);
	}

	.product-link {
		display: inline-block;
		margin-top: 20px;
		font-family: var(--font-serif);
		font-size: 1rem;
		font-weight: 600;
		color: var(--plum);
		text-decoration: none;
		border-bottom: 1px solid var(--gold);
		padding-bottom: 2px;
	}

	.product-link:hover {
		color: #7a5c28;
		border-color: var(--plum);
	}

	.product-link:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 2px;
	}

	@media (max-width: 720px) {
		.store {
			padding: 28px 12px 48px;
		}

		.product {
			grid-template-columns: 1fr;
			gap: 20px;
			padding: 14px;
		}

		.product-info {
			padding: 0 4px 8px;
		}
	}
</style>
