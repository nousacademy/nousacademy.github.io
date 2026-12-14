<script lang="ts">
	import { page } from '$app/stores';
	import ProductGallery from '$lib/components/store/ProductGallery.svelte';
	import { escort } from '$lib/analytics';
	import { fetchProduct, formatPrice } from '$lib/store/api';
	import { addToCart } from '$lib/store/cart';
	import type { Product } from '$lib/store/types';

	let product: Product | null = null;
	let loading = true;
	let notFound = false;
	let lastTracked = '';
	let added = false;
	let addedTimer: ReturnType<typeof setTimeout> | undefined;

	function onAddToCart() {
		if (!product) return;
		addToCart({
			slug: product.slug,
			name: product.name,
			priceCents: product.salePriceCents ?? product.priceCents,
			image: product.images[0]?.url ?? null
		});
		added = true;
		clearTimeout(addedTimer);
		addedTimer = setTimeout(() => (added = false), 1800);
	}

	$: slug = $page.params.slug ?? '';

	async function loadProduct(slugValue: string) {
		loading = true;
		notFound = false;
		product = null;
		try {
			const found = await fetchProduct(slugValue);
			if (!found) {
				notFound = true;
				return;
			}
			product = found;
			if (lastTracked !== slugValue) {
				lastTracked = slugValue;
				escort('product_view', {
					path: `/store/${slugValue}`,
					product_slug: slugValue,
					price: (found.salePriceCents ?? found.priceCents) / 100
				});
			}
		} catch {
			notFound = true;
		} finally {
			loading = false;
		}
	}

	$: if (slug) loadProduct(slug);
</script>

<svelte:head>
	<title>{product ? `${product.name} · Nous Academy Store` : 'Store · Nous Academy'}</title>
	{#if product}
		<meta name="description" content={product.lead} />
	{/if}
</svelte:head>

<section class="detail">
	<a class="back" href="/store">← Store</a>

	{#if loading}
		<p class="state">Loading product…</p>
	{:else if notFound || !product}
		<div class="state">
			<p>This product could not be found.</p>
			<a class="back" href="/store">Return to the store</a>
		</div>
	{:else}
		<div class="hero">
			<ProductGallery images={product.images} name={product.name} />

			<div class="info">
				<p class="eyebrow">Apparel</p>
				<h1 class="name">{product.name}</h1>
				{#if product.salePriceCents !== null}
					<p class="price">
						<span class="price-sale">{formatPrice(product.salePriceCents)}</span>
						<s class="price-original">{formatPrice(product.priceCents)}</s>
					</p>
				{:else}
					<p class="price">{formatPrice(product.priceCents)}</p>
				{/if}
				<p class="lead">{product.lead}</p>

				{#if product.details.length}
					<dl class="details">
						{#each product.details as detail}
							<div class="detail-row">
								<dt>{detail.label}</dt>
								<dd>{detail.value}</dd>
							</div>
						{/each}
					</dl>
				{/if}

				<button class="add-to-cart" type="button" on:click={onAddToCart}>
					{added ? 'Added to cart ✓' : 'Add to cart'}
				</button>

				<p class="note">Online checkout coming soon.</p>
			</div>
		</div>

		{#if product.story.length}
			<div class="story">
				{#each product.story as section}
					<section class="story-section">
						<h2>{section.heading}</h2>
						{#each section.paragraphs as paragraph}
							<p>{paragraph}</p>
						{/each}
					</section>
				{/each}
			</div>
		{/if}
	{/if}
</section>

<style>
	.detail {
		max-width: 980px;
		margin: 0 auto;
		padding: 32px 20px 72px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.back {
		display: inline-block;
		margin-bottom: 20px;
		font-size: 0.875rem;
		color: #8a8178;
		text-decoration: none;
	}

	.back:hover {
		color: #1d1a16;
	}

	.state {
		margin: 24px 0;
		font-size: 0.95rem;
		color: #8a8178;
	}

	.state p {
		margin: 0 0 8px;
	}

	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: 36px;
		align-items: center;
		background: #fff;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #8a8178;
	}

	.name {
		margin: 8px 0 0;
		font-size: 1.65rem;
		font-weight: 500;
		line-height: 1.25;
		color: #1d1a16;
	}

	.price {
		margin: 12px 0 0;
		font-size: 1.3rem;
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

	.lead {
		margin: 16px 0 0;
		font-size: 0.95rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.details {
		display: grid;
		gap: 6px;
		margin: 20px 0 0;
	}

	.detail-row {
		display: grid;
		grid-template-columns: 96px minmax(0, 1fr);
		gap: 8px;
		font-size: 0.85rem;
	}

	.detail-row dt {
		color: #8a8178;
	}

	.detail-row dd {
		margin: 0;
		color: #3d3832;
	}

	.add-to-cart {
		margin-top: 22px;
		padding: 11px 20px;
		border: none;
		border-radius: 999px;
		background: #1d1a16;
		color: #fff;
		font: inherit;
		font-size: 0.95rem;
		font-weight: 500;
		cursor: pointer;
		transition: background 140ms ease;
	}

	.add-to-cart:hover,
	.add-to-cart:focus-visible {
		background: #5e35b1;
		outline: none;
	}

	.note {
		margin: 20px 0 0;
		font-size: 0.8rem;
		color: #8a8178;
	}

	.story {
		max-width: 720px;
		margin: 40px auto 0;
	}

	.story-section + .story-section {
		margin-top: 30px;
	}

	.story-section h2 {
		margin: 0 0 10px;
		font-size: 1.05rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.story-section p {
		margin: 0;
		font-size: 0.95rem;
		line-height: 1.7;
		color: #3d3832;
	}

	.story-section p + p {
		margin-top: 8px;
	}

	@media (max-width: 720px) {
		.detail {
			padding: 20px 12px 56px;
		}

		.hero {
			grid-template-columns: 1fr;
			gap: 20px;
			padding: 14px;
		}
	}
</style>
