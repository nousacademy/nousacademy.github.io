<script lang="ts">
	type ProductImage = { src: string; alt: string };
	type ProductDetail = { label: string; value: string };
	type Product = {
		slug: string;
		name: string;
		price: string;
		description: string;
		details: ProductDetail[];
		images: ProductImage[];
	};

	const products: Product[] = [
		{
			slug: 'taped-up-odd-cross',
			name: 'Taped Up Odd Cross of Saturn',
			price: '$50',
			description:
				'A black cotton t-shirt printed with the living-axis cross and the corner letters Δ, Β, Η and Ϝ.',
			details: [{ label: 'Color', value: 'Black' }],
			images: [
				{
					src: '/img/store-black-tee.jpg',
					alt: 'Black Nous Academy t-shirt with a white cross and the letters Δ, Β, Η and Ϝ'
				}
			]
		},
		{
			slug: 'sameness-difference-being',
			name: 'Sameness, Difference & Being — Burgundy Tee',
			price: '$24.99',
			description:
				'Sameness stands as Ouranus in a black robe beside the Hekatonkheires and Cyclopes, imprisoned in Tartarus. Difference appears as Gaia in white above the serpent-haired Erinyes, while Being is winged Kronos with his scythe, delivering the blow that begins the cosmos. Inspired by Platonic philosophy and Greek creation myth.',
			details: [
				{ label: 'Color', value: 'Burgundy' },
				{ label: 'Fabric', value: '100% ring-spun cotton (Tultex)' }
			],
			images: [
				{
					src: '/img/store-burgundy-tee.jpg',
					alt: 'Person wearing the burgundy Nous Academy t-shirt with the Greek creation-myth print'
				},
				{
					src: '/img/store-burgundy-tee-detail.jpg',
					alt: 'Close-up of the white Greek creation-myth print on burgundy cotton'
				}
			]
		}
	];

	let activeImages: Record<string, number> = {};
</script>

<svelte:head>
	<title>Store — Nous Academy</title>
</svelte:head>

<section class="store">
	<header class="store-head">
		<h1 class="store-title">Store</h1>
		<p class="store-sub">Objects from the academy. Online checkout opens soon.</p>
	</header>

	{#each products as product (product.slug)}
		{@const activeIndex = activeImages[product.slug] ?? 0}
		{@const activeImage = product.images[activeIndex] ?? product.images[0]}
		<article class="product">
			<div class="product-gallery">
				<div class="product-media">
					<img class="product-photo" src={activeImage.src} alt={activeImage.alt} />
				</div>

				{#if product.images.length > 1}
					<div class="product-thumbs">
						{#each product.images as image, index}
							<button
								type="button"
								class="product-thumb"
								class:is-active={index === activeIndex}
								aria-label={`Show image ${index + 1} of ${product.name}`}
								aria-pressed={index === activeIndex}
								on:click={() => (activeImages = { ...activeImages, [product.slug]: index })}
							>
								<img src={image.src} alt="" />
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<div class="product-info">
				<p class="product-eyebrow">Apparel</p>
				<h2 class="product-name">{product.name}</h2>
				<p class="product-price">{product.price}</p>
				<p class="product-desc">{product.description}</p>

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

				<p class="product-note">Online checkout coming soon.</p>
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

	.product-gallery {
		min-width: 0;
	}

	.product-media {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #f4f1ea;
		border-radius: 12px;
		overflow: hidden;
		aspect-ratio: 1;
	}

	.product-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.product-thumbs {
		display: flex;
		gap: 8px;
		margin-top: 10px;
	}

	.product-thumb {
		width: 56px;
		height: 56px;
		padding: 0;
		border: 1px solid #e0dbd2;
		border-radius: 8px;
		overflow: hidden;
		background: #f4f1ea;
		cursor: pointer;
	}

	.product-thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.product-thumb.is-active {
		border-color: #1d1a16;
	}

	.product-thumb:focus-visible {
		outline: 2px solid #1d1a16;
		outline-offset: 2px;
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

	.product-price {
		margin: 10px 0 0;
		font-size: 1.25rem;
		font-weight: 500;
		color: #1d1a16;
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

	.product-note {
		margin: 22px 0 0;
		font-size: 0.8rem;
		color: #8a8178;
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
