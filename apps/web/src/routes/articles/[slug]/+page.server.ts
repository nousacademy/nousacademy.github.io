import { error } from '@sveltejs/kit';
import { getAllArticles, getArticle } from '$lib/articles';
import { fetchProduct } from '$lib/store/api';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	getAllArticles().map((article) => ({ slug: article.slug }));

export const load: PageServerLoad = async ({ params }) => {
	const article = getArticle(params.slug);
	if (!article) throw error(404, 'Article not found');

	let relatedProduct = null;
	if (article.relatedProduct) {
		try {
			relatedProduct = await fetchProduct(article.relatedProduct);
		} catch (err) {
			console.warn(`article: could not load related product "${article.relatedProduct}"`, err);
		}
	}

	return { article, relatedProduct };
};
