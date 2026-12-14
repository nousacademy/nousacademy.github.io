export type EmbeddedCheckoutInstance = {
	mount: (target: string | HTMLElement) => void;
	destroy: () => void;
};

type EmbeddedCheckoutOptions = {
	fetchClientSecret?: () => Promise<string>;
	clientSecret?: string;
	onComplete?: () => void;
};

type StripeClient = {
	createEmbeddedCheckoutPage?: (
		options: EmbeddedCheckoutOptions
	) => Promise<EmbeddedCheckoutInstance>;
	initEmbeddedCheckout?: (options: EmbeddedCheckoutOptions) => Promise<EmbeddedCheckoutInstance>;
};

declare global {
	interface Window {
		Stripe?: (publishableKey: string) => StripeClient;
	}
}

const STRIPE_JS_URL = 'https://js.stripe.com/v3/';
let scriptLoad: Promise<void> | null = null;

export function loadStripeJs(): Promise<void> {
	if (typeof window === 'undefined') {
		return Promise.reject(new Error('Stripe.js is only available in the browser.'));
	}
	if (window.Stripe) return Promise.resolve();
	if (scriptLoad) return scriptLoad;

	scriptLoad = new Promise<void>((resolve, reject) => {
		const existing = document.querySelector<HTMLScriptElement>(`script[src="${STRIPE_JS_URL}"]`);
		if (existing) {
			if (existing.dataset.loaded === 'true') {
				resolve();
				return;
			}
			existing.addEventListener('load', () => resolve(), { once: true });
			existing.addEventListener('error', () => reject(new Error('Failed to load Stripe.js.')), {
				once: true
			});
			return;
		}
		const script = document.createElement('script');
		script.src = STRIPE_JS_URL;
		script.async = true;
		script.onload = () => {
			script.dataset.loaded = 'true';
			resolve();
		};
		script.onerror = () => {
			scriptLoad = null;
			reject(new Error('Failed to load Stripe.js.'));
		};
		document.head.appendChild(script);
	});
	return scriptLoad;
}

export async function mountEmbeddedCheckout(options: {
	publishableKey: string;
	clientSecret: string;
	onComplete: () => void;
}): Promise<EmbeddedCheckoutInstance> {
	await loadStripeJs();
	if (!window.Stripe) throw new Error('Stripe.js did not initialize.');
	const stripe = window.Stripe(options.publishableKey);
	const factory = stripe.createEmbeddedCheckoutPage ?? stripe.initEmbeddedCheckout;
	if (!factory) throw new Error('Stripe Embedded Checkout is not available.');
	const checkout = await factory.call(stripe, {
		fetchClientSecret: async () => options.clientSecret,
		onComplete: options.onComplete
	});
	return checkout;
}
