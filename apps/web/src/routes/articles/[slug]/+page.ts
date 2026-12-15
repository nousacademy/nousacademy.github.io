import { error } from '@sveltejs/kit';
import { getAllArticles, getArticle } from '$lib/articles';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	getAllArticles().map((article) => ({ slug: article.slug }));

export const load: PageLoad = ({ params }) => {
	const article = getArticle(params.slug);
	if (!article) throw error(404, 'Article not found');
	return { article };
};
