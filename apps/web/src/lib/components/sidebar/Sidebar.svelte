<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { mobileSidebarOpen } from '$lib/stores/ui';
	import './sidebar.styles.css';

	$: pathname = $page.url.pathname;
	$: isFront = pathname === '/front';
	$: isBack = pathname === '/back';
	$: isMagicSquares = pathname === '/magic-squares';
	$: isArticles = pathname === '/articles' || pathname.startsWith('/articles/');
	$: isStore = pathname === '/store' || pathname.startsWith('/store/');
	$: isContact = pathname === '/contact';

	function close() {
		mobileSidebarOpen.set(false);
	}

	function handleOpenChange(open: boolean) {
		mobileSidebarOpen.set(open);
		if (!open && browser) {
			// The drawer is opened from the header button, not a Dialog.Trigger,
			// so return focus to it after the dialog's own restoration runs.
			setTimeout(() => document.getElementById('nav-toggle')?.focus(), 0);
		}
	}
</script>

<Dialog.Root open={$mobileSidebarOpen} onOpenChange={handleOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay class="drawer-overlay" />
		<Dialog.Content class="drawer" aria-label="Site navigation">
			<nav class="drawer-nav" aria-label="Primary">
				<a href="/front" aria-current={isFront ? 'page' : undefined} on:click={close}>
					Front of the body
				</a>
				<a href="/back" aria-current={isBack ? 'page' : undefined} on:click={close}>
					Back of the body
				</a>
				<a
					href="/magic-squares"
					aria-current={isMagicSquares ? 'page' : undefined}
					on:click={close}
				>
					Magic Squares
				</a>
				<a href="/articles" aria-current={isArticles ? 'page' : undefined} on:click={close}>
					Articles
				</a>
				<a href="/store" aria-current={isStore ? 'page' : undefined} on:click={close}> Store </a>
				<a href="/contact" aria-current={isContact ? 'page' : undefined} on:click={close}>
					Contact
				</a>
			</nav>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
