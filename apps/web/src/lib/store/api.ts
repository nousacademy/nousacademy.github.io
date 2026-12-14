import { PUBLIC_API_BASE } from '$env/static/public';
import type {
	CheckoutSessionResponse,
	Order,
	OrderCreatePayload,
	Product,
	ShippingAddressPayload,
	ShippingRatesResponse
} from './types';

const STORE_BASE = `${PUBLIC_API_BASE}/api/v1/store`;

export function resolveImageUrl(url: string): string {
	return url.startsWith('/api/') ? `${PUBLIC_API_BASE}${url}` : url;
}

export function formatPrice(cents: number): string {
	const dollars = cents / 100;
	return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

export async function fetchProducts(): Promise<Product[]> {
	const res = await fetch(`${STORE_BASE}/products`);
	if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
	const data = (await res.json()) as { products: Product[] };
	return data.products ?? [];
}

export async function fetchProduct(slug: string): Promise<Product | null> {
	const res = await fetch(`${STORE_BASE}/products/${encodeURIComponent(slug)}`);
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`Failed to load product (${res.status})`);
	return (await res.json()) as Product;
}

export class CheckoutError extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export async function fetchShippingRates(
	address: ShippingAddressPayload,
	items: { slug: string; variantId: string | null; quantity: number }[]
): Promise<ShippingRatesResponse> {
	const res = await fetch(`${STORE_BASE}/shipping/rates`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ address, items })
	});
	if (!res.ok) {
		const data = await res.json().catch(() => null);
		throw new CheckoutError(
			res.status,
			data?.error?.message ?? `Could not calculate shipping (${res.status}).`
		);
	}
	return (await res.json()) as ShippingRatesResponse;
}

export async function createOrder(payload: OrderCreatePayload): Promise<Order> {
	const res = await fetch(`${STORE_BASE}/orders`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload)
	});
	if (!res.ok) {
		const data = await res.json().catch(() => null);
		throw new CheckoutError(
			res.status,
			data?.error?.message ?? `Could not place order (${res.status}).`
		);
	}
	return (await res.json()) as Order;
}

export async function createCheckoutSession(
	payload: OrderCreatePayload
): Promise<CheckoutSessionResponse> {
	const res = await fetch(`${STORE_BASE}/checkout/session`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload)
	});
	if (!res.ok) {
		const data = await res.json().catch(() => null);
		throw new CheckoutError(
			res.status,
			data?.error?.message ?? `Could not start payment (${res.status}).`
		);
	}
	return (await res.json()) as CheckoutSessionResponse;
}

export async function completeCheckout(sessionId: string): Promise<Order> {
	const res = await fetch(`${STORE_BASE}/checkout/complete`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ sessionId })
	});
	if (!res.ok) {
		const data = await res.json().catch(() => null);
		throw new CheckoutError(
			res.status,
			data?.error?.message ?? `Could not confirm payment (${res.status}).`
		);
	}
	const data = (await res.json()) as { order: Order };
	return data.order;
}
