<script lang="ts">
	import LegalPage from '$lib/components/LegalPage.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Nous Academy shipping policy: live USPS, UPS, and FedEx rates at checkout, delivery estimates, order processing, and return shipping.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'Shipping Policy — Nous Academy',
		url: `${SITE_URL}/shipping`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo title="Shipping Policy — Nous Academy" {description} path="/shipping" {jsonLd} />

<LegalPage
	title="Shipping Policy"
	lead="How Nous Academy calculates shipping, prepares orders, and handles delivery."
	updated="December 16, 2026"
>
	<section>
		<h2>Live shipping rates</h2>
		<p>
			Shipping is calculated at checkout from live carrier quotes provided by USPS, UPS, and FedEx.
			The available services and prices depend on the destination address and the weight and
			dimensions of the items in your cart. The selected shipping charge is added to your order
			total before payment.
		</p>
	</section>

	<section>
		<h2>Delivery estimates</h2>
		<p>
			Transit times shown next to each rate are estimates supplied by the carrier and are not
			guaranteed delivery dates. Once a parcel leaves our hands, delivery is subject to carrier
			operations, weather, and customs where applicable. Tracking information will be sent to the
			email address provided on the order when available.
		</p>
	</section>

	<section>
		<h2>Order handling</h2>
		<p>
			Orders are prepared after payment is confirmed. If an item cannot be fulfilled, we will
			contact you using the email provided at checkout and issue a refund for the affected item
			where appropriate.
		</p>
	</section>

	<section>
		<h2>International orders</h2>
		<p>
			Availability outside the United States is shown by the live carrier quote at checkout. For
			international deliveries, any customs duties, taxes, or import fees charged by the
			destination country are the responsibility of the recipient.
		</p>
	</section>

	<section>
		<h2>Returns and return shipping</h2>
		<p>
			Returns are accepted within 14 days of delivery. Return shipping costs are the responsibility
			of the customer and are not covered by Nous Academy. See our
			<a href="/refund-policy">Refund &amp; Return Policy</a> for the full process.
		</p>
	</section>
</LegalPage>
