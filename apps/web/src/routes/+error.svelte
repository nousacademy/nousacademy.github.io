<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { escort } from '$lib/analytics';
	import Seo from '$lib/components/Seo.svelte';

	$: status = $page.status;
	$: notFound = status === 404;

	onMount(() => {
		if (notFound) {
			escort('not_found', { path: window.location.pathname });
		}
	});

	function retry() {
		window.location.reload();
	}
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
			<button class="recovery-primary" type="button" on:click={retry}>Try again</button>
			<a href="/">Back to home</a>
			<a href="/human-body">Explore the body atlas</a>
			<a href="/magic/squares">Magic Squares</a>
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
		color: #7a5c28;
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

	.recovery a,
	.recovery button {
		display: inline-block;
		padding: 8px 14px;
		border: 1px solid #ddd6ca;
		border-radius: 999px;
		background: #fff;
		color: #1d1a16;
		font-family: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
		transition:
			background 140ms ease,
			color 140ms ease,
			border-color 140ms ease;
	}

	.recovery a:hover,
	.recovery button:hover {
		border-color: #7a5c28;
		color: #7a5c28;
	}

	.recovery a:focus-visible,
	.recovery button:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
		border-color: #7a5c28;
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
