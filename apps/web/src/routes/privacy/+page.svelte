<script lang="ts">
	import LegalPage from '$lib/components/LegalPage.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const description =
		'Nous Academy privacy policy: what analytics, order, contact, and cart data is stored, how Stripe and shipping carriers are used, and how to opt out.';
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: 'Privacy Policy — Nous Academy',
		url: `${SITE_URL}/privacy`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};
</script>

<Seo title="Privacy Policy — Nous Academy" {description} path="/privacy" {jsonLd} />

<LegalPage
	title="Privacy Policy"
	lead="What Nous Academy collects when you read the atlas, use the store, or send a message — and the choices you have."
	updated="January 2, 2027"
>
	<section>
		<h2>Overview</h2>
		<p>
			Nous Academy is an educational atlas and a small store. We aim to collect only what is needed
			to operate the site, fulfil orders, respond to messages, and understand which pages are
			useful. We do not sell personal information.
		</p>
	</section>

	<section>
		<h2>Analytics</h2>
		<p>
			The site records pageview, atlas, and store interaction events (such as pageview, node_view,
			store_view, product_view, add_to_cart, cart_abandoned, and button_click). Events may include
			the page path, knowledge-set source ID, selected node ID, type, and title, product slug, price
			or cart subtotal, clicked button label, viewport width, external referrer hostname, and the
			country inferred from the network request.
		</p>
		<p>
			We use two pseudonymous identifiers stored in your browser rather than a name or email: a
			visitor ID in localStorage that rotates every 90 days, and a tab-scoped session ID in
			sessionStorage. We do not store IP addresses in the analytics table. You can opt out by
			visiting any page with <code>?analytics=off</code>, and the site also respects Global Privacy
			Control and Do Not Track signals.
		</p>
		<p>
			If you enter your email on the Thema birth-chart page to receive the full reading, we store
			your email address together with the chart details (chart type, birth date, birth time,
			birthplace or coordinates, timezone, and computed placements and aspects) in our analytics
			database so we can track readings and follow up. This tracking is also skipped when analytics
			is opted out.
		</p>
	</section>

	<section>
		<h2>Orders and payments</h2>
		<p>
			When you place an order, we store your name, email, optional phone number, shipping address,
			order notes, ordered items, totals, and order status so we can prepare and support the order.
			Email receipts and payment notifications are delivered through Stripe. Payment card details
			are entered on Stripe and are not stored by Nous Academy.
		</p>
		<p>
			Live shipping quotes are requested from USPS, UPS, and FedEx using the destination address and
			package details. Order and contact notifications are sent through Resend using the email
			addresses you provide.
		</p>
	</section>

	<section>
		<h2>Contact messages</h2>
		<p>
			When you submit the contact form, your name, email address, subject, and message are sent to
			the Nous Academy inbox so we can reply. Please do not include sensitive information in the
			message field.
		</p>
	</section>

	<section>
		<h2>Email newsletter</h2>
		<p>
			If you subscribe to the Nous Academy newsletter, your email address is collected and stored by
			Buttondown, our newsletter provider. We use it only to send occasional essays, updates to the
			atlas, and news about new work. You can unsubscribe at any time using the link included in
			every email or by contacting us. We do not sell or share your email address for advertising.
		</p>
		<p>
			Buttondown may process limited technical data such as your IP address and email engagement
			information to deliver and measure the newsletter; see
			<a href="https://buttondown.com/legal/privacy" target="_blank" rel="noopener noreferrer"
				>Buttondown&apos;s privacy policy</a
			>.
		</p>
	</section>

	<section>
		<h2>Local storage and cookies</h2>
		<p>We do not use advertising or third-party tracking cookies. Browser storage is used for:</p>
		<ul>
			<li>Your shopping cart in localStorage.</li>
			<li>A checkout draft in sessionStorage while you complete an order.</li>
			<li>Pseudonymous analytics visitor ID cookie and localStorage entry, session ID.</li>
			<li>First-touch landing page, referrer, and UTM attribution for the session.</li>
			<li>An admin session token in sessionStorage after an administrator signs in.</li>
		</ul>
	</section>

	<section>
		<h2>Service providers</h2>
		<p>
			The site is hosted on GitHub Pages. Payments are processed by Stripe, transactional email
			delivery by Resend, newsletter delivery and subscriber management by Buttondown, and shipping
			quotes are provided by the selected carriers. These providers process data on our behalf to
			deliver their services.
		</p>
	</section>

	<section>
		<h2>Retention and your choices</h2>
		<p>
			Order records are kept as needed for accounting, customer service, and legal obligations.
			Analytics events are retained until cleared from the analytics database. You may ask for
			access to, correction of, or deletion of personal information by contacting us; we may need to
			keep certain order records where required by law.
		</p>
	</section>

	<section>
		<h2>Changes</h2>
		<p>
			We may update this policy as the site changes. The date at the top shows when it was last
			revised.
		</p>
	</section>
</LegalPage>
