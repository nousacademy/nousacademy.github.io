<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { escort } from '$lib/analytics';
	import { completeCheckout, formatPrice } from '$lib/store/api';
	import { clearCart, initCart } from '$lib/store/cart';
	import { clearCheckoutDraft } from '$lib/store/checkoutDraft';
	import type { Order } from '$lib/store/types';

	let loading = true;
	let orderTracked = false;
	let error = '';
	let order: Order | null = null;
	let sessionId = '';
	let bubbleVisible = true;
	let bubbleTimer: ReturnType<typeof setTimeout> | undefined;

	onDestroy(() => {
		if (bubbleTimer) clearTimeout(bubbleTimer);
	});

	function scheduleBubbleHide() {
		const text = 'Our messenger has been dispatched and your order is being prepared.';
		const words = text.trim().split(/\s+/).filter(Boolean).length;
		// Average adult silent reading speed is about 200 words per minute.
		const readingMs = Math.max(4000, Math.round((words / 200) * 60_000));
		if (bubbleTimer) clearTimeout(bubbleTimer);
		bubbleTimer = setTimeout(() => {
			bubbleVisible = false;
		}, readingMs);
	}

	onMount(() => {
		initCart();
		sessionId = new URLSearchParams(window.location.search).get('session_id')?.trim() ?? '';
		if (!sessionId) {
			loading = false;
			error = 'No payment session was provided.';
			return;
		}
		void loadOrder();
	});

	async function loadOrder() {
		if (!sessionId) return;
		loading = true;
		error = '';
		try {
			const confirmed = await completeCheckout(sessionId);
			order = confirmed;
			bubbleVisible = true;
			scheduleBubbleHide();
			clearCart();
			clearCheckoutDraft();
			if (!orderTracked) {
				orderTracked = true;
				escort('order_confirmed', {
					path: window.location.pathname,
					price: confirmed.totalCents / 100,
					product_slug: confirmed.items[0]?.productSlug
				});
			}
		} catch (err) {
			error =
				err instanceof Error ? err.message : 'We could not confirm your payment. Please try again.';
		} finally {
			loading = false;
		}
	}

	function formatTimestamp(ts: string): string {
		const date = new Date(ts);
		return Number.isNaN(date.getTime()) ? ts : date.toLocaleString();
	}
</script>

<svelte:head>
	<title>Order confirmation — Nous Academy</title>
	<meta name="robots" content="noindex, nofollow, noarchive" />
	<meta name="googlebot" content="noindex, nofollow" />
</svelte:head>

<section class="confirm">
	{#if loading}
		<div class="state-card">
			<h1>Confirming your payment…</h1>
			<p class="sub">One moment while we verify your order with Stripe.</p>
		</div>
	{:else if order}
		<div class="success">
			<p class="eyebrow">Payment confirmed</p>
			<h1>Thank you, {order.customer.name}</h1>
			<p class="success-lead">
				Your order <strong>{order.orderNumber}</strong> is confirmed and paid. We&apos;ll email
				<span class="email">{order.customer.email}</span> with shipping updates.
			</p>

			<div class="hermes-scene">
				<img
					class="hermes-image"
					src="/img/main/hermes-with-package.jpeg"
					alt="Hermes carrying a package"
				/>
				{#if bubbleVisible}
					<div class="hermes-bubble" out:fade={{ duration: 400 }}>
						Our messenger has been dispatched and your order is being prepared.
					</div>
				{/if}
			</div>

			<div class="success-card">
				<div class="success-section">
					<div class="section-head">
						<h2>Order summary</h2>
						<span class="status-badge">Paid</span>
					</div>
					<ul class="summary-items">
						{#each order.items as item (item.id)}
							<li class="summary-item">
								<div class="summary-item-main">
									<span class="summary-item-name">{item.name}</span>
									<span class="summary-item-meta">
										{item.variantLabel ? `Size: ${item.variantLabel} · ` : ''}Qty
										{item.quantity} · {formatPrice(item.unitPriceCents)} each
									</span>
								</div>
								<span class="summary-item-total">{formatPrice(item.lineTotalCents)}</span>
							</li>
						{/each}
					</ul>
					<div class="summary-row">
						<span>Subtotal</span>
						<span>{formatPrice(order.subtotalCents)}</span>
					</div>
					<div class="summary-row">
						<span>
							{order.shippingService ? `Shipping — ${order.shippingService}` : 'Shipping'}
						</span>
						<span>{formatPrice(order.shippingCents)}</span>
					</div>
					<div class="summary-total">
						<span>Total</span>
						<strong>{formatPrice(order.totalCents)}</strong>
					</div>
					{#if order.paidAt}
						<p class="meta-line">Paid {formatTimestamp(order.paidAt)}</p>
					{/if}
				</div>

				<div class="success-section">
					<h2>Shipping to</h2>
					<p class="address">
						{order.customer.name}<br />
						{order.customer.addressLine1}<br />
						{#if order.customer.addressLine2}
							{order.customer.addressLine2}<br />
						{/if}
						{order.customer.city}{#if order.customer.region}, {order.customer.region}{/if}
						{order.customer.postalCode}<br />
						{order.customer.country}
					</p>
					{#if order.notes}
						<p class="notes"><strong>Notes:</strong> {order.notes}</p>
					{/if}
				</div>

				<div class="success-section">
					<h2>Contact</h2>
					<p class="address">
						{order.customer.name}<br />
						{order.customer.email}
						{#if order.customer.phone}<br />{order.customer.phone}{/if}
					</p>
					<p class="meta-line">Order number: {order.orderNumber}</p>
				</div>
			</div>

			<div class="actions">
				<a class="button" href="/store">Continue shopping</a>
			</div>
		</div>
	{:else}
		<div class="state-card">
			<p class="eyebrow">Order confirmation</p>
			<h1>We couldn&apos;t confirm this order</h1>
			<p class="error" role="alert">{error || 'Something went wrong.'}</p>
			<div class="actions">
				{#if sessionId}
					<button class="button" type="button" on:click={loadOrder}>Try again</button>
					<a class="button button--ghost" href="/store/checkout">Back to checkout</a>
				{:else}
					<a class="button" href="/store">Back to store</a>
				{/if}
			</div>
		</div>
	{/if}
</section>

<style>
	.confirm {
		max-width: 720px;
		margin: 0 auto;
		padding: 32px 20px 72px;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		color: #1d1a16;
	}

	h1 {
		margin: 0;
		font-size: 1.6rem;
		font-weight: 500;
	}

	.sub {
		margin: 6px 0 0;
		font-size: 0.9rem;
		color: #8a8178;
		line-height: 1.5;
	}

	.state-card {
		padding: 28px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.state-card h1 {
		margin-bottom: 10px;
	}

	.eyebrow {
		margin: 0 0 6px;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #7a5c28;
	}

	.success-lead {
		margin: 10px 0 22px;
		font-size: 0.95rem;
		color: #3d3832;
		line-height: 1.5;
	}

	.success-lead .email {
		font-weight: 500;
		color: #1d1a16;
	}

	.hermes-scene {
		position: relative;
		width: min(100%, 520px);
		margin: 0 auto 24px;
	}

	.hermes-image {
		display: block;
		width: 100%;
		height: auto;
	}

	.hermes-bubble {
		position: absolute;
		top: 2%;
		right: 0;
		width: 38%;
		padding: 10px 12px;
		border: 1.5px solid #d8cfc0;
		border-radius: 14px;
		background: #fffaf0;
		box-shadow: 0 6px 18px rgba(40, 32, 20, 0.14);
		font-size: 0.76rem;
		line-height: 1.42;
		color: #3d3832;
		box-sizing: border-box;
	}

	.hermes-bubble::after {
		content: '';
		position: absolute;
		left: -8px;
		top: 58%;
		width: 14px;
		height: 14px;
		background: #fffaf0;
		border-left: 1.5px solid #d8cfc0;
		border-bottom: 1.5px solid #d8cfc0;
		transform: rotate(45deg);
	}

	.success-card {
		display: grid;
		gap: 22px;
		margin-bottom: 22px;
		padding: 24px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.success-section h2 {
		margin: 0 0 12px;
		font-size: 0.95rem;
		font-weight: 500;
	}

	.section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.section-head h2 {
		margin: 0;
	}

	.status-badge {
		padding: 3px 10px;
		border-radius: 999px;
		background: #eef7f1;
		color: #1e7d47;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.summary-items {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.summary-item {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 12px;
		border-bottom: 1px solid #f0ece4;
	}

	.summary-item-main {
		display: flex;
		flex-direction: column;
		gap: 3px;
		flex: 1;
		min-width: 0;
	}

	.summary-item-name {
		font-size: 0.88rem;
		font-weight: 500;
		color: #1d1a16;
		line-height: 1.3;
	}

	.summary-item-meta {
		font-size: 0.76rem;
		color: #8a8178;
	}

	.summary-item-total {
		font-size: 0.85rem;
		font-weight: 500;
		white-space: nowrap;
	}

	.summary-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 10px;
		font-size: 0.85rem;
		color: #3d3832;
	}

	.summary-total {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid #f0ece4;
		font-size: 0.95rem;
	}

	.summary-total strong {
		font-size: 1.1rem;
		font-weight: 500;
	}

	.address {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.notes {
		margin: 12px 0 0;
		font-size: 0.85rem;
		color: #3d3832;
	}

	.meta-line {
		margin: 12px 0 0;
		font-size: 0.78rem;
		color: #8a8178;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.button {
		display: inline-block;
		padding: 12px 20px;
		border: none;
		border-radius: 999px;
		background: #1d1a16;
		color: #fff;
		font: inherit;
		font-size: 0.95rem;
		font-weight: 500;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		transition: background 140ms ease;
	}

	.button--ghost {
		background: #fff;
		border: 1px solid #ddd6ca;
		color: #3d3832;
	}

	.button:hover,
	.button:focus-visible {
		background: #3a2636;
		outline: none;
	}

	.button--ghost:hover,
	.button--ghost:focus-visible {
		background: #f8f6f1;
		color: #3d3832;
	}

	.error {
		margin: 0 0 16px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #fbeae7;
		color: #a5281b;
		font-size: 0.85rem;
	}

	@media (max-width: 760px) {
		.confirm {
			padding: 24px 12px 56px;
		}

		.success-card,
		.state-card {
			padding: 18px;
		}

		.hermes-bubble {
			width: 43%;
			padding: 7px 9px;
			font-size: 0.62rem;
			border-radius: 11px;
		}

		.hermes-bubble::after {
			left: -7px;
			top: 42%;
			width: 12px;
			height: 12px;
		}
	}
</style>
