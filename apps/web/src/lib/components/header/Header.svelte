<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { page } from '$app/stores';
	import { mobileSidebarOpen, cartOpen } from '$lib/stores/ui';
	import { cartCount } from '$lib/store/cart';
	import './header.styles.css';

	let scrolled = false;

	function onScroll() {
		scrolled = window.scrollY > 40;
	}

	onMount(() => {
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') window.removeEventListener('scroll', onScroll);
	});

	$: pathname = $page.url.pathname;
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
	$: hideCart =
		pathname.startsWith('/admin') ||
		pathname === '/store/checkout' ||
		pathname.startsWith('/store/checkout/');
</script>

<header class="site-header" class:is-scrolled={scrolled}>
	<div class="header-inner">
		<a class="brand" href="/" aria-label="Nous Academy — home">
			<img class="brand-icon" src="/img/main/i-exist.jpg" alt="" />
		</a>

		<nav class="main-nav" aria-label="Primary">
			<div class="nav-item nav-item--has-sub">
				<a class="nav-link" href="/human-body" aria-current={isHumanBody ? 'true' : undefined}>
					Human Body
					<span class="nav-caret" aria-hidden="true">▾</span>
				</a>
				<div class="nav-subnav" role="group" aria-label="Human Body views">
					<a href="/human-body/front" aria-current={isFront ? 'page' : undefined}>Front</a>
					<a href="/human-body/back" aria-current={isBack ? 'page' : undefined}>Back</a>
					<a href="/human-body/head" aria-current={isHead ? 'page' : undefined}>Head</a>
					<a href="/human-body/subtle" aria-current={isSubtle ? 'page' : undefined}>Subtle</a>
				</div>
			</div>
			<div class="nav-item nav-item--has-sub">
				<a class="nav-link" href="/magic" aria-current={isMagic ? 'true' : undefined}>
					Magic
					<span class="nav-caret" aria-hidden="true">▾</span>
				</a>
				<div class="nav-subnav" role="group" aria-label="Magic pages">
					<a href="/magic/squares" aria-current={isMagicSquares ? 'page' : undefined}>Squares</a>
					<a href="/magic/cube" aria-current={isMagicCube ? 'page' : undefined}>Cubes</a>
					<a href="/magic/thema" aria-current={isMagicThema ? 'page' : undefined}>Thema</a>
				</div>
			</div>
			<a class="nav-link" href="/articles" aria-current={isArticles ? 'page' : undefined}>
				Articles
			</a>
			<a class="nav-link" href="/store" aria-current={isStore ? 'page' : undefined}>Store</a>
			<a class="nav-link" href="/about" aria-current={isAbout ? 'page' : undefined}>About</a>
		</nav>

		<div class="header-actions">
			{#if !hideCart}
				<button
					class="header-cart"
					type="button"
					data-analytics-label="Cart"
					aria-label={`Cart, ${$cartCount} ${$cartCount === 1 ? 'item' : 'items'}`}
					on:click={() => cartOpen.set(true)}
				>
					<svg
						viewBox="0 0 24 24"
						width="22"
						height="22"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="9.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
						<circle cx="17.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
						<path
							d="M2.5 3.5h2.2l2.5 11.4a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.2L21 7.5H6"
						/>
					</svg>
					{#if $cartCount > 0}
						<span class="cart-count" aria-hidden="true">{$cartCount > 99 ? '99+' : $cartCount}</span
						>
					{/if}
				</button>
			{/if}

			<button
				id="menu-toggle"
				class="menu-button"
				type="button"
				aria-label="Menu"
				aria-expanded={$mobileSidebarOpen}
				aria-controls="site-drawer"
				on:click={() => mobileSidebarOpen.update((open) => !open)}
			>
				<span class="menu-icon" aria-hidden="true">☰</span>
				<span>Menu</span>
			</button>
		</div>
	</div>
</header>
