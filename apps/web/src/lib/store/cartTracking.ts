import { browser } from '$app/environment';
import { get } from 'svelte/store';
import { escortOnExit } from '$lib/analytics';
import { cart, cartSubtotal, type CartItem } from './cart';

const ABANDON_KEY = 'nous_cart_abandoned_v1';

let started = false;

function cartSignature(items: CartItem[]): string {
	return items.map((item) => `${item.key}:${item.quantity}`).join('|');
}

function isOrderConfirmation(path: string): boolean {
	return path === '/store/order-confirmation' || path.startsWith('/store/order-confirmation/');
}

/**
 * Track carts left behind without completing a purchase.
 *
 * A cart counts as active when it is modified in this tab (or the visitor is
 * on checkout with a persisted cart), so returning later with an old cart and
 * leaving immediately does not report a fresh abandonment. One abandonment per
 * cart signature per tab session is reported.
 */
export function initCartAbandonmentTracking() {
	if (!browser || started) return;
	started = true;

	let cartActive = false;
	let initial = true;

	cart.subscribe((items) => {
		if (initial) {
			initial = false;
			return;
		}
		cartActive = items.length > 0;
		if (items.length === 0) {
			try {
				sessionStorage.removeItem(ABANDON_KEY);
			} catch {
				// storage unavailable
			}
		}
	});

	window.addEventListener('pagehide', () => {
		const path = window.location.pathname;
		if (isOrderConfirmation(path)) return;

		const items = get(cart);
		if (items.length === 0) return;
		if (!cartActive && path !== '/store/checkout') return;

		const signature = cartSignature(items);
		try {
			if (sessionStorage.getItem(ABANDON_KEY) === signature) return;
			sessionStorage.setItem(ABANDON_KEY, signature);
		} catch {
			// storage unavailable: still report once per unload
		}

		escortOnExit('cart_abandoned', {
			path,
			price: Math.round(get(cartSubtotal)) / 100
		});
	});
}
