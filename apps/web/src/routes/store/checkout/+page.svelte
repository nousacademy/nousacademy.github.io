<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { formatPrice, resolveImageUrl } from '$lib/store/api';
	import { cart, cartSubtotal, initCart } from '$lib/store/cart';
	import { loadCheckoutDraft, saveCheckoutDraft } from '$lib/store/checkoutDraft';

	let ready = false;
	let error = '';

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

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		const invalid = validate();
		if (invalid) {
			error = invalid;
			return;
		}
		saveCheckoutDraft({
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
		});
		await goto('/store/checkout/shipping');
	}
</script>

<svelte:head>
	<title>Checkout — Nous Academy</title>
</svelte:head>

<section class="checkout">
	<a class="back" href="/store">← Store</a>
	<header class="head">
		<h1>Checkout</h1>
		<p class="sub">Review your order and enter your contact and shipping details.</p>
	</header>

	{#if !ready}
		<p class="state">Loading checkout…</p>
	{:else if $cart.length === 0}
		<div class="empty">
			<p>Your cart is empty.</p>
			<a class="button" href="/store">Browse the store</a>
		</div>
	{:else}
		<form class="layout" on:submit={onSubmit} novalidate>
			<div class="form-card">
				{#if error}
					<p class="error" role="alert">{error}</p>
				{/if}

				<h2>Contact</h2>
				<div class="fields">
					<label class="field field--full">
						<span>Email</span>
						<input
							type="email"
							autocomplete="email"
							bind:value={email}
							required
							placeholder="you@example.com"
						/>
					</label>
					<label class="field">
						<span>Full name</span>
						<input type="text" autocomplete="name" bind:value={name} required />
					</label>
					<label class="field">
						<span>Phone (optional)</span>
						<input type="tel" autocomplete="tel" bind:value={phone} />
					</label>
				</div>

				<h2>Shipping address</h2>
				<div class="fields">
					<label class="field field--full">
						<span>Address line 1</span>
						<input type="text" autocomplete="address-line1" bind:value={addressLine1} required />
					</label>
					<label class="field field--full">
						<span>Address line 2 (optional)</span>
						<input type="text" autocomplete="address-line2" bind:value={addressLine2} />
					</label>
					<label class="field">
						<span>City</span>
						<input type="text" autocomplete="address-level2" bind:value={city} required />
					</label>
					<label class="field">
						<span>State / Region</span>
						<input type="text" autocomplete="address-level1" bind:value={region} required />
					</label>
					<label class="field">
						<span>Postal code</span>
						<input type="text" autocomplete="postal-code" bind:value={postalCode} required />
					</label>
					<label class="field">
						<span>Country</span>
						<input
							type="text"
							autocomplete="country-name"
							bind:value={country}
							required
							placeholder="United States"
						/>
					</label>
				</div>

				<h2>Order notes</h2>
				<label class="field field--full">
					<span>Notes (optional)</span>
					<textarea rows="3" bind:value={notes}></textarea>
				</label>

				<button class="primary-button" type="submit">Calculate shipping →</button>
				<p class="fine-print">
					We&apos;ll fetch live USPS, UPS and FedEx rates for the address above.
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
				<div class="summary-total">
					<span>Subtotal</span>
					<strong>{formatPrice($cartSubtotal)}</strong>
				</div>
				<p class="shipping-note">Shipping is calculated on the next step.</p>
				<a class="edit-cart" href="/store">Continue shopping</a>
			</aside>
		</form>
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

	.head h1 {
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

	.state {
		margin: 24px 0;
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

	.form-card,
	.summary-card {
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

	.primary-button {
		width: 100%;
		box-sizing: border-box;
		margin-top: 22px;
	}

	.primary-button:hover:not(:disabled),
	.primary-button:focus-visible,
	.button:hover,
	.button:focus-visible {
		background: #5e35b1;
		outline: none;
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

	.summary-total {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 14px;
		font-size: 0.95rem;
	}

	.summary-total strong {
		font-size: 1.1rem;
		font-weight: 500;
	}

	.shipping-note {
		margin: 8px 0 0;
		font-size: 0.76rem;
		color: #8a8178;
	}

	.edit-cart {
		display: inline-block;
		margin-top: 14px;
		font-size: 0.82rem;
		color: #5e35b1;
		text-decoration: none;
	}

	.edit-cart:hover {
		text-decoration: underline;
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
		.summary-card {
			padding: 18px;
		}

		.fields {
			grid-template-columns: 1fr;
		}
	}
</style>
