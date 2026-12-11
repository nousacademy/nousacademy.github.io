<script lang="ts">
	import { mobileSidebarOpen } from '$lib/stores/ui';
	import './header.styles.css';
</script>

<header class="header site-header">
	<a href="/" class="logo">
		<img src="img/i-exist.jpg" alt="I Exist Logo" />
	</a>

	<button
		id="menu-button"
		class="menu-button"
		type="button"
		aria-label="Open navigation"
		aria-expanded={$mobileSidebarOpen}
		on:click={() => mobileSidebarOpen.set(true)}
	>
		<span aria-hidden="true">☰</span>
	</button>
</header>
