import { fetchProduct, fetchProducts } from '$lib/store/api';
import type { EntryGenerator, PageServerLoad } from './$types';

// Product slugs come from the store API at build time so each product gets a
// crawlable prerendered HTML page with title, meta, and Product JSON-LD.
export const prerender = true;

export const entries: EntryGenerator = async () => {
	try {
		const products = await fetchProducts();
		return products.map((product) => ({ slug: product.slug }));
	} catch (err) {
		console.warn('store: could not load products for prerender', err);
		return [];
	}
};

export const load: PageServerLoad = async ({ params }) => {
	try {
		const product = await fetchProduct(params.slug);
		return { product };
	} catch (err) {
		console.warn(`store: could not load product "${params.slug}"`, err);
		return { product: null };
	}
};
