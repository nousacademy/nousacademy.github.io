<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { browser } from '$app/environment';
	import { mobileSidebarOpen } from '$lib/stores/ui';
	import SidebarContent from './SidebarContent.svelte';

	// SidebarContent lives in the desktop aside and in the mobile drawer, so it
	// is rendered twice; both stay in sync through the URL and the store.

	function handleOpenChange(open: boolean) {
		mobileSidebarOpen.set(open);
		if (!open && browser) {
			// The drawer is opened programmatically (no Dialog.Trigger), so
			// return focus to the menu button. Defer so it runs after the
			// dialog's own focus restoration.
			setTimeout(() => {
				const button = document.getElementById('menu-button');
				if (button instanceof HTMLElement) button.focus();
			}, 0);
		}
	}
</script>

<aside class="sidebar sidebar-desktop" aria-label="Site navigation">
	<SidebarContent />
</aside>

<Dialog.Root open={$mobileSidebarOpen} onOpenChange={handleOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay class="sidebar-drawer-overlay" />
		<Dialog.Content class="sidebar-drawer" aria-label="Site navigation">
			<Dialog.Close class="sidebar-drawer-close" aria-label="Close navigation">✕</Dialog.Close>
			<div class="sidebar">
				<SidebarContent onNavigate={() => mobileSidebarOpen.set(false)} />
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
