<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		window.location.replace(`/human-body/front${window.location.search}${window.location.hash}`);
	});
</script>

<svelte:head>
	<title>Redirecting to Front of the Body — Nous Academy</title>
	<meta name="robots" content="noindex, nofollow" />
	<link rel="canonical" href="https://nousacademy.github.io/human-body/front" />
</svelte:head>

<section class="redirect">
	<p>Redirecting to <a href="/human-body/front">Front of the Body</a>…</p>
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
