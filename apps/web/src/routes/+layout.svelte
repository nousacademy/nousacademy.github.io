<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import '$lib/styles/bodymap.css';
	import Header from '$lib/components/header/Header.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" />
	<link
		href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<Header />

<main class="site-main">
	{@render children()}
</main>

<footer class="site-footer">
	<small>
		© {new Date().getFullYear()} Nous Academy · An atlas of symbolic anatomy
	</small>
</footer>

<style>
	.site-main {
		min-height: calc(100vh - 96px);
	}

	.site-footer {
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		font-size: 0.875rem; /* MUI default-ish */
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-top: 1px solid #eee;
	}
</style>
