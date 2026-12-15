import { getAllArticles } from '$lib/articles';
import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	articles: getAllArticles()
});
