<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		window.location.replace(
			`/articles/the-head-region-across-ancient-traditions${window.location.search}${window.location.hash}`
		);
	});
</script>

<svelte:head>
	<title>Redirecting to Threshold of Identity — Nous Academy</title>
	<meta name="robots" content="noindex, nofollow" />
	<link
		rel="canonical"
		href="https://nousacademy.github.io/articles/the-head-region-across-ancient-traditions"
	/>
</svelte:head>

<section class="redirect">
	<p>
		Redirecting to <a href="/articles/the-head-region-across-ancient-traditions"
			>Threshold of Identity, Vision, and Sacred Utterance</a
		>…
	</p>
</section>

<style>
	.redirect {
		max-width: 760px;
		margin: 40px auto;
		padding: 0 20px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}
	.redirect a {
		color: #7a5c28;
	}
</style>
