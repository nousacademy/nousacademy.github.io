<script lang="ts">
	import { onMount } from 'svelte';
	import ProductGallery from '$lib/components/store/ProductGallery.svelte';
	import { escort } from '$lib/analytics';
	import type { PageData } from './$types';

	export let data: PageData;

	$: priceValue = Number(data.product.price.replace(/[^0-9.]/g, ''));

	onMount(() => {
		escort('product_view', {
			path: `/store/${data.product.slug}`,
			product_slug: data.product.slug,
			price: Number.isFinite(priceValue) ? priceValue : undefined
		});
	});
</script>

<svelte:head>
	<title>{data.product.name} · Nous Academy Store</title>
	<meta name="description" content={data.product.lead} />
</svelte:head>

<section class="detail">
	<a class="back" href="/store">← Store</a>

	<div class="hero">
		<ProductGallery images={data.product.images} name={data.product.name} />

		<div class="info">
			<p class="eyebrow">Apparel</p>
			<h1 class="name">{data.product.name}</h1>
			<p class="price">{data.product.price}</p>
			<p class="lead">{data.product.lead}</p>

			{#if data.product.details.length}
				<dl class="details">
					{#each data.product.details as detail}
						<div class="detail-row">
							<dt>{detail.label}</dt>
							<dd>{detail.value}</dd>
						</div>
					{/each}
				</dl>
			{/if}

			<p class="note">Online checkout coming soon.</p>
		</div>
	</div>

	<div class="story">
		{#each data.product.story as section}
			<section class="story-section">
				<h2>{section.heading}</h2>
				{#each section.paragraphs as paragraph}
					<p>{paragraph}</p>
				{/each}
			</section>
		{/each}
	</div>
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

	.note {
		margin: 24px 0 0;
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
