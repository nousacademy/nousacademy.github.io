<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { mobileSidebarOpen } from '$lib/stores/ui';
	import CloseIcon from '$lib/components/CloseIcon.svelte';
	import './sidebar.styles.css';

	$: pathname = $page.url.pathname;
	$: isHome = pathname === '/';
	$: isFront = pathname === '/human-body/front';
	$: isBack = pathname === '/human-body/back';
	$: isHead = pathname === '/human-body/head';
	$: isSubtle = pathname === '/human-body/subtle';
	$: isHumanBody = pathname === '/human-body' || pathname.startsWith('/human-body/');
	$: isMagic = pathname === '/magic' || pathname.startsWith('/magic/');
	$: isMagicSquares = pathname === '/magic/squares';
	$: isMagicCube = pathname === '/magic/cube';
	$: isMagicThema = pathname === '/magic/thema';
	$: isArticles = pathname === '/articles' || pathname.startsWith('/articles/');
	$: isStore = pathname === '/store' || pathname.startsWith('/store/');
	$: isAbout = pathname === '/about';
	$: isContact = pathname === '/contact';

	function close() {
		mobileSidebarOpen.set(false);
	}

	function handleOpenChange(open: boolean) {
		mobileSidebarOpen.set(open);
		if (!open && browser) {
			// The drawer is opened from the header menu button, not a Dialog.Trigger,
			// so return focus to it after the dialog's own restoration runs.
			setTimeout(() => document.getElementById('menu-toggle')?.focus(), 0);
		}
	}
</script>

<Dialog.Root open={$mobileSidebarOpen} onOpenChange={handleOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay class="drawer-overlay" />
		<Dialog.Content id="site-drawer" class="drawer" aria-label="Site navigation">
			<div class="drawer-head">
				<span class="drawer-title">Menu</span>
				<Dialog.Close class="drawer-close" aria-label="Close menu">
					<CloseIcon />
				</Dialog.Close>
			</div>
			<nav class="drawer-nav" aria-label="Primary">
				<a href="/" aria-current={isHome ? 'page' : undefined} on:click={close}> Home </a>
				<a href="/human-body" aria-current={isHumanBody ? 'true' : undefined} on:click={close}>
					Human Body
				</a>
				<div class="drawer-subnav" role="group" aria-label="Human Body views">
					<a href="/human-body/front" aria-current={isFront ? 'page' : undefined} on:click={close}>
						Front
					</a>
					<a href="/human-body/back" aria-current={isBack ? 'page' : undefined} on:click={close}>
						Back
					</a>
					<a href="/human-body/head" aria-current={isHead ? 'page' : undefined} on:click={close}>
						Head
					</a>
					<a
						href="/human-body/subtle"
						aria-current={isSubtle ? 'page' : undefined}
						on:click={close}
					>
						Subtle
					</a>
				</div>
				<a href="/magic" aria-current={isMagic ? 'true' : undefined} on:click={close}> Magic </a>
				<div class="drawer-subnav" role="group" aria-label="Magic pages">
					<a
						href="/magic/squares"
						aria-current={isMagicSquares ? 'page' : undefined}
						on:click={close}
					>
						Squares
					</a>
					<a href="/magic/cube" aria-current={isMagicCube ? 'page' : undefined} on:click={close}>
						Cubes
					</a>
					<a href="/magic/thema" aria-current={isMagicThema ? 'page' : undefined} on:click={close}>
						Thema
					</a>
				</div>
				<a href="/articles" aria-current={isArticles ? 'page' : undefined} on:click={close}>
					Articles
				</a>
				<a href="/store" aria-current={isStore ? 'page' : undefined} on:click={close}> Store </a>
				<a href="/about" aria-current={isAbout ? 'page' : undefined} on:click={close}> About </a>
				<a href="/contact" aria-current={isContact ? 'page' : undefined} on:click={close}>
					Contact
				</a>
			</nav>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
