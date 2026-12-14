import { browser } from '$app/environment';
import { derived, writable } from 'svelte/store';

export type CartItem = {
	slug: string;
	name: string;
	priceCents: number;
	image: string | null;
	quantity: number;
};

const STORAGE_KEY = 'nous_cart_v1';
const MAX_QUANTITY = 99;

export const cart = writable<CartItem[]>([]);

export const cartCount = derived(cart, (items) =>
	items.reduce((total, item) => total + item.quantity, 0)
);

export const cartSubtotal = derived(cart, (items) =>
	items.reduce((total, item) => total + item.priceCents * item.quantity, 0)
);

let initialized = false;

function sanitize(raw: unknown): CartItem[] {
	if (!Array.isArray(raw)) return [];
	const items: CartItem[] = [];
	for (const entry of raw) {
		if (!entry || typeof entry !== 'object') continue;
		const item = entry as Partial<CartItem>;
		if (typeof item.slug !== 'string' || !item.slug) continue;
		if (typeof item.name !== 'string' || !item.name) continue;
		if (
			typeof item.priceCents !== 'number' ||
			!Number.isFinite(item.priceCents) ||
			item.priceCents < 0
		)
			continue;
		if (typeof item.quantity !== 'number' || !Number.isFinite(item.quantity)) continue;
		const quantity = Math.max(1, Math.min(MAX_QUANTITY, Math.round(item.quantity)));
		items.push({
			slug: item.slug,
			name: item.name,
			priceCents: Math.round(item.priceCents),
			image: typeof item.image === 'string' ? item.image : null,
			quantity
		});
	}
	return items;
}

function load(): CartItem[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? sanitize(JSON.parse(raw)) : [];
	} catch {
		return [];
	}
}

function save(items: CartItem[]) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
	} catch {
		// ignore storage failures
	}
}

/** Load the persisted cart on the client and keep localStorage in sync. */
export function initCart() {
	if (!browser || initialized) return;
	initialized = true;
	cart.set(load());
	cart.subscribe(save);
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1) {
	const add = Math.max(1, Math.min(MAX_QUANTITY, Math.round(quantity)));
	cart.update((items) => {
		const existing = items.find((entry) => entry.slug === item.slug);
		if (existing) {
			return items.map((entry) =>
				entry.slug === item.slug
					? { ...entry, quantity: Math.min(MAX_QUANTITY, entry.quantity + add) }
					: entry
			);
		}
		return [...items, { ...item, quantity: add }];
	});
}

export function setQuantity(slug: string, quantity: number) {
	if (quantity <= 0) {
		removeFromCart(slug);
		return;
	}
	const next = Math.min(MAX_QUANTITY, Math.round(quantity));
	cart.update((items) =>
		items.map((item) => (item.slug === slug ? { ...item, quantity: next } : item))
	);
}

export function removeFromCart(slug: string) {
	cart.update((items) => items.filter((item) => item.slug !== slug));
}
