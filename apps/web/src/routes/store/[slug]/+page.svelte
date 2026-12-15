<script lang="ts">
	import { page } from '$app/stores';
	import ProductGallery from '$lib/components/store/ProductGallery.svelte';
	import { escort } from '$lib/analytics';
	import { fetchProduct, formatPrice, resolveImageUrl } from '$lib/store/api';
	import { addToCart } from '$lib/store/cart';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL, absoluteAssetUrl } from '$lib/seo';
	import type { Product } from '$lib/store/types';

	let product: Product | null = null;
	let loading = true;
	let notFound = false;
	let lastTracked = '';
	let added = false;
	let addedTimer: ReturnType<typeof setTimeout> | undefined;
	let selectedVariantId: string | null = null;
	let quantity = 1;

	$: slug = $page.params.slug ?? '';
	$: productPath = `/store/${slug}`;
	$: productImage = product?.images[0]
		? resolveImageUrl(product.images[0].url).startsWith('http')
			? resolveImageUrl(product.images[0].url)
			: absoluteAssetUrl(product.images[0].url)
		: undefined;
	$: productLd =
		product === null
			? null
			: {
					'@context': 'https://schema.org',
					'@type': 'Product',
					name: product.name,
					description: product.lead || `${product.name} from the Nous Academy Store.`,
					sku: product.slug,
					brand: { '@type': 'Brand', name: 'Nous Academy' },
					image: product.images.map((image) => {
						const resolved = resolveImageUrl(image.url);
						return resolved.startsWith('http') ? resolved : absoluteAssetUrl(resolved);
					}),
					offers: {
						'@type': 'Offer',
						url: `${SITE_URL}${productPath}`,
						priceCurrency: 'USD',
						price: ((product.salePriceCents ?? product.priceCents) / 100).toFixed(2),
						availability:
							product.variants.length > 0 && !product.variants.some((variant) => variant.stock > 0)
								? 'https://schema.org/OutOfStock'
								: 'https://schema.org/InStock'
					}
				};
	$: variants = product?.variants ?? [];
	$: selectedVariant = variants.find((variant) => variant.id === selectedVariantId) ?? null;
	$: maxQuantity = variants.length > 0 ? Math.max(0, selectedVariant?.stock ?? 0) : 99;
	$: canAdd =
		!!product &&
		quantity >= 1 &&
		(variants.length === 0 ||
			(selectedVariant !== null && selectedVariant.stock > 0 && quantity <= selectedVariant.stock));

	function selectVariant(id: string) {
		selectedVariantId = id;
		const variant = product?.variants.find((entry) => entry.id === id);
		if (!variant || variant.stock <= 0) {
			quantity = 1;
		} else if (quantity > variant.stock) {
			quantity = variant.stock;
		}
	}

	function setQty(next: number) {
		if (!Number.isFinite(next)) {
			quantity = 1;
			return;
		}
		const max = Math.max(1, maxQuantity);
		quantity = Math.max(1, Math.min(max, Math.round(next)));
	}

	function onAddToCart() {
		if (!product || !canAdd) return;
		if (variants.length > 0) {
			if (!selectedVariant || selectedVariant.stock <= 0) return;
			addToCart(
				{
					slug: product.slug,
					variantId: selectedVariant.id,
					variantLabel: selectedVariant.label,
					name: product.name,
					priceCents: product.salePriceCents ?? product.priceCents,
					image: product.images[0]?.url ?? null,
					stock: selectedVariant.stock
				},
				quantity
			);
		} else {
			addToCart(
				{
					slug: product.slug,
					variantId: null,
					variantLabel: null,
					name: product.name,
					priceCents: product.salePriceCents ?? product.priceCents,
					image: product.images[0]?.url ?? null,
					stock: null
				},
				quantity
			);
		}
		added = true;
		clearTimeout(addedTimer);
		addedTimer = setTimeout(() => (added = false), 1800);
	}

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
			const firstAvailable =
				found.variants.find((variant) => variant.stock > 0) ?? found.variants[0] ?? null;
			selectedVariantId = firstAvailable ? firstAvailable.id : null;
			quantity = 1;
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

<Seo
	title={product ? `${product.name} — Nous Academy Store` : 'Store — Nous Academy'}
	description={product?.lead || 'Shop apparel and objects from the Nous Academy Store.'}
	path={productPath}
	image={productImage}
	imageAlt={product?.name || 'Nous Academy Store'}
	type="product"
	jsonLd={productLd}
/>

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

				<div class="options">
					{#if variants.length}
						<div class="option">
							<span class="option-label" id="size-label">Size</span>
							<div class="size-options" role="group" aria-labelledby="size-label">
								{#each variants as variant (variant.id)}
									<button
										type="button"
										class="size-option"
										class:is-selected={variant.id === selectedVariantId}
										disabled={variant.stock === 0}
										aria-pressed={variant.id === selectedVariantId}
										on:click={() => selectVariant(variant.id)}
									>
										{variant.label}
										{#if variant.stock === 0}
											<span class="size-soldout">Sold out</span>
										{/if}
									</button>
								{/each}
							</div>
							{#if selectedVariant && selectedVariant.stock > 0}
								<span class="stock-note">{selectedVariant.stock} in stock</span>
							{:else}
								<span class="stock-note stock-note--out">Out of stock</span>
							{/if}
						</div>
					{/if}

					<div class="option">
						<label class="option-label" for="product-quantity">Quantity</label>
						<div class="quantity">
							<button
								type="button"
								aria-label="Decrease quantity"
								disabled={quantity <= 1 || (variants.length > 0 && maxQuantity === 0)}
								on:click={() => setQty(quantity - 1)}
							>
								−
							</button>
							<input
								id="product-quantity"
								type="number"
								min="1"
								max={Math.max(1, maxQuantity)}
								value={quantity}
								disabled={variants.length > 0 && maxQuantity === 0}
								on:input={(event) => setQty(Number((event.target as HTMLInputElement).value))}
							/>
							<button
								type="button"
								aria-label="Increase quantity"
								disabled={quantity >= Math.max(1, maxQuantity)}
								on:click={() => setQty(quantity + 1)}
							>
								+
							</button>
						</div>
					</div>
				</div>

				<button class="add-to-cart" type="button" disabled={!canAdd} on:click={onAddToCart}>
					{added
						? 'Added to cart ✓'
						: variants.length > 0 && maxQuantity === 0
							? 'Sold out'
							: 'Add to cart'}
				</button>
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

	.options {
		margin-top: 20px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.option {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.option-label {
		font-size: 0.78rem;
		font-weight: 500;
		color: #3d3832;
	}

	.size-options {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.size-option {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 8px 14px;
		border: 1px solid #ddd6ca;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.85rem;
		color: #1d1a16;
		cursor: pointer;
	}

	.size-option:hover:not(:disabled) {
		border-color: #1d1a16;
	}

	.size-option.is-selected {
		background: #1d1a16;
		border-color: #1d1a16;
		color: #fff;
	}

	.size-option:disabled {
		opacity: 0.5;
		cursor: default;
		text-decoration: line-through;
	}

	.size-soldout {
		font-size: 0.7rem;
		opacity: 0.85;
	}

	.stock-note {
		font-size: 0.75rem;
		color: #8a8178;
	}

	.stock-note--out {
		color: #a5281b;
	}

	.quantity {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		overflow: hidden;
	}

	.quantity button {
		width: 34px;
		height: 34px;
		border: none;
		background: #fff;
		font: inherit;
		font-size: 1rem;
		color: #1d1a16;
		cursor: pointer;
	}

	.quantity button:hover:not(:disabled) {
		background: #f4f1ea;
	}

	.quantity button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.quantity input {
		width: 46px;
		height: 34px;
		box-sizing: border-box;
		border: none;
		border-left: 1px solid #ece6dc;
		border-right: 1px solid #ece6dc;
		text-align: center;
		font: inherit;
		font-size: 0.9rem;
		color: #1d1a16;
	}

	.quantity input::-webkit-outer-spin-button,
	.quantity input::-webkit-inner-spin-button {
		-webkit-appearance: none;
		margin: 0;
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

	.add-to-cart:hover:not(:disabled),
	.add-to-cart:focus-visible {
		background: #5e35b1;
		outline: none;
	}

	.add-to-cart:disabled {
		opacity: 0.45;
		cursor: default;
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
