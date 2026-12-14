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
	totalCents: number;
	items: OrderItem[];
};

export type OrderCreatePayload = {
	customer: OrderCustomer;
	notes: string;
	items: { slug: string; variantId: string | null; quantity: number }[];
};
