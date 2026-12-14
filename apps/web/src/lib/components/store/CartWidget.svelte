<script lang="ts">
	import { onMount } from 'svelte';
	import { Dialog } from 'bits-ui';
	import { page } from '$app/stores';
	import { formatPrice, resolveImageUrl } from '$lib/store/api';
	import {
		cart,
		cartCount,
		cartSubtotal,
		initCart,
		removeFromCart,
		setQuantity
	} from '$lib/store/cart';

	let open = false;

	$: pathname = $page.url.pathname;
	$: hidden =
		pathname.startsWith('/admin') ||
		pathname === '/store/checkout' ||
		pathname.startsWith('/store/checkout/');

	onMount(() => initCart());
</script>

{#if !hidden}
	<button
		class="cart-fab"
		type="button"
		aria-label={`Open cart, ${$cartCount} ${$cartCount === 1 ? 'item' : 'items'}`}
		on:click={() => (open = true)}
	>
		<svg
			viewBox="0 0 24 24"
			width="24"
			height="24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<circle cx="9.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
			<circle cx="17.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
			<path d="M2.5 3.5h2.2l2.5 11.4a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.2L21 7.5H6" />
		</svg>
		{#if $cartCount > 0}
			<span class="cart-badge">{$cartCount > 99 ? '99+' : $cartCount}</span>
		{/if}
	</button>

	<Dialog.Root {open} onOpenChange={(next) => (open = next)}>
		<Dialog.Portal>
			<Dialog.Overlay class="cart-overlay" />
			<Dialog.Content class="cart-panel" aria-describedby="cart-desc">
				<div class="cart-head">
					<Dialog.Title class="cart-title" level={2}>Your cart</Dialog.Title>
					<Dialog.Close class="cart-close" aria-label="Close cart">✕</Dialog.Close>
				</div>
				<Dialog.Description id="cart-desc" class="cart-sr-only">
					Items currently in your shopping cart
				</Dialog.Description>

				{#if $cart.length === 0}
					<p class="cart-empty">Your cart is empty.</p>
					<a class="cart-browse" href="/store" on:click={() => (open = false)}>
						Browse the store
					</a>
				{:else}
					<ul class="cart-items">
						{#each $cart as item (item.key)}
							<li class="cart-item">
								<div class="cart-thumb">
									{#if item.image}
										<img src={resolveImageUrl(item.image)} alt="" />
									{/if}
								</div>
								<div class="cart-item-info">
									<a
										class="cart-item-name"
										href={`/store/${item.slug}`}
										on:click={() => (open = false)}
									>
										{item.name}
									</a>
									{#if item.variantLabel}
										<span class="cart-item-variant">Size: {item.variantLabel}</span>
									{/if}
									<span class="cart-item-price">{formatPrice(item.priceCents)}</span>
									<div class="cart-qty">
										<button
											type="button"
											aria-label={`Decrease quantity of ${item.name}`}
											on:click={() => setQuantity(item.key, item.quantity - 1)}
										>
											−
										</button>
										<span class="cart-qty-value">{item.quantity}</span>
										<button
											type="button"
											aria-label={`Increase quantity of ${item.name}`}
											disabled={item.stock !== null && item.quantity >= item.stock}
											on:click={() => setQuantity(item.key, item.quantity + 1)}
										>
											+
										</button>
									</div>
									{#if item.stock !== null}
										<span class="cart-item-stock">{item.stock} available</span>
									{/if}
								</div>
								<div class="cart-item-end">
									<span class="cart-line-total">
										{formatPrice(item.priceCents * item.quantity)}
									</span>
									<button
										class="cart-remove"
										type="button"
										on:click={() => removeFromCart(item.key)}
									>
										Remove
									</button>
								</div>
							</li>
						{/each}
					</ul>

					<div class="cart-total">
						<span>Subtotal</span>
						<strong>{formatPrice($cartSubtotal)}</strong>
					</div>
					<a class="cart-checkout" href="/store/checkout" on:click={() => (open = false)}>
						Checkout
					</a>
				{/if}
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>
{/if}

<style>
	.cart-fab {
		position: fixed;
		right: 20px;
		bottom: 20px;
		z-index: 80;
		width: 56px;
		height: 56px;
		display: grid;
		place-items: center;
		border: none;
		border-radius: 50%;
		background: #1d1a16;
		color: #fff;
		cursor: pointer;
		box-shadow: 0 10px 24px rgba(29, 26, 22, 0.3);
		transition:
			background 140ms ease,
			transform 140ms ease;
	}

	.cart-fab:hover,
	.cart-fab:focus-visible {
		background: #5e35b1;
		outline: none;
		transform: translateY(-1px);
	}

	.cart-badge {
		position: absolute;
		top: -4px;
		right: -4px;
		min-width: 22px;
		height: 22px;
		padding: 0 5px;
		box-sizing: border-box;
		display: grid;
		place-items: center;
		border-radius: 999px;
		border: 2px solid #fff;
		background: #a5281b;
		color: #fff;
		font-family: 'Roboto', system-ui, sans-serif;
		font-size: 0.7rem;
		font-weight: 700;
		line-height: 1;
	}

	:global(.cart-overlay) {
		position: fixed;
		inset: 0;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.5);
		animation: cart-overlay-in 160ms ease-out;
	}

	:global(.cart-panel) {
		position: fixed;
		top: 0;
		right: 0;
		z-index: 1001;
		width: min(400px, 92vw);
		height: 100dvh;
		box-sizing: border-box;
		padding: 22px 20px;
		overflow-y: auto;
		background: #fff;
		color: #1d1a16;
		box-shadow: -12px 0 36px rgba(0, 0, 0, 0.22);
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		animation: cart-panel-in 180ms ease-out;
	}

	:global(.cart-head) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 18px;
	}

	:global(.cart-title) {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 500;
	}

	:global(.cart-close) {
		width: 34px;
		height: 34px;
		display: grid;
		place-items: center;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: #555;
		font-size: 16px;
		cursor: pointer;
	}

	:global(.cart-close:hover),
	:global(.cart-close:focus-visible) {
		background: #f2f2f2;
		color: #111;
		outline: none;
	}

	:global(.cart-sr-only) {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	:global(.cart-empty) {
		margin: 28px 0 14px;
		font-size: 0.95rem;
		color: #8a8178;
	}

	:global(.cart-browse) {
		color: #5e35b1;
		font-size: 0.9rem;
	}

	:global(.cart-items) {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	:global(.cart-item) {
		display: grid;
		grid-template-columns: 64px minmax(0, 1fr) auto;
		gap: 12px;
		padding-bottom: 14px;
		border-bottom: 1px solid #f0ece4;
	}

	:global(.cart-thumb) {
		width: 64px;
		height: 64px;
		border-radius: 8px;
		overflow: hidden;
		background: #f4f1ea;
	}

	:global(.cart-thumb img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	:global(.cart-item-info) {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	:global(.cart-item-name) {
		color: #1d1a16;
		font-size: 0.9rem;
		font-weight: 500;
		text-decoration: none;
		line-height: 1.3;
	}

	:global(.cart-item-name:hover) {
		text-decoration: underline;
	}

	:global(.cart-item-variant) {
		font-size: 0.78rem;
		color: #5e35b1;
	}

	:global(.cart-item-price) {
		font-size: 0.8rem;
		color: #8a8178;
	}

	:global(.cart-item-stock) {
		font-size: 0.7rem;
		color: #8a8178;
	}

	:global(.cart-qty) {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		margin-top: 4px;
		align-self: flex-start;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		overflow: hidden;
	}

	:global(.cart-qty button) {
		width: 26px;
		height: 26px;
		border: none;
		background: #fff;
		font: inherit;
		font-size: 0.95rem;
		line-height: 1;
		color: #1d1a16;
		cursor: pointer;
	}

	:global(.cart-qty button:hover) {
		background: #f4f1ea;
	}

	:global(.cart-qty button:disabled) {
		opacity: 0.4;
		cursor: default;
	}

	:global(.cart-qty-value) {
		min-width: 24px;
		text-align: center;
		font-size: 0.8rem;
	}

	:global(.cart-item-end) {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: space-between;
		gap: 10px;
	}

	:global(.cart-line-total) {
		font-size: 0.85rem;
		font-weight: 500;
	}

	:global(.cart-remove) {
		border: none;
		background: none;
		padding: 0;
		font: inherit;
		font-size: 0.75rem;
		color: #a5281b;
		cursor: pointer;
	}

	:global(.cart-remove:hover) {
		text-decoration: underline;
	}

	:global(.cart-total) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 18px;
		padding-top: 16px;
		border-top: 1px solid #e8e4dd;
		font-size: 0.95rem;
	}

	:global(.cart-total strong) {
		font-size: 1.1rem;
		font-weight: 500;
	}

	:global(.cart-checkout) {
		display: block;
		box-sizing: border-box;
		width: 100%;
		margin-top: 16px;
		padding: 12px 18px;
		border-radius: 999px;
		background: #1d1a16;
		color: #fff;
		font-size: 0.95rem;
		font-weight: 500;
		text-align: center;
		text-decoration: none;
		transition: background 140ms ease;
	}

	:global(.cart-checkout:hover),
	:global(.cart-checkout:focus-visible) {
		background: #5e35b1;
		outline: none;
	}

	@keyframes -global-cart-overlay-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes -global-cart-panel-in {
		from {
			transform: translateX(100%);
		}
		to {
			transform: translateX(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cart-fab {
			transition: none;
		}

		:global(.cart-overlay),
		:global(.cart-panel) {
			animation: none;
		}
	}
</style>
