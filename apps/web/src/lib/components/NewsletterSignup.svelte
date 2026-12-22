<script lang="ts">
	import { BUTTONDOWN_ACTION } from '$lib/newsletter';
	import { escortOnExit } from '$lib/analytics';

	export let source = 'site';
	export let heading = 'New essays from Nous Academy';
	export let description =
		'Occasional notes on symbolic anatomy, new knowledge sets, and updates to the atlas. No spam, unsubscribe anytime.';

	$: sourceSlug = source
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	$: inputId = `newsletter-email-${sourceSlug}`;
	$: headingId = `newsletter-title-${sourceSlug}`;
	$: sourceTag = `signup-${sourceSlug}`;
	$: campaign = `newsletter-${sourceSlug}`;

	function onSubmit() {
		escortOnExit('newsletter_signup', {
			path: window.location.pathname,
			button: sourceSlug
		});
	}
</script>

<section class="newsletter" aria-labelledby={headingId}>
	<p class="eyebrow">Newsletter</p>
	<h2 id={headingId}>{heading}</h2>
	<p class="description">{description}</p>

	<form action={BUTTONDOWN_ACTION} method="post" class="newsletter-form" on:submit={onSubmit}>
		<input type="hidden" name="embed" value="1" />
		<input type="hidden" name="tag" value="newsletter" />
		<input type="hidden" name="tag" value={sourceTag} />
		<input type="hidden" name="utm_source" value="nousacademy.github.io" />
		<input type="hidden" name="utm_medium" value="website" />
		<input type="hidden" name="utm_campaign" value={campaign} />

		<label class="sr-only" for={inputId}>Email address</label>
		<div class="fields">
			<input
				id={inputId}
				type="email"
				name="email"
				placeholder="you@example.com"
				autocomplete="email"
				required
			/>
			<button type="submit">Subscribe</button>
		</div>
	</form>

	<p class="fine-print">
		By subscribing you agree to receive occasional emails. Unsubscribe anytime. <a href="/privacy"
			>Privacy policy</a
		>.
	</p>
</section>

<style>
	.newsletter {
		max-width: 720px;
		margin: 0 auto;
		padding: 22px 24px;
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

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	h2 {
		margin: 8px 0 0;
		font-family:
			'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif;
		font-size: 1.25rem;
		font-weight: 600;
		line-height: 1.3;
		color: #221420;
	}

	.description {
		margin: 8px 0 0;
		font-size: 0.9rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.fields {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 16px;
	}

	input[type='email'] {
		flex: 1 1 220px;
		min-width: 0;
		padding: 10px 14px;
		border: 1px solid #cbbda6;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.9rem;
		color: #1d1a16;
	}

	input[type='email']::placeholder {
		color: #8a8178;
	}

	input[type='email']:focus-visible {
		border-color: #7a5c28;
	}

	button {
		flex: 0 0 auto;
		padding: 10px 20px;
		border: none;
		border-radius: 999px;
		background: #221420;
		color: #f0e4c8;
		font: inherit;
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		transition: background 140ms ease;
	}

	button:hover {
		background: #3a2636;
	}

	.fine-print {
		margin: 12px 0 0;
		font-size: 0.74rem;
		line-height: 1.5;
		color: #6f6860;
	}

	.fine-print a {
		color: #7a5c28;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	@media (max-width: 520px) {
		.newsletter {
			padding: 18px;
		}
	}
</style>
