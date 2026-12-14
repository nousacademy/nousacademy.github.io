export type ProductImage = { id: string; url: string; alt: string };

export type ProductDetail = { label: string; value: string };

export type StorySection = { heading: string; paragraphs: string[] };

export type Product = {
	slug: string;
	name: string;
	priceCents: number;
	lead: string;
	details: ProductDetail[];
	story: StorySection[];
	images: ProductImage[];
	createdAt?: string;
	updatedAt?: string;
};
