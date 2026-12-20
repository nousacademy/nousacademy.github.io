<script lang="ts">
	import { formatPrice, resolveImageUrl } from '$lib/store/api';
	import type { Product } from '$lib/store/types';

	export let product: Product | null = null;
	export let ctaLabel = 'View in the store';

	$: image = product?.images[0] ? resolveImageUrl(product.images[0].url) : null;
	$: priceCents = product ? (product.salePriceCents ?? product.priceCents) : 0;
</script>

{#if product}
	<aside class="related-product" aria-label="Related product">
		<a class="image-link" href={`/store/${product.slug}`} tabindex="-1" aria-hidden="true">
			{#if image}
				<img src={image} alt="" loading="lazy" />
			{/if}
		</a>

		<div class="body">
			<p class="eyebrow">From the essay</p>
			<h2>
				<a href={`/store/${product.slug}`}>{product.name}</a>
			</h2>
			{#if product.lead}
				<p class="lead">{product.lead}</p>
			{/if}
			<div class="action-row">
				<span class="price">
					{formatPrice(priceCents)}
					{#if product.salePriceCents !== null}
						<s>{formatPrice(product.priceCents)}</s>
					{/if}
				</span>
				<a class="cta" href={`/store/${product.slug}`}>{ctaLabel} →</a>
			</div>
		</div>
	</aside>
{/if}

<style>
	.related-product {
		display: grid;
		grid-template-columns: 150px minmax(0, 1fr);
		gap: 22px;
		align-items: center;
		max-width: 720px;
		margin: 40px auto 0;
		padding: 18px;
		border: 1px solid #e4d9c5;
		border-radius: 16px;
		background: linear-gradient(180deg, #fffdf8, #f8f3e9);
		color: #1d1a16;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.image-link {
		display: block;
		overflow: hidden;
		border-radius: 12px;
		background: #f4f1ea;
		aspect-ratio: 1;
	}

	.image-link img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	h2 {
		margin: 6px 0 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.2rem;
		font-weight: 600;
		line-height: 1.3;
		color: #221420;
	}

	h2 a {
		color: inherit;
		text-decoration: none;
	}

	h2 a:hover {
		color: #7a5c28;
	}

	.lead {
		margin: 8px 0 0;
		font-size: 0.86rem;
		line-height: 1.55;
		color: #3d3832;
	}

	.action-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-top: 14px;
	}

	.price {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		font-size: 0.95rem;
		font-weight: 600;
		color: #221420;
	}

	.price s {
		font-size: 0.82rem;
		font-weight: 400;
		color: #8a8178;
	}

	.cta {
		display: inline-block;
		padding: 9px 16px;
		border-radius: 999px;
		background: #221420;
		color: #f0e4c8;
		font-size: 0.84rem;
		font-weight: 500;
		text-decoration: none;
		transition: background 140ms ease;
	}

	.cta:hover,
	.cta:focus-visible {
		background: #3a2636;
	}

	@media (max-width: 560px) {
		.related-product {
			grid-template-columns: 1fr;
			gap: 14px;
			padding: 16px;
		}

		.image-link {
			max-width: 220px;
		}
	}
</style>
