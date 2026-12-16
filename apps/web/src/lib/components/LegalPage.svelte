<script lang="ts">
	export let title: string;
	export let lead: string;
	export let updated = '';
</script>

<section class="legal">
	<header class="legal-head">
		<p class="eyebrow">Nous Academy</p>
		<h1>{title}</h1>
		<p class="lead">{lead}</p>
		{#if updated}
			<p class="updated">Last updated: {updated}</p>
		{/if}
	</header>

	<div class="legal-body">
		<slot />
	</div>

	<p class="legal-contact">
		Questions about this page? <a href="/contact">Contact us</a>.
	</p>
</section>

<style>
	.legal {
		max-width: 820px;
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

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #5e35b1;
	}

	h1 {
		margin: 10px 0 0;
		font-size: 1.8rem;
		font-weight: 500;
		line-height: 1.2;
	}

	.lead {
		margin: 14px 0 0;
		font-size: 0.98rem;
		line-height: 1.65;
		color: #3d3832;
	}

	.updated {
		margin: 10px 0 0;
		font-size: 0.78rem;
		color: #8a8178;
	}

	.legal-body {
		display: grid;
		gap: 22px;
		margin-top: 28px;
		padding: 28px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.legal-body :global(h2) {
		margin: 0 0 8px;
		font-size: 1.05rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.legal-body :global(p) {
		margin: 0;
		font-size: 0.92rem;
		line-height: 1.7;
		color: #3d3832;
	}

	.legal-body :global(p + p) {
		margin-top: 10px;
	}

	.legal-body :global(ul) {
		margin: 10px 0 0;
		padding-left: 20px;
		display: grid;
		gap: 6px;
		font-size: 0.92rem;
		line-height: 1.65;
		color: #3d3832;
	}

	.legal-body :global(a),
	.legal-contact a {
		color: #5e35b1;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.legal-body :global(a:focus-visible),
	.legal-contact a:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 1px;
	}

	.legal-contact {
		margin: 20px 0 0;
		font-size: 0.88rem;
		color: #3d3832;
	}

	@media (max-width: 600px) {
		.legal {
			padding: 28px 12px 56px;
		}

		.legal-body {
			padding: 20px;
		}
	}
</style>
