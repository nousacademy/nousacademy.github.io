<script lang="ts">
	import { onMount } from 'svelte';
	import ProductGallery from '$lib/components/store/ProductGallery.svelte';
	import { escort } from '$lib/analytics';
	import { fetchProducts, formatPrice } from '$lib/store/api';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';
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
	image="/img/store-burgundy-tee.jpg"
	imageAlt="Nous Academy Store apparel"
	{jsonLd}
/>

<section class="store">
	<header class="store-head">
		<h1 class="store-title">Store</h1>
		<p class="store-sub">Objects from the academy.</p>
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
	}

	.store-head {
		margin-bottom: 28px;
	}

	.store-title {
		margin: 0;
		font-size: 1.6rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.store-sub {
		margin: 6px 0 0;
		font-size: 0.875rem;
		color: #8a8178;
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
		background: #fff;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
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
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #8a8178;
	}

	.product-name {
		margin: 8px 0 0;
		font-size: 1.5rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.product-name a {
		color: inherit;
		text-decoration: none;
	}

	.product-name a:hover {
		text-decoration: underline;
	}

	.product-price {
		margin: 10px 0 0;
		font-size: 1.25rem;
		font-weight: 500;
		color: #1d1a16;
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
		line-height: 1.6;
		color: #3d3832;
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
		color: #8a8178;
	}

	.product-detail dd {
		margin: 0;
		color: #3d3832;
	}

	.product-link {
		display: inline-block;
		margin-top: 20px;
		font-size: 0.875rem;
		color: #1d1a16;
		text-decoration: none;
		border-bottom: 1px solid #1d1a16;
	}

	.product-link:hover {
		color: #5e35b1;
		border-color: #5e35b1;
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
