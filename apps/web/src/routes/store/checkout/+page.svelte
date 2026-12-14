<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import {
		completeCheckout,
		createCheckoutSession,
		fetchShippingRates,
		formatPrice,
		resolveImageUrl
	} from '$lib/store/api';
	import { cart, cartSubtotal, clearCart, initCart } from '$lib/store/cart';
	import {
		clearCheckoutDraft,
		loadCheckoutDraft,
		saveCheckoutDraft
	} from '$lib/store/checkoutDraft';
	import { mountEmbeddedCheckout, type EmbeddedCheckoutInstance } from '$lib/store/stripe';
	import type { CheckoutSessionResponse, Order, ShippingRatesResponse } from '$lib/store/types';

	let ready = false;
	let addressLocked = false;
	let infoError = '';

	let ratesResponse: ShippingRatesResponse | null = null;
	let loadingRates = false;
	let ratesError = '';
	let selectedRateId = '';

	let paymentStarted = false;
	let paymentLoading = false;
	let paymentCompleted = false;
	let paymentConfirming = false;
	let paymentError = '';
	let pendingSession: CheckoutSessionResponse | null = null;
	let checkoutInstance: EmbeddedCheckoutInstance | null = null;
	let paymentEl: HTMLElement | null = null;
	let paymentMountEl: HTMLDivElement | null = null;
	let order: Order | null = null;

	let name = '';
	let email = '';
	let phone = '';
	let addressLine1 = '';
	let addressLine2 = '';
	let city = '';
	let region = '';
	let postalCode = '';
	let country = '';
	let notes = '';

	$: selectedRate = ratesResponse?.rates.find((rate) => rate.id === selectedRateId) ?? null;
	$: shippingCents = selectedRate?.amountCents ?? 0;
	$: totalCents = $cartSubtotal + shippingCents;
	$: quoteMissing = !!selectedRate && !selectedRate.quoteToken;
	$: canConfirmShipping =
		addressLocked && !!selectedRate && !quoteMissing && !paymentStarted && !loadingRates;

	onMount(() => {
		initCart();
		const draft = loadCheckoutDraft();
		if (draft) {
			name = draft.name;
			email = draft.email;
			phone = draft.phone;
			addressLine1 = draft.addressLine1;
			addressLine2 = draft.addressLine2;
			city = draft.city;
			region = draft.region;
			postalCode = draft.postalCode;
			country = draft.country;
			notes = draft.notes;
		}
		ready = true;
	});

	onDestroy(() => {
		if (checkoutInstance) {
			try {
				checkoutInstance.destroy();
			} catch {
				// ignore cleanup errors
			}
			checkoutInstance = null;
		}
	});

	function validate(): string {
		if ($cart.length === 0) return 'Your cart is empty.';
		if (!name.trim()) return 'Enter your full name.';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			return 'Enter a valid email address.';
		}
		if (!addressLine1.trim()) return 'Enter your street address.';
		if (!city.trim()) return 'Enter your city.';
		if (!region.trim()) return 'Enter your state or region.';
		if (!postalCode.trim()) return 'Enter your postal code.';
		if (!country.trim()) return 'Enter your country.';
		return '';
	}

	function trimmedDraft() {
		return {
			name: name.trim(),
			email: email.trim(),
			phone: phone.trim(),
			addressLine1: addressLine1.trim(),
			addressLine2: addressLine2.trim(),
			city: city.trim(),
			region: region.trim(),
			postalCode: postalCode.trim(),
			country: country.trim(),
			notes: notes.trim()
		};
	}

	function cartItems() {
		return $cart.map((item) => ({
			slug: item.slug,
			variantId: item.variantId,
			quantity: item.quantity
		}));
	}

	async function onCalculateShipping(event: SubmitEvent) {
		event.preventDefault();
		if (addressLocked || paymentStarted) return;
		infoError = '';
		const invalid = validate();
		if (invalid) {
			infoError = invalid;
			return;
		}
		saveCheckoutDraft(trimmedDraft());
		addressLocked = true;
		await loadRates();
	}

	function editAddress() {
		if (paymentStarted) return;
		addressLocked = false;
		ratesResponse = null;
		ratesError = '';
		selectedRateId = '';
		loadingRates = false;
		infoError = '';
	}

	async function loadRates() {
		if (!addressLocked || paymentStarted || $cart.length === 0) return;
		const draft = trimmedDraft();
		loadingRates = true;
		ratesError = '';
		try {
			const result = await fetchShippingRates(
				{
					name: draft.name,
					addressLine1: draft.addressLine1,
					addressLine2: draft.addressLine2,
					city: draft.city,
					region: draft.region,
					postalCode: draft.postalCode,
					country: draft.country
				},
				cartItems()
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

	async function confirmShipping() {
		if (!canConfirmShipping || !selectedRate?.quoteToken) return;
		paymentStarted = true;
		paymentError = '';
		paymentCompleted = false;
		await startPayment();
	}

	async function startPayment() {
		if (!selectedRate?.quoteToken || paymentLoading || paymentConfirming) return;
		paymentError = '';
		paymentLoading = true;
		await tick();
		try {
			if (checkoutInstance) {
				try {
					checkoutInstance.destroy();
				} catch {
					// ignore destroy errors
				}
				checkoutInstance = null;
			}
			if (!pendingSession) {
				const draft = trimmedDraft();
				pendingSession = await createCheckoutSession({
					customer: {
						name: draft.name,
						email: draft.email,
						phone: draft.phone,
						addressLine1: draft.addressLine1,
						addressLine2: draft.addressLine2,
						city: draft.city,
						region: draft.region,
						postalCode: draft.postalCode,
						country: draft.country
					},
					notes: draft.notes,
					items: cartItems(),
					shippingQuote: selectedRate.quoteToken
				});
			}
			await tick();
			if (!paymentMountEl) throw new Error('Payment container is not ready.');
			paymentMountEl.innerHTML = '';
			checkoutInstance = await mountEmbeddedCheckout({
				publishableKey: pendingSession.publishableKey,
				clientSecret: pendingSession.clientSecret,
				onComplete: () => {
					void handlePaymentComplete();
				}
			});
			checkoutInstance.mount(paymentMountEl);
			paymentLoading = false;
			await tick();
			if (paymentEl) {
				const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
				paymentEl.scrollIntoView({
					behavior: reduced ? 'auto' : 'smooth',
					block: 'start'
				});
			}
		} catch (err) {
			if (checkoutInstance) {
				try {
					checkoutInstance.destroy();
				} catch {
					// ignore destroy errors
				}
				checkoutInstance = null;
			}
			paymentLoading = false;
			paymentError =
				err instanceof Error ? err.message : 'Could not start payment. Please try again.';
		}
	}

	async function handlePaymentComplete() {
		if (!pendingSession || paymentConfirming || order) return;
		paymentCompleted = true;
		paymentConfirming = true;
		paymentError = '';
		if (checkoutInstance) {
			try {
				checkoutInstance.destroy();
			} catch {
				// ignore destroy errors
			}
			checkoutInstance = null;
		}
		try {
			let confirmed: Order | null = null;
			let lastError: unknown = null;
			for (let attempt = 0; attempt < 3; attempt++) {
				try {
					confirmed = await completeCheckout(pendingSession.sessionId);
					break;
				} catch (err) {
					lastError = err;
					if (attempt < 2) {
						await new Promise((resolve) => setTimeout(resolve, 700));
					}
				}
			}
			if (!confirmed) {
				throw lastError instanceof Error ? lastError : new Error('Could not confirm your payment.');
			}
			order = confirmed;
			clearCart();
			clearCheckoutDraft();
			await tick();
			window.scrollTo({ top: 0, behavior: 'auto' });
		} catch (err) {
			paymentError =
				err instanceof Error
					? err.message
					: 'Payment was received, but confirming your order failed. Please try again.';
		} finally {
			paymentConfirming = false;
		}
	}

	async function retryPayment() {
		if (paymentLoading || paymentConfirming) return;
		if (paymentCompleted) {
			await handlePaymentComplete();
			return;
		}
		await startPayment();
	}
</script>

<svelte:head>
	<title>Checkout — Nous Academy</title>
</svelte:head>

<section class="checkout">
	{#if order}
		<div class="success">
			<p class="eyebrow">Payment confirmed</p>
			<h1>Thank you, {order.customer.name}</h1>
			<p class="success-lead">
				Your order <strong>{order.orderNumber}</strong> is confirmed and paid. We&apos;ll email
				<span class="email">{order.customer.email}</span> with shipping updates.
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
		<a class="back" href="/store">← Store</a>
		<header class="head">
			<h1>Checkout</h1>
			<p class="sub">Enter your details, calculate live shipping, then pay securely.</p>
		</header>

		{#if !ready}
			<p class="state">Loading checkout…</p>
		{:else if $cart.length === 0}
			<div class="empty">
				<p>Your cart is empty.</p>
				<a class="button" href="/store">Browse the store</a>
			</div>
		{:else}
			<div class="layout">
				<div class="main-col">
					<form class="form-card" on:submit={onCalculateShipping} novalidate>
						{#if infoError}
							<p class="error" role="alert">{infoError}</p>
						{/if}

						<h2>Contact</h2>
						<div class="fields">
							<label class="field field--full">
								<span>Email</span>
								<input
									type="email"
									autocomplete="email"
									bind:value={email}
									disabled={addressLocked}
									required
									placeholder="you@example.com"
								/>
							</label>
							<label class="field">
								<span>Full name</span>
								<input
									type="text"
									autocomplete="name"
									bind:value={name}
									disabled={addressLocked}
									required
								/>
							</label>
							<label class="field">
								<span>Phone (optional)</span>
								<input type="tel" autocomplete="tel" bind:value={phone} disabled={addressLocked} />
							</label>
						</div>

						<h2>Shipping address</h2>
						<div class="fields">
							<label class="field field--full">
								<span>Address line 1</span>
								<input
									type="text"
									autocomplete="address-line1"
									bind:value={addressLine1}
									disabled={addressLocked}
									required
								/>
							</label>
							<label class="field field--full">
								<span>Address line 2 (optional)</span>
								<input
									type="text"
									autocomplete="address-line2"
									bind:value={addressLine2}
									disabled={addressLocked}
								/>
							</label>
							<label class="field">
								<span>City</span>
								<input
									type="text"
									autocomplete="address-level2"
									bind:value={city}
									disabled={addressLocked}
									required
								/>
							</label>
							<label class="field">
								<span>State / Region</span>
								<input
									type="text"
									autocomplete="address-level1"
									bind:value={region}
									disabled={addressLocked}
									required
								/>
							</label>
							<label class="field">
								<span>Postal code</span>
								<input
									type="text"
									autocomplete="postal-code"
									bind:value={postalCode}
									disabled={addressLocked}
									required
								/>
							</label>
							<label class="field">
								<span>Country</span>
								<input
									type="text"
									autocomplete="country-name"
									bind:value={country}
									disabled={addressLocked}
									required
									placeholder="United States"
								/>
							</label>
						</div>

						<h2>Order notes</h2>
						<label class="field field--full">
							<span>Notes (optional)</span>
							<textarea rows="3" bind:value={notes} disabled={addressLocked}></textarea>
						</label>

						{#if !addressLocked}
							<button class="primary-button" type="submit" disabled={loadingRates}>
								{loadingRates ? 'Calculating shipping…' : 'Calculate shipping →'}
							</button>
							<p class="fine-print">
								We&apos;ll fetch live USPS, UPS and FedEx rates for the address above.
							</p>
						{:else if paymentStarted}
							<div class="locked-actions">
								<span class="locked-note">Contact and address are locked for payment.</span>
								<span class="lock-icon" role="img" aria-label="Locked" title="Locked">
									<svg
										viewBox="0 0 24 24"
										width="16"
										height="16"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<rect x="5" y="10.5" width="14" height="10" rx="2" />
										<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
									</svg>
								</span>
							</div>
						{:else}
							<div class="locked-actions">
								<span class="locked-note">
									Contact and address are locked to keep these shipping rates accurate.
								</span>
								<button class="edit-button" type="button" on:click={editAddress}>
									Edit address
								</button>
							</div>
						{/if}
					</form>

					<section
						class="shipping-card"
						class:is-locked={!addressLocked}
						class:is-payment-locked={paymentStarted}
						aria-label="Shipping"
					>
						<div class="shipping-head">
							<h2>Shipping</h2>
							{#if !addressLocked || paymentStarted}
								<span class="lock-icon" role="img" aria-label="Locked" title="Locked">
									<svg
										viewBox="0 0 24 24"
										width="16"
										height="16"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<rect x="5" y="10.5" width="14" height="10" rx="2" />
										<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
									</svg>
								</span>
							{:else if ratesResponse}
								<button class="refresh" type="button" on:click={loadRates} disabled={loadingRates}>
									{loadingRates ? 'Refreshing…' : 'Refresh rates'}
								</button>
							{/if}
						</div>

						{#if !addressLocked}
							<p class="locked-message">
								Fill in and validate your contact and shipping address above, then calculate
								shipping to unlock live carrier rates.
							</p>
						{:else if loadingRates && !ratesResponse}
							<p class="state">Fetching live rates from USPS, UPS and FedEx…</p>
						{:else if ratesError}
							<div class="rate-error">
								<p class="error" role="alert">{ratesError}</p>
								<button
									class="button button--ghost"
									type="button"
									on:click={loadRates}
									disabled={loadingRates}
								>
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
											class:is-disabled={!rate.quoteToken || paymentStarted}
										>
											<input
												type="radio"
												name="shipping-rate"
												value={rate.id}
												bind:group={selectedRateId}
												disabled={!rate.quoteToken || paymentStarted || paymentConfirming}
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
								{#if quoteMissing}
									<p class="error" role="alert">
										Ordering is not configured to accept this shipping quote yet.
									</p>
								{/if}
								{#if paymentStarted}
									<p class="locked-message shipping-locked-note">Shipping is locked for payment.</p>
								{:else}
									<button
										class="primary-button"
										type="button"
										disabled={!canConfirmShipping}
										on:click={confirmShipping}
									>
										Continue to payment →
									</button>
									<p class="fine-print">
										You&apos;ll enter card details in the Payment section below. Contact, address
										and shipping will lock once you continue.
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
									<button
										class="button"
										type="button"
										on:click={loadRates}
										disabled={paymentStarted}
									>
										Try again
									</button>
								</div>
							{/if}
						{/if}
					</section>

					<section
						class="payment-card"
						class:is-locked={!paymentStarted}
						aria-label="Payment"
						bind:this={paymentEl}
					>
						<div class="shipping-head">
							<h2>Payment</h2>
							{#if !paymentStarted}
								<span class="lock-icon" role="img" aria-label="Locked" title="Locked">
									<svg
										viewBox="0 0 24 24"
										width="16"
										height="16"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<rect x="5" y="10.5" width="14" height="10" rx="2" />
										<path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
									</svg>
								</span>
							{/if}
						</div>

						{#if !paymentStarted}
							<p class="locked-message">Confirm shipping above to unlock secure card payment.</p>
						{:else}
							{#if paymentError}
								<div class="rate-error payment-error">
									<p class="error" role="alert">{paymentError}</p>
									<button
										class="button"
										type="button"
										on:click={retryPayment}
										disabled={paymentLoading || paymentConfirming}
									>
										{paymentConfirming
											? 'Confirming…'
											: paymentLoading
												? 'Loading…'
												: paymentCompleted
													? 'Confirm payment'
													: 'Try payment again'}
									</button>
								</div>
							{/if}
							{#if paymentLoading || paymentConfirming}
								<p class="state">
									{paymentConfirming ? 'Confirming your payment…' : 'Preparing secure payment…'}
								</p>
							{/if}
							<div class="stripe-checkout" bind:this={paymentMountEl}></div>
							<p class="fine-print">Secure card payment powered by Stripe.</p>
						{/if}
					</section>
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
					<p class="fine-print summary-note">
						{#if !paymentStarted}
							Select a shipping method and continue to payment.
						{:else}
							Complete your card details in the Payment section.
						{/if}
					</p>
					<a class="edit-cart" href="/store">Continue shopping</a>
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

	.main-col {
		display: flex;
		flex-direction: column;
		gap: 20px;
		min-width: 0;
	}

	.form-card,
	.shipping-card,
	.payment-card,
	.summary-card,
	.success-card {
		background: #fff;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		padding: 24px;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.form-card h2,
	.summary-card h2 {
		margin: 22px 0 12px;
		font-size: 0.95rem;
		font-weight: 500;
	}

	.form-card h2:first-of-type {
		margin-top: 0;
	}

	.fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.field--full {
		grid-column: 1 / -1;
	}

	.field span {
		font-size: 0.78rem;
		color: #3d3832;
	}

	.field input,
	.field textarea {
		width: 100%;
		box-sizing: border-box;
		padding: 9px 11px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		font: inherit;
		font-size: 0.9rem;
		color: #1d1a16;
		background: #fff;
	}

	.field textarea {
		resize: vertical;
		line-height: 1.5;
	}

	.field input:disabled,
	.field textarea:disabled {
		background: #f8f6f1;
		color: #6f6860;
		cursor: not-allowed;
	}

	.field input:focus-visible,
	.field textarea:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 1px;
		border-color: #5e35b1;
	}

	.error {
		margin: 0 0 16px;
		padding: 10px 12px;
		border-radius: 8px;
		background: #fbeae7;
		color: #a5281b;
		font-size: 0.85rem;
		width: 100%;
		box-sizing: border-box;
	}

	.primary-button,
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

	.primary-button {
		width: 100%;
		box-sizing: border-box;
		margin-top: 18px;
	}

	.primary-button:hover:not(:disabled),
	.primary-button:focus-visible,
	.button:hover:not(.button--ghost),
	.button:focus-visible:not(.button--ghost) {
		background: #5e35b1;
		outline: none;
	}

	.primary-button:disabled {
		opacity: 0.55;
		cursor: default;
	}

	.fine-print {
		margin: 12px 0 0;
		font-size: 0.78rem;
		line-height: 1.5;
		color: #8a8178;
	}

	.locked-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
		margin-top: 20px;
		padding-top: 16px;
		border-top: 1px solid #f0ece4;
	}

	.locked-note {
		font-size: 0.8rem;
		line-height: 1.5;
		color: #8a8178;
	}

	.edit-button {
		flex: 0 0 auto;
		padding: 8px 16px;
		border: 1px solid #ddd6ca;
		border-radius: 999px;
		background: #fff;
		font: inherit;
		font-size: 0.82rem;
		font-weight: 500;
		color: #3d3832;
		cursor: pointer;
	}

	.edit-button:hover,
	.edit-button:focus-visible {
		background: #f8f6f1;
		outline: none;
	}

	.shipping-card h2,
	.payment-card h2 {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 500;
	}

	.shipping-card.is-locked,
	.payment-card.is-locked {
		background: #fbfaf7;
		border-style: dashed;
		box-shadow: none;
	}

	.shipping-card.is-payment-locked {
		background: #fbfaf7;
	}

	.shipping-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.lock-icon {
		display: inline-flex;
		align-items: center;
		color: #8a8178;
	}

	.locked-message {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.55;
		color: #8a8178;
	}

	.shipping-locked-note {
		margin-top: 12px;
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
		opacity: 0.65;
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
		padding: 4px 0 0;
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

	.payment-error {
		margin-bottom: 12px;
	}

	.stripe-checkout {
		min-height: 40px;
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

	.summary-note {
		margin-bottom: 4px;
	}

	.edit-cart {
		display: inline-block;
		margin-top: 10px;
		font-size: 0.82rem;
		color: #5e35b1;
		text-decoration: none;
	}

	.edit-cart:hover {
		text-decoration: underline;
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

		.form-card,
		.shipping-card,
		.payment-card,
		.summary-card,
		.success-card {
			padding: 18px;
		}

		.fields {
			grid-template-columns: 1fr;
		}

		.locked-actions {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
