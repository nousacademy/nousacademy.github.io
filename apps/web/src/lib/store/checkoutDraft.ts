import { browser } from '$app/environment';

export type CheckoutDraft = {
	name: string;
	email: string;
	phone: string;
	addressLine1: string;
	addressLine2: string;
	city: string;
	region: string;
	postalCode: string;
	country: string;
	notes: string;
};

const STORAGE_KEY = 'nous_checkout_draft_v1';

export function emptyCheckoutDraft(): CheckoutDraft {
	return {
		name: '',
		email: '',
		phone: '',
		addressLine1: '',
		addressLine2: '',
		city: '',
		region: '',
		postalCode: '',
		country: '',
		notes: ''
	};
}

export function saveCheckoutDraft(draft: CheckoutDraft) {
	if (!browser) return;
	try {
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
	} catch {
		// ignore storage failures
	}
}

export function loadCheckoutDraft(): CheckoutDraft | null {
	if (!browser) return null;
	try {
		const raw = sessionStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw) as Partial<CheckoutDraft>;
		if (!data || typeof data !== 'object') return null;
		const text = (value: unknown) => (typeof value === 'string' ? value : '');
		return {
			name: text(data.name),
			email: text(data.email),
			phone: text(data.phone),
			addressLine1: text(data.addressLine1),
			addressLine2: text(data.addressLine2),
			city: text(data.city),
			region: text(data.region),
			postalCode: text(data.postalCode),
			country: text(data.country),
			notes: text(data.notes)
		};
	} catch {
		return null;
	}
}

export function clearCheckoutDraft() {
	if (!browser) return;
	try {
		sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// ignore storage failures
	}
}
