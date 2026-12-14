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
