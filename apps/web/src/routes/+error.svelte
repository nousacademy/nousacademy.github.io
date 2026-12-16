<script lang="ts">
	import { page } from '$app/stores';
	import Seo from '$lib/components/Seo.svelte';

	$: status = $page.status;
	$: notFound = status === 404;
</script>

<Seo
	title={notFound ? 'Page not found — Nous Academy' : 'Something went wrong — Nous Academy'}
	description="The page you requested could not be found. Return to the Nous Academy atlas, articles, or store."
	path="/"
	noindex
/>

<section class="error-page" aria-labelledby="error-title">
	<div class="error-card">
		<p class="eyebrow">Nous Academy</p>
		<p class="code" aria-hidden="true">{status}</p>
		<h1 id="error-title">{notFound ? 'Page not found' : 'Something went wrong'}</h1>
		<p class="message">
			{notFound
				? 'The page you were looking for may have moved or no longer exists. Try one of these instead:'
				: 'An unexpected error occurred while loading this page. You can return to one of these pages:'}
		</p>
		<nav class="recovery" aria-label="Recovery links">
			<a class="recovery-primary" href="/">Back to home</a>
			<a href="/front">Explore the body atlas</a>
			<a href="/magic-squares">Magic Squares</a>
			<a href="/articles">Articles</a>
			<a href="/store">Store</a>
			<a href="/about">About</a>
			<a href="/contact">Contact</a>
		</nav>
	</div>
</section>

<style>
	.error-page {
		min-height: calc(100vh - 160px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 40px 16px 64px;
		box-sizing: border-box;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	.error-card {
		width: min(620px, 100%);
		box-sizing: border-box;
		padding: 32px 28px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #5e35b1;
	}

	.code {
		margin: 8px 0 0;
		font-size: 2.5rem;
		font-weight: 500;
		line-height: 1;
		color: #c9a86a;
	}

	h1 {
		margin: 8px 0 0;
		font-size: 1.7rem;
		font-weight: 500;
		line-height: 1.2;
	}

	.message {
		margin: 12px 0 0;
		font-size: 0.94rem;
		line-height: 1.65;
		color: #3d3832;
	}

	.recovery {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 22px;
	}

	.recovery a {
		display: inline-block;
		padding: 8px 14px;
		border: 1px solid #ddd6ca;
		border-radius: 999px;
		background: #fff;
		color: #1d1a16;
		font-size: 0.85rem;
		font-weight: 500;
		text-decoration: none;
		transition:
			background 140ms ease,
			color 140ms ease,
			border-color 140ms ease;
	}

	.recovery a:hover {
		border-color: #5e35b1;
		color: #5e35b1;
	}

	.recovery a:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 1px;
		border-color: #5e35b1;
	}

	.recovery .recovery-primary {
		border-color: #221420;
		background: #221420;
		color: #f0e4c8;
	}

	.recovery .recovery-primary:hover {
		border-color: #3a2636;
		background: #3a2636;
		color: #fff;
	}

	@media (max-width: 560px) {
		.error-card {
			padding: 24px 20px;
		}
	}
</style>
