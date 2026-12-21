<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		window.location.replace(`/human-body/back${window.location.search}${window.location.hash}`);
	});
</script>

<svelte:head>
	<title>Redirecting to Back of the Body — Nous Academy</title>
	<meta name="robots" content="noindex, nofollow" />
	<link rel="canonical" href="https://nousacademy.github.io/human-body/back" />
</svelte:head>

<section class="redirect">
	<p>Redirecting to <a href="/human-body/back">Back of the Body</a>…</p>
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
