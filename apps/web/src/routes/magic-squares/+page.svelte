<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		window.location.replace(`/magic/squares${window.location.search}${window.location.hash}`);
	});
</script>

<svelte:head>
	<title>Redirecting to Magic Squares — Nous Academy</title>
	<meta name="robots" content="noindex, nofollow" />
	<link rel="canonical" href="https://nousacademy.github.io/magic/squares" />
</svelte:head>

<section class="redirect">
	<p>Redirecting to <a href="/magic/squares">Magic Squares</a>…</p>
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
