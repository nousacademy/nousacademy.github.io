<svelte:head>
	<title>Store — Nous Academy</title>
</svelte:head>

<section class="store">
	<header class="store-head">
		<h1 class="store-title">Store</h1>
		<p class="store-sub">Objects from the academy. Online checkout opens soon.</p>
	</header>

	<article class="product">
		<div class="product-media">
			<img
				class="product-photo"
				src="/img/store-black-tee.jpg"
				alt="Black Nous Academy t-shirt with a white cross and the letters Δ, Β, Η and Ϝ"
			/>
		</div>

		<div class="product-info">
			<p class="product-eyebrow">Apparel</p>
			<h2 class="product-name">Taped Up Odd Cross of Saturn</h2>
			<p class="product-price">$50</p>
			<p class="product-desc">
				A black cotton t-shirt printed with the living-axis cross and the corner letters Δ, Β, Η and
				Ϝ.
			</p>
			<p class="product-note">Online checkout coming soon.</p>
		</div>
	</article>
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
