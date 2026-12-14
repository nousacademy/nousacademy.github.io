<script lang="ts">
	import { onMount } from 'svelte';
	import {
		CheckoutError,
		createOrder,
		fetchShippingRates,
		formatPrice,
		resolveImageUrl
	} from '$lib/store/api';
	import { cart, cartSubtotal, clearCart, initCart } from '$lib/store/cart';
	import {
		clearCheckoutDraft,
		loadCheckoutDraft,
		type CheckoutDraft
	} from '$lib/store/checkoutDraft';
	import type { Order, ShippingRatesResponse } from '$lib/store/types';

	let ready = false;
	let draft: CheckoutDraft | null = null;
	let ratesResponse: ShippingRatesResponse | null = null;
	let loadingRates = false;
	let ratesError = '';
	let selectedRateId = '';
	let placing = false;
	let orderError = '';
	let order: Order | null = null;

	$: selectedRate = ratesResponse?.rates.find((rate) => rate.id === selectedRateId) ?? null;
	$: shippingCents = selectedRate?.amountCents ?? 0;
	$: totalCents = $cartSubtotal + shippingCents;
	$: quoteMissing = !!selectedRate && !selectedRate.quoteToken;
	$: canPlace = !!selectedRate && !quoteMissing && !placing;

	onMount(() => {
		initCart();
		draft = loadCheckoutDraft();
		ready = true;
		if (draft && $cart.length > 0) void loadRates();
	});

	async function loadRates() {
		const currentDraft = draft;
		if (!currentDraft || $cart.length === 0) return;
		const items = $cart.map((item) => ({
			slug: item.slug,
			variantId: item.variantId,
			quantity: item.quantity
		}));
		loadingRates = true;
		ratesError = '';
		try {
			const result = await fetchShippingRates(
				{
					name: currentDraft.name,
					addressLine1: currentDraft.addressLine1,
					addressLine2: currentDraft.addressLine2,
					city: currentDraft.city,
					region: currentDraft.region,
					postalCode: currentDraft.postalCode,
					country: currentDraft.country
				},
				items
			);
			ratesResponse = result;
			if (!result.rates.some((rate) => rate.id === selectedRateId)) {
				selectedRateId = result.rates[0]?.id ?? '';
			}
		} catch (err) {
			ratesResponse = null;
			selectedRateId = '';
			ratesError =
				err instanceof Error
					? err.message
					: 'Could not calculate shipping rates. Please try again.';
		} finally {
			loadingRates = false;
		}
	}

	async function onPlaceOrder() {
		const currentDraft = draft;
		if (!currentDraft || !selectedRate?.quoteToken || placing) return;
		orderError = '';
		placing = true;
		try {
			const placed = await createOrder({
				customer: {
					name: currentDraft.name.trim(),
					email: currentDraft.email.trim(),
					phone: currentDraft.phone.trim(),
					addressLine1: currentDraft.addressLine1.trim(),
					addressLine2: currentDraft.addressLine2.trim(),
					city: currentDraft.city.trim(),
					region: currentDraft.region.trim(),
					postalCode: currentDraft.postalCode.trim(),
					country: currentDraft.country.trim()
				},
				notes: currentDraft.notes.trim(),
				items: $cart.map((item) => ({
					slug: item.slug,
					variantId: item.variantId,
					quantity: item.quantity
				})),
				shippingQuote: selectedRate.quoteToken
			});
			order = placed;
			clearCart();
			clearCheckoutDraft();
		} catch (err) {
			orderError =
				err instanceof CheckoutError || err instanceof Error
					? err.message
					: 'Could not place your order. Please try again.';
		} finally {
			placing = false;
		}
	}
</script>

<svelte:head>
	<title>Shipping — Nous Academy</title>
</svelte:head>

<section class="checkout">
	{#if order}
		<div class="success">
			<p class="eyebrow">Order received</p>
			<h1>Thank you, {order.customer.name}</h1>
			<p class="success-lead">
				Your order <strong>{order.orderNumber}</strong> has been received. We&apos;ll email
				<span class="email">{order.customer.email}</span> with payment and shipping details.
			</p>

			<div class="success-card">
				<div class="success-section">
					<h2>Order summary</h2>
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
			</div>

			<a class="button" href="/store">Continue shopping</a>
		</div>
	{:else}
		<a class="back" href="/store/checkout">← Edit address</a>
		<header class="head">
			<h1>Shipping</h1>
			<p class="sub">Choose a shipping method for your order.</p>
		</header>

		{#if !ready}
			<p class="state">Loading shipping options…</p>
		{:else if $cart.length === 0}
			<div class="empty">
				<p>Your cart is empty.</p>
				<a class="button" href="/store">Browse the store</a>
			</div>
		{:else if !draft}
			<div class="empty">
				<p>Enter your shipping address on the checkout page first.</p>
				<a class="button" href="/store/checkout">Go to checkout</a>
			</div>
		{:else}
			<div class="layout">
				<div class="rates-card">
					<div class="ship-card">
						<div class="ship-card-head">
							<h2>Ship to</h2>
							<a class="edit-link" href="/store/checkout">Edit address</a>
						</div>
						<p class="ship-address">
							{draft.name}<br />
							{draft.addressLine1}<br />
							{#if draft.addressLine2}
								{draft.addressLine2}<br />
							{/if}
							{draft.city}{#if draft.region}, {draft.region}{/if}
							{draft.postalCode}<br />
							{draft.country}
						</p>
						{#if ratesResponse}
							<p class="ship-meta">
								{ratesResponse.package.totalItems}
								{ratesResponse.package.totalItems === 1 ? 'item' : 'items'} ·
								{ratesResponse.package.weightLbs} lb package
							</p>
						{/if}
					</div>

					<div class="rates-head">
						<h2>Live rates</h2>
						<button class="refresh" type="button" on:click={loadRates} disabled={loadingRates}>
							{loadingRates ? 'Refreshing…' : 'Refresh rates'}
						</button>
					</div>

					{#if loadingRates && !ratesResponse}
						<p class="state">Fetching live rates from USPS, UPS and FedEx…</p>
					{:else if ratesError}
						<div class="rate-error">
							<p class="error" role="alert">{ratesError}</p>
							<button class="button button--ghost" type="button" on:click={loadRates}>
								Try again
							</button>
						</div>
					{:else if ratesResponse}
						{#if ratesResponse.rates.length > 0}
							<div class="rate-list" role="radiogroup" aria-label="Shipping methods">
								{#each ratesResponse.rates as rate (rate.id)}
									<label
										class="rate"
										class:is-selected={rate.id === selectedRateId}
										class:is-disabled={!rate.quoteToken}
									>
										<input
											type="radio"
											name="shipping-rate"
											value={rate.id}
											bind:group={selectedRateId}
											disabled={!rate.quoteToken}
										/>
										<span class="rate-info">
											<span class="rate-carrier">{rate.carrierName}</span>
											<span class="rate-service">{rate.serviceName}</span>
											{#if rate.estimatedDelivery}
												<span class="rate-eta">{rate.estimatedDelivery}</span>
											{/if}
										</span>
										<span class="rate-price">{formatPrice(rate.amountCents)}</span>
									</label>
								{/each}
							</div>
							{#if ratesResponse.unavailable.length}
								<p class="unavailable-note">
									Some carriers unavailable:
									{ratesResponse.unavailable.map((entry) => entry.carrierName).join(', ')}.
								</p>
							{/if}
						{:else}
							<div class="no-rates">
								<p class="state">No live shipping rates are available for this address.</p>
								{#if ratesResponse.unavailable.length}
									<ul class="unavailable-list">
										{#each ratesResponse.unavailable as entry (entry.carrier)}
											<li>
												<strong>{entry.carrierName}:</strong>
												{entry.message}
											</li>
										{/each}
									</ul>
								{/if}
								<button class="button" type="button" on:click={loadRates}> Try again </button>
							</div>
						{/if}
					{/if}

					<p class="fine-print">
						Live estimates from USPS, UPS and FedEx. Rates and stock are confirmed when you place
						your order.
					</p>
				</div>

				<aside class="summary-card" aria-label="Order summary">
					<h2>Order summary</h2>
					<ul class="summary-items">
						{#each $cart as item (item.key)}
							<li class="summary-item summary-item--cart">
								<div class="summary-thumb">
									{#if item.image}
										<img src={resolveImageUrl(item.image)} alt="" />
									{/if}
								</div>
								<div class="summary-item-main">
									<a class="summary-item-name" href={`/store/${item.slug}`}>{item.name}</a>
									<span class="summary-item-meta">
										{item.variantLabel ? `Size: ${item.variantLabel} · ` : ''}Qty {item.quantity}
									</span>
								</div>
								<span class="summary-item-total">
									{formatPrice(item.priceCents * item.quantity)}
								</span>
							</li>
						{/each}
					</ul>
					<div class="summary-row">
						<span>Subtotal</span>
						<span>{formatPrice($cartSubtotal)}</span>
					</div>
					<div class="summary-row">
						<span>Shipping</span>
						<span>
							{#if selectedRate}
								{formatPrice(selectedRate.amountCents)}
							{:else}
								—
							{/if}
						</span>
					</div>
					<div class="summary-total">
						<span>Total</span>
						<strong>{formatPrice(totalCents)}</strong>
					</div>

					{#if orderError}
						<p class="error" role="alert">{orderError}</p>
					{/if}
					{#if quoteMissing}
						<p class="error" role="alert">
							Ordering is not configured to accept this shipping quote yet.
						</p>
					{/if}

					<button class="place-order" type="button" disabled={!canPlace} on:click={onPlaceOrder}>
						{placing
							? 'Placing order…'
							: selectedRate
								? `Place order · ${formatPrice(totalCents)}`
								: 'Select a shipping method'}
					</button>
					<p class="fine-print">
						We&apos;ll follow up by email with payment instructions after you place the order.
					</p>
				</aside>
			</div>
		{/if}
	{/if}
</section>

<style>
	.checkout {
		max-width: 980px;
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

	.back {
		display: inline-block;
		margin-bottom: 20px;
		font-size: 0.875rem;
		color: #8a8178;
		text-decoration: none;
	}

	.back:hover {
		color: #1d1a16;
	}

	.head {
		margin-bottom: 24px;
	}

	.head h1,
	.success h1 {
		margin: 0;
		font-size: 1.6rem;
		font-weight: 500;
	}

	.sub,
	.success-lead {
		margin: 6px 0 0;
		font-size: 0.9rem;
		color: #8a8178;
		line-height: 1.5;
	}

	.state {
		margin: 12px 0;
		font-size: 0.95rem;
		color: #8a8178;
	}

	.empty {
		padding: 28px;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
		text-align: center;
	}

	.empty p {
		margin: 0 0 16px;
		color: #8a8178;
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 340px;
		gap: 24px;
		align-items: start;
	}

	.rates-card,
	.summary-card,
	.success-card {
		background: #fff;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.rates-card h2,
	.summary-card h2 {
		margin: 0 0 12px;
		font-size: 0.95rem;
		font-weight: 500;
	}

	.ship-card {
		padding-bottom: 16px;
		border-bottom: 1px solid #f0ece4;
	}

	.ship-card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 10px;
	}

	.ship-card-head h2 {
		margin: 0;
	}

	.edit-link {
		font-size: 0.8rem;
		color: #5e35b1;
		text-decoration: none;
	}

	.edit-link:hover {
		text-decoration: underline;
	}

	.ship-address {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.55;
		color: #3d3832;
	}

	.ship-meta {
		margin: 10px 0 0;
		font-size: 0.78rem;
		color: #8a8178;
	}

	.rates-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin: 20px 0 12px;
	}

	.rates-head h2 {
		margin: 0;
	}

	.refresh {
		border: none;
		background: none;
		padding: 0;
		font: inherit;
		font-size: 0.8rem;
		color: #5e35b1;
		cursor: pointer;
	}

	.refresh:hover:not(:disabled) {
		text-decoration: underline;
	}

	.refresh:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.rate-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.rate {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		padding: 13px 14px;
		border: 1px solid #ddd6ca;
		border-radius: 12px;
		cursor: pointer;
		transition:
			border-color 140ms ease,
			background 140ms ease;
	}

	.rate:hover {
		border-color: #b9aecb;
	}

	.rate.is-selected {
		border-color: #5e35b1;
		background: #f8f4ff;
	}

	.rate.is-disabled {
		opacity: 0.55;
		cursor: default;
	}

	.rate input[type='radio'] {
		accent-color: #5e35b1;
		margin: 0;
	}

	.rate-info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.rate-carrier {
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #8a8178;
	}

	.rate-service {
		font-size: 0.92rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.rate-eta {
		font-size: 0.78rem;
		color: #8a8178;
	}

	.rate-price {
		font-size: 0.95rem;
		font-weight: 500;
		white-space: nowrap;
	}

	.unavailable-note {
		margin: 12px 0 0;
		font-size: 0.76rem;
		color: #8a8178;
	}

	.no-rates {
		padding: 6px 0 2px;
	}

	.no-rates .state {
		margin-top: 0;
	}

	.unavailable-list {
		margin: 0 0 14px;
		padding-left: 18px;
		font-size: 0.8rem;
		line-height: 1.6;
		color: #8a8178;
	}

	.rate-error {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
	}

	.error {
		margin: 0 0 14px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #fbeae7;
		color: #a5281b;
		font-size: 0.85rem;
		width: 100%;
		box-sizing: border-box;
	}

	.summary-card .error {
		margin-top: 14px;
	}

	.place-order,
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
		padding: 9px 16px;
		font-size: 0.85rem;
	}

	.button--ghost:hover,
	.button--ghost:focus-visible {
		background: #f8f6f1;
		color: #3d3832;
	}

	.place-order {
		width: 100%;
		box-sizing: border-box;
		margin-top: 16px;
	}

	.place-order:hover:not(:disabled),
	.place-order:focus-visible,
	.button:hover:not(.button--ghost),
	.button:focus-visible:not(.button--ghost) {
		background: #5e35b1;
		outline: none;
	}

	.place-order:disabled {
		opacity: 0.55;
		cursor: default;
	}

	.fine-print {
		margin: 12px 0 0;
		font-size: 0.78rem;
		line-height: 1.5;
		color: #8a8178;
	}

	.summary-card {
		position: sticky;
		top: 80px;
	}

	.summary-card h2 {
		margin-top: 0;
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

	.summary-item--cart {
		align-items: center;
	}

	.summary-thumb {
		width: 48px;
		height: 48px;
		flex: 0 0 auto;
		border-radius: 8px;
		overflow: hidden;
		background: #f4f1ea;
	}

	.summary-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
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
		text-decoration: none;
		line-height: 1.3;
	}

	a.summary-item-name:hover {
		text-decoration: underline;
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

	.success {
		max-width: 720px;
		margin: 0 auto;
	}

	.eyebrow {
		margin: 0 0 6px;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #5e35b1;
	}

	.success-lead {
		margin: 10px 0 22px;
		font-size: 0.95rem;
		color: #3d3832;
	}

	.success-lead .email {
		font-weight: 500;
		color: #1d1a16;
	}

	.success-card {
		display: grid;
		gap: 22px;
		margin-bottom: 22px;
	}

	.success-section h2 {
		margin: 0 0 12px;
		font-size: 0.95rem;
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

	@media (max-width: 760px) {
		.checkout {
			padding: 24px 12px 56px;
		}

		.layout {
			grid-template-columns: 1fr;
		}

		.summary-card {
			position: static;
			order: -1;
		}

		.rates-card,
		.summary-card,
		.success-card {
			padding: 18px;
		}
	}
</style>
