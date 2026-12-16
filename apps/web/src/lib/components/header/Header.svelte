<script lang="ts">
	import { page } from '$app/stores';
	import { mobileSidebarOpen } from '$lib/stores/ui';
	import SourceSelect from './SourceSelect.svelte';
	import LetterSelect from './LetterSelect.svelte';
	import './header.styles.css';

	$: pathname = $page.url.pathname;
	$: isMagicSquares = pathname === '/magic-squares';
	$: isBodymap = pathname === '/front' || pathname === '/back';
</script>

<header class="site-header">
	<button
		id="nav-toggle"
		class="logo-button"
		type="button"
		aria-label="Open navigation"
		aria-expanded={$mobileSidebarOpen}
		on:click={() => mobileSidebarOpen.update((open) => !open)}
	>
		<img src="/img/i-exist.jpg" alt="Nous Academy" />
	</button>

	{#if isMagicSquares}
		<LetterSelect />
	{:else if isBodymap}
		<SourceSelect />
	{/if}
</header>
