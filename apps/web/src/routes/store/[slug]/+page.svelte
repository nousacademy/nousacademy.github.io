<script lang="ts">
	import { onMount } from 'svelte';
	import { marked } from 'marked';
	import { page } from '$app/stores';
	import ProductGallery from '$lib/components/store/ProductGallery.svelte';
	import { escort } from '$lib/analytics';
	import { formatPrice, resolveImageUrl } from '$lib/store/api';
	import { addToCart } from '$lib/store/cart';
	import { cartOpen } from '$lib/stores/ui';
	import Seo from '$lib/components/Seo.svelte';
	import { DEFAULT_OG_IMAGE, SITE_URL, absoluteAssetUrl } from '$lib/seo';
	import type { Product } from '$lib/store/types';
	import type { PageData } from './$types';

	export let data: PageData;

	let product: Product | null = data.product;
	let loading = false;
	let notFound = data.product === null;
	let lastTracked = '';
	let added = false;
	let addedTimer: ReturnType<typeof setTimeout> | undefined;
	let selectedVariantId: string | null = null;
	let quantity = 1;

	function renderStoryMarkdown(text: string): string {
		return marked.parse(text, { async: false }) as string;
	}

	const SIZE_ORDER: Record<string, number> = {
		XXS: 0,
		XS: 1,
		S: 2,
		SMALL: 2,
		M: 3,
		MEDIUM: 3,
		L: 4,
		LARGE: 4,
		XL: 5,
		'EXTRA LARGE': 5,
		XXL: 6,
		'2XL': 6,
		XXXL: 7,
		'3XL': 7
	};

	function sizeRank(label: string): number {
		const key = label.trim().toUpperCase().replace(/\s+/g, ' ');
		if (key in SIZE_ORDER) return SIZE_ORDER[key];
		const match = key.match(/^(\d+)XL$/);
		if (match) return 4 + Number(match[1]);
		return 100;
	}

	$: slug = $page.params.slug ?? product?.slug ?? '';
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
					url: `${SITE_URL}${productPath}`,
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
	$: variants = [...(product?.variants ?? [])].sort(
		(a, b) => sizeRank(a.label) - sizeRank(b.label) || a.label.localeCompare(b.label)
	);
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
		escort('add_to_cart', {
			path: `/store/${product.slug}`,
			product_slug: product.slug,
			price: (product.salePriceCents ?? product.priceCents) / 100
		});
		added = true;
		clearTimeout(addedTimer);
		addedTimer = setTimeout(() => (added = false), 6000);
	}

	function trackProductView(item: Product, slugValue: string) {
		if (lastTracked === slugValue) return;
		lastTracked = slugValue;
		escort('product_view', {
			path: `/store/${slugValue}`,
			product_slug: slugValue,
			price: (item.salePriceCents ?? item.priceCents) / 100
		});
	}

	function syncProduct(next: Product | null) {
		product = next;
		notFound = next === null;
		loading = false;
		selectedVariantId = null;
		quantity = 1;
		if (next) trackProductView(next, next.slug);
	}

	$: if ((data.product ?? null) !== product) {
		syncProduct(data.product ?? null);
	}

	onMount(() => {
		if (product) trackProductView(product, product.slug);
	});
</script>

<Seo
	title={product ? `${product.name} — Nous Academy Store` : 'Store — Nous Academy'}
	description={product?.lead || 'Shop apparel and objects from the Nous Academy Store.'}
	path={productPath}
	image={productImage ?? DEFAULT_OG_IMAGE}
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
							{#if !selectedVariant}
								<span class="stock-note">Select a size to see availability</span>
							{:else if selectedVariant.stock > 0}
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

				<details class="size-guide">
					<summary>Size guide</summary>
					<div class="size-guide-body">
						<p>
							Our shirts use standard adult unisex sizing. Choose your usual t-shirt size for a
							regular fit, or size up for a looser fit.
						</p>
						<ul>
							<li><strong>Medium:</strong> standard fit</li>
							<li><strong>Large:</strong> relaxed fit</li>
							<li><strong>XL:</strong> roomy fit</li>
						</ul>
						<p>
							Between sizes or unsure? Send us your usual size through the contact page and
							we&apos;ll help before you order.
						</p>
					</div>
				</details>

				<p class="fulfilment-note">
					Shipping is calculated at checkout · <a href="/refund-policy">14-day returns</a>
					(customer covers return shipping) · <a href="/shipping">Shipping policy</a>
				</p>

				<div class="add-actions">
					<button class="add-to-cart" type="button" disabled={!canAdd} on:click={onAddToCart}>
						{added
							? 'Added to cart ✓'
							: variants.length > 0 && !selectedVariant
								? 'Select a size'
								: variants.length > 0 && maxQuantity === 0
									? 'Sold out'
									: 'Add to cart'}
					</button>
					{#if added}
						<button class="view-cart" type="button" on:click={() => cartOpen.set(true)}>
							View cart
						</button>
					{/if}
				</div>
			</div>
		</div>

		{#if product.story.length}
			<div class="story">
				{#each product.story as section}
					<section class="story-section">
						<h2>{section.heading}</h2>
						{#each section.paragraphs as paragraph}
							<div class="story-paragraph">{@html renderStoryMarkdown(paragraph)}</div>
						{/each}
					</section>
				{/each}
			</div>
		{/if}
	{/if}
</section>

<style>
	.detail {
		--font-serif:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		--plum: #221420;
		--gold: #c9a86a;
		--ink: #2a211b;
		--muted: #6f5e52;
		--line: #e4d9c5;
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
		color: var(--ink);
	}

	.back {
		display: inline-block;
		margin-bottom: 20px;
		font-family: var(--font-serif);
		font-size: 0.95rem;
		color: var(--muted);
		text-decoration: none;
	}

	.back:hover {
		color: var(--plum);
	}

	.back:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 2px;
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
		background: #fffdf8;
		border: 1px solid var(--line);
		border-radius: 18px;
		padding: 24px;
		box-shadow: 0 12px 30px rgba(34, 20, 32, 0.08);
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	.name {
		margin: 8px 0 0;
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 600;
		line-height: 1.2;
		color: var(--plum);
	}

	.price {
		margin: 12px 0 0;
		font-family: var(--font-serif);
		font-size: 1.4rem;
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

	.lead {
		margin: 16px 0 0;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--ink);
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
		color: var(--muted);
	}

	.detail-row dd {
		margin: 0;
		color: var(--ink);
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
		font-family: var(--font-serif);
		font-size: 0.92rem;
		font-weight: 600;
		color: var(--plum);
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
		border: 1px solid #ddd1bc;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.85rem;
		color: var(--plum);
		cursor: pointer;
	}

	.size-option:hover:not(:disabled) {
		border-color: var(--gold);
	}

	.size-option:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 2px;
	}

	.size-option.is-selected {
		background: var(--plum);
		border-color: var(--plum);
		color: #f0e4c8;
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
		color: var(--muted);
	}

	.stock-note--out {
		color: #a5281b;
	}

	.quantity {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		border: 1px solid #ddd1bc;
		border-radius: 8px;
		overflow: hidden;
		background: #fff;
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

	.size-guide {
		margin-top: 16px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: #fffdf8;
		padding: 0 14px;
	}

	.size-guide summary {
		padding: 10px 0;
		font-family: var(--font-serif);
		font-size: 0.95rem;
		font-weight: 600;
		color: var(--plum);
		cursor: pointer;
	}

	.size-guide summary:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 2px;
		border-radius: 4px;
	}

	.size-guide-body {
		padding: 10px 0 12px;
		border-top: 1px solid #efe6d5;
	}

	.size-guide-body p {
		margin: 0;
		font-size: 0.84rem;
		line-height: 1.6;
		color: var(--ink);
	}

	.size-guide-body ul {
		margin: 8px 0;
		padding-left: 18px;
		font-size: 0.84rem;
		line-height: 1.6;
		color: var(--ink);
	}

	.fulfilment-note {
		margin: 14px 0 0;
		font-size: 0.8rem;
		line-height: 1.55;
		color: var(--muted);
	}

	.fulfilment-note a {
		color: var(--plum);
		text-decoration: underline;
		text-decoration-color: var(--gold);
		text-underline-offset: 2px;
	}

	.fulfilment-note a:hover {
		color: #7a5c28;
	}

	.fulfilment-note a:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
	}

	.add-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: 16px;
	}

	.add-to-cart {
		padding: 12px 22px;
		border: none;
		border-radius: 999px;
		background: var(--plum);
		color: #f0e4c8;
		font-family: var(--font-serif);
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background 140ms ease,
			color 140ms ease;
	}

	.add-to-cart:hover:not(:disabled) {
		background: #3a2636;
		color: #fff;
	}

	.add-to-cart:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 2px;
	}

	.add-to-cart:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.view-cart {
		padding: 11px 18px;
		border: 1px solid var(--gold);
		border-radius: 999px;
		background: #fffdf8;
		color: var(--plum);
		font-family: var(--font-serif);
		font-size: 0.95rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background 140ms ease,
			border-color 140ms ease;
	}

	.view-cart:hover {
		background: #f8f1e5;
		border-color: var(--plum);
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
		font-family: var(--font-serif);
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--plum);
	}

	.story-paragraph + .story-paragraph {
		margin-top: 10px;
	}

	.story-section :global(p) {
		margin: 0;
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--ink);
	}

	.story-section :global(p + p) {
		margin-top: 8px;
	}

	.story-section :global(ul),
	.story-section :global(ol) {
		margin: 0;
		padding-left: 22px;
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--ink);
	}

	.story-section :global(p + ul),
	.story-section :global(p + ol),
	.story-section :global(ul + p),
	.story-section :global(ol + p) {
		margin-top: 8px;
	}

	.story-section :global(li) {
		margin-top: 4px;
	}

	.story-section :global(li:first-child) {
		margin-top: 0;
	}

	.story-section :global(a) {
		color: #7a5c28;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.story-section :global(hr) {
		margin: 20px 0;
		border: none;
		border-top: 1px solid var(--line);
	}

	.story-section :global(h3),
	.story-section :global(h4) {
		margin: 16px 0 6px;
		font-family: var(--font-serif);
		font-size: 1rem;
		font-weight: 600;
		color: var(--plum);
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
