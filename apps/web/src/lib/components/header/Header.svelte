<script lang="ts">
	import { mobileSidebarOpen } from '$lib/stores/ui';
	import SourceSelect from './SourceSelect.svelte';
	import './header.styles.css';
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
		<img src="img/i-exist.jpg" alt="" />
	</button>

	<SourceSelect />
</header>
