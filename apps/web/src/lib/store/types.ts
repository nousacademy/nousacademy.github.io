export type ProductStatus = 'active' | 'draft' | 'archived';

export type ProductImage = { id: string; url: string; alt: string };

export type ProductDetail = { label: string; value: string };

export type StorySection = { heading: string; paragraphs: string[] };

export type ProductVariant = { id: string; label: string; stock: number };

export type Product = {
	slug: string;
	name: string;
	priceCents: number;
	salePriceCents: number | null;
	lead: string;
	details: ProductDetail[];
	story: StorySection[];
	images: ProductImage[];
	variants: ProductVariant[];
	status: ProductStatus;
	stripeSyncStatus?: 'dynamic' | 'inactive' | 'not_configured';
	createdAt?: string;
	updatedAt?: string;
};

export type OrderCustomer = {
	name: string;
	email: string;
	phone: string;
	addressLine1: string;
	addressLine2: string;
	city: string;
	region: string;
	postalCode: string;
	country: string;
};

export type OrderItem = {
	id: string;
	productSlug: string;
	variantId: string | null;
	variantLabel: string | null;
	name: string;
	unitPriceCents: number;
	quantity: number;
	lineTotalCents: number;
};

export type Order = {
	id: string;
	orderNumber: string;
	status: string;
	createdAt: string;
	notes: string;
	customer: OrderCustomer;
	subtotalCents: number;
	shippingCents: number;
	shippingCarrier: string;
	shippingServiceCode: string;
	shippingService: string;
	totalCents: number;
	paidAt: string | null;
	stripeSessionId?: string | null;
	stripePaymentIntentId?: string | null;
	trackingNumber?: string | null;
	fulfilledAt?: string | null;
	items: OrderItem[];
};

export type CheckoutSessionResponse = {
	clientSecret: string;
	sessionId: string;
	publishableKey: string;
	orderId: string;
	orderNumber: string;
};

export type OrderCreatePayload = {
	customer: OrderCustomer;
	notes: string;
	items: { slug: string; variantId: string | null; quantity: number }[];
	shippingQuote?: string | null;
};

export type ShippingAddressPayload = {
	name?: string;
	addressLine1: string;
	addressLine2?: string;
	city: string;
	region?: string;
	postalCode: string;
	country: string;
};

export type ShippingRate = {
	id: string;
	carrier: 'usps' | 'ups' | 'fedex';
	carrierName: string;
	serviceCode: string;
	serviceName: string;
	amountCents: number;
	currency: string;
	transitDays: number | null;
	estimatedDelivery: string | null;
	quoteToken: string | null;
};

export type ShippingUnavailable = {
	carrier: string;
	carrierName: string;
	message: string;
};

export type ShippingRatesResponse = {
	rates: ShippingRate[];
	unavailable: ShippingUnavailable[];
	package: {
		weightOz: number;
		weightLbs: number;
		lengthIn: number;
		widthIn: number;
		heightIn: number;
		totalItems: number;
	};
	destination: { postalCode: string; countryCode: string };
	origin: { postalCode: string; countryCode: string };
};
