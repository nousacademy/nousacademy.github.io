import { browser } from '$app/environment';
import { derived, writable } from 'svelte/store';

export type CartItem = {
	/** Unique line key: slug, or `slug::variantId` when a size/variant is chosen. */
	key: string;
	slug: string;
	variantId: string | null;
	variantLabel: string | null;
	name: string;
	priceCents: number;
	image: string | null;
	/** Stock snapshot when the item has size variants (null = no limit). */
	stock: number | null;
	quantity: number;
};

export type CartItemInput = Omit<CartItem, 'key' | 'quantity'>;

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
	const seen = new Set<string>();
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

		const variantId = typeof item.variantId === 'string' && item.variantId ? item.variantId : null;
		const variantLabel =
			typeof item.variantLabel === 'string' && item.variantLabel ? item.variantLabel : null;
		const key = variantId ? `${item.slug}::${variantId}` : item.slug;
		if (seen.has(key)) continue;

		const stock =
			typeof item.stock === 'number' && Number.isFinite(item.stock) && item.stock >= 0
				? Math.round(item.stock)
				: null;
		if (stock === 0) continue;
		let quantity = Math.max(1, Math.min(MAX_QUANTITY, Math.round(item.quantity)));
		if (stock !== null) quantity = Math.min(quantity, stock);

		seen.add(key);
		items.push({
			key,
			slug: item.slug,
			variantId,
			variantLabel,
			name: item.name,
			priceCents: Math.round(item.priceCents),
			image: typeof item.image === 'string' ? item.image : null,
			stock,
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

function maxFor(stock: number | null): number {
	return stock !== null ? Math.min(MAX_QUANTITY, stock) : MAX_QUANTITY;
}

export function addToCart(input: CartItemInput, quantity = 1) {
	if (input.stock !== null && input.stock <= 0) return;
	const key = input.variantId ? `${input.slug}::${input.variantId}` : input.slug;
	const cap = maxFor(input.stock);
	const add = Math.max(1, Math.min(cap, Math.round(quantity)));
	cart.update((items) => {
		const existing = items.find((entry) => entry.key === key);
		if (existing) {
			const stock = input.stock ?? existing.stock;
			const limit = maxFor(stock);
			return items.map((entry) =>
				entry.key === key
					? {
							...entry,
							...input,
							key,
							stock,
							quantity: Math.min(limit, entry.quantity + add)
						}
					: entry
			);
		}
		return [...items, { ...input, key, quantity: add }];
	});
}

export function setQuantity(key: string, quantity: number) {
	cart.update((items) => {
		const target = items.find((entry) => entry.key === key);
		if (!target) return items;
		if (quantity <= 0) return items.filter((entry) => entry.key !== key);
		const next = Math.min(maxFor(target.stock), Math.round(quantity));
		if (next <= 0) return items.filter((entry) => entry.key !== key);
		return items.map((entry) => (entry.key === key ? { ...entry, quantity: next } : entry));
	});
}

export function removeFromCart(key: string) {
	cart.update((items) => items.filter((entry) => entry.key !== key));
}

export function clearCart() {
	cart.set([]);
}
