<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Nous Academy refund and return policy: items may be returned within 14 days of delivery; return shipping costs are not covered by Nous Academy.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'Refund & Return Policy — Nous Academy',
		url: `${SITE_URL}/refund-policy`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo
	title="Refund & Return Policy — Nous Academy"
	{description}
	path="/refund-policy"
	image="/img/main/hermes-themis-zeus-athena.jpeg"
	imageAlt="Hermes, Themis, Zeus, and Athena gathered in council"
	{jsonLd}
/>

<section class="policy">
	<div class="policy-hero">
		<div class="policy-heading">
			<p class="eyebrow">Nous Academy Store</p>
			<h1>Refund &amp; Return Policy</h1>
			<p class="lead">
				We want you to be happy with your order. If something isn&apos;t right, you may return it
				within 14 days.
			</p>
		</div>
		<div class="policy-art">
			<img
				src="/img/main/hermes-themis-zeus-athena.jpeg"
				alt="Hermes, Themis, Zeus, and Athena gathered in council"
			/>
		</div>
	</div>

	<div class="policy-body">
		<section class="policy-section">
			<h2>14-day return window</h2>
			<p>
				You have <strong>14 days from the date of delivery</strong> to return your item to Nous Academy.
			</p>
		</section>

		<section class="policy-section">
			<h2>Return shipping</h2>
			<p>
				Return shipping costs are the responsibility of the customer. Nous Academy does not cover
				return shipping.
			</p>
		</section>

		<section class="policy-section">
			<h2>Refunds</h2>
			<p>
				Once your returned item is received, your refund will be issued to the original payment
				method.
			</p>
		</section>
	</div>
</section>

<style>
	.policy {
		max-width: 900px;
		margin: 0 auto;
		padding: 40px 20px 72px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	.policy-hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		gap: 32px;
		align-items: center;
		margin-bottom: 28px;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	h1 {
		margin: 10px 0 0;
		font-size: 1.8rem;
		font-weight: 500;
		line-height: 1.2;
	}

	.lead {
		margin: 14px 0 0;
		font-size: 0.95rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.policy-art img {
		display: block;
		width: 100%;
		height: auto;
	}

	.policy-body {
		display: grid;
		gap: 18px;
		padding: 28px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.policy-section h2 {
		margin: 0 0 8px;
		font-size: 1rem;
		font-weight: 500;
	}

	.policy-section p {
		margin: 0;
		font-size: 0.92rem;
		line-height: 1.65;
		color: #3d3832;
	}

	.policy-section strong {
		font-weight: 500;
		color: #1d1a16;
	}

	@media (max-width: 760px) {
		.policy {
			padding: 28px 12px 56px;
		}

		.policy-hero {
			grid-template-columns: 1fr;
			gap: 20px;
		}

		.policy-art {
			max-width: 320px;
			margin: 0 auto;
		}

		.policy-body {
			padding: 20px;
		}
	}
</style>
