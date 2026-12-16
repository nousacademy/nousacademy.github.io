<script lang="ts">
	import LegalPage from '$lib/components/LegalPage.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Nous Academy terms of service: using the symbolic anatomy atlas and API, store orders and payments, intellectual property, and disclaimers.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'Terms of Service — Nous Academy',
		url: `${SITE_URL}/terms`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo title="Terms of Service — Nous Academy" {description} path="/terms" {jsonLd} />

<LegalPage
	title="Terms of Service"
	lead="The ground rules for using the Nous Academy atlas, articles, data, and store."
	updated="December 16, 2026"
>
	<section>
		<h2>Using the site</h2>
		<p>
			By accessing Nous Academy you agree to these terms. The site is provided for educational,
			editorial, and informational purposes. You may browse, share links to, and cite the public
			pages and datasets, provided you do not misrepresent their source or attempt to disrupt,
			scrape in a way that degrades service, or misuse the public API.
		</p>
	</section>

	<section>
		<h2>Content and intellectual property</h2>
		<p>
			The articles, knowledge-set descriptions, visualizations, site design, and product designs
			are the work of Nous Academy unless otherwise noted. Primary texts and referenced traditions
			remain part of the public domain or their respective sources. Do not republish substantial
			parts of the site or sell merchandise bearing Nous Academy designs without permission.
		</p>
	</section>

	<section>
		<h2>Orders and payments</h2>
		<p>
			Product descriptions and prices are shown at checkout and may change without notice. Orders
			are subject to availability and confirmation. Payment is processed securely by Stripe; by
			submitting an order you authorize the applicable total, including the selected shipping rate.
			If an item is unavailable or pricing is clearly incorrect, we may cancel and refund the
			affected order.
		</p>
	</section>

	<section>
		<h2>Shipping and returns</h2>
		<p>
			Shipping rates and delivery estimates are calculated at checkout and are not guaranteed.
			Returns are governed by our <a href="/refund-policy">Refund &amp; Return Policy</a>: items may
			be returned within 14 days of delivery, and return shipping is covered by the customer. See
			our <a href="/shipping">Shipping Policy</a> for more details.
		</p>
	</section>

	<section>
		<h2>Educational content</h2>
		<p>
			The atlas explores symbolic, religious, philosophical, and historical interpretations of the
			body. It is not medical, legal, or financial advice. Historical correspondences are presented
			for study and comparison, not as claims of scientific or therapeutic efficacy.
		</p>
	</section>

	<section>
		<h2>External links</h2>
		<p>
			The site may link to third-party services such as Instagram, Stripe, or shipping carriers.
			We are not responsible for the content, policies, or availability of third-party services.
		</p>
	</section>

	<section>
		<h2>Disclaimers and limitation of liability</h2>
		<p>
			The site and store are provided “as is” and “as available.” To the fullest extent permitted
			by applicable law, Nous Academy is not liable for indirect, incidental, or consequential
			damages arising from use of the site or an order, and our total liability for an order is
			limited to the amount paid for that order.
		</p>
	</section>

	<section>
		<h2>Changes and contact</h2>
		<p>
			We may update these terms as the site or store changes; the date above shows the latest
			revision. Questions can be sent through the <a href="/contact">contact page</a>.
		</p>
	</section>
</LegalPage>
