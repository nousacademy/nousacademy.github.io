import { API_BASE_URL, SITE_UPDATED, SITE_URL } from '$lib/seo';

export const ARD_MANIFEST = {
	specVersion: '1.0',
	entries: [
		{
			identifier: 'urn:air:nousacademy.github.io:web:front-atlas',
			displayName: 'Nous Academy Symbolic Anatomy Atlas',
			type: 'text/html',
			url: `${SITE_URL}/human-body/front`,
			description:
				'Interactive symbolic anatomy atlas with front, back, head, and subtle views mapping traditions such as Sefer Yetzirah, Plato, Homer, Qigong, Neoplatonism, and Vedic sources onto the human body.',
			tags: ['symbolic-anatomy', 'body-map', 'comparative-religion', 'esotericism'],
			capabilities: ['browse symbolic body maps', 'compare body symbolism across traditions'],
			representativeQueries: [
				'Explore the symbolic anatomy of the human body',
				'Compare how different traditions map the head and heart',
				'What does the Dionysian tradition say about the head?'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:web:head-atlas',
			displayName: 'Nous Academy Human Head Atlas',
			type: 'text/html',
			url: `${SITE_URL}/human-body/head`,
			description:
				'Interactive head and face symbolic anatomy view: ears, eyes, brows, nostrils, mouth, brain regions, and throat across all eighteen knowledge sets, including the seven doubles of Sefer Yetzirah.',
			tags: ['symbolic-anatomy', 'head', 'face', 'body-map'],
			capabilities: ['browse head and face correspondences across traditions'],
			representativeQueries: [
				'How do different traditions map the eyes, ears, and mouth?',
				'What does Sefer Yetzirah assign to the seven gates of the head?',
				'Explore symbolic meanings of the head and face'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:web:subtle-atlas',
			displayName: 'Nous Academy Subtle Body Atlas',
			type: 'text/html',
			url: `${SITE_URL}/human-body/subtle`,
			description:
				'Interactive subtle-body view mapping the threefold regions of head, chest/diaphragm, and lower body across traditions, from nefesh, ruach, and neshamah to the dantian, koshas, and Platonic souls.',
			tags: ['symbolic-anatomy', 'subtle-body', 'body-map', 'esotericism'],
			capabilities: ['browse subtle-body region correspondences across traditions'],
			representativeQueries: [
				'How do traditions describe the subtle body and its regions?',
				'Compare the subtle body across qigong, Kabbalah, and Plato',
				'What are the head, chest, and lower regions in the subtle body atlas?'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:api:bodymap',
			displayName: 'Nous Academy Public Bodymap API',
			type: 'application/json',
			url: `${API_BASE_URL}/api/v1/sources`,
			description:
				'Read-only JSON endpoints for symbolic-anatomy knowledge sets, body entities, and entity lookup by id.',
			tags: ['api', 'symbolic-anatomy', 'datasets', 'json'],
			capabilities: [
				'list symbolic anatomy datasets',
				'fetch body entities',
				'lookup entity by id'
			],
			representativeQueries: [
				'List the symbolic anatomy knowledge sets available from Nous Academy',
				'Get the body entities for the Sefer Yetzirah dataset',
				'Fetch the Qumran zodiac body dataset as JSON'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:store:catalog',
			displayName: 'Nous Academy Store Catalog',
			type: 'application/json',
			url: `${API_BASE_URL}/api/v1/store/products`,
			description: 'Current apparel catalog for the Nous Academy store.',
			tags: ['store', 'apparel', 'catalog'],
			capabilities: ['browse store products and prices'],
			representativeQueries: [
				'What t-shirts are available in the Nous Academy store?',
				'Show Nous Academy store products and prices'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:feed:articles',
			displayName: 'Nous Academy Articles RSS Feed',
			type: 'application/rss+xml',
			url: `${SITE_URL}/rss.xml`,
			description:
				'RSS feed of essays and notes on symbolic anatomy, the atlas, and the traditions behind it.',
			tags: ['rss', 'articles', 'symbolic-anatomy'],
			capabilities: ['read recent articles', 'subscribe to essays'],
			representativeQueries: [
				'Recent Nous Academy articles on symbolic anatomy',
				'Latest essays about the Dionysian head and Qumran physiognomy'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:docs:llms-full',
			displayName: 'Nous Academy Full Context for AI Agents',
			type: 'text/markdown',
			url: `${SITE_URL}/llms-full.txt`,
			description:
				'Long-form site context including pages, knowledge sets, public API, and full article text.',
			tags: ['llms-full', 'ai-context', 'documentation'],
			capabilities: ['read full site context', 'index articles and knowledge sets'],
			representativeQueries: [
				'Give me full context about Nous Academy and its symbolic anatomy datasets',
				'What articles has Nous Academy published?'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		},
		{
			identifier: 'urn:air:nousacademy.github.io:docs:llms',
			displayName: 'Nous Academy LLM Index',
			type: 'text/plain',
			url: `${SITE_URL}/llms.txt`,
			description:
				'Llms.txt index of Nous Academy pages, knowledge sets, API endpoints, and agent resources.',
			tags: ['llms', 'ai-context', 'index'],
			capabilities: ['discover pages and API endpoints'],
			representativeQueries: [
				'Find the main pages and API endpoints for Nous Academy',
				'What resources does the Nous Academy site expose to AI agents?'
			],
			version: '1.0',
			updatedAt: SITE_UPDATED
		}
	]
};
