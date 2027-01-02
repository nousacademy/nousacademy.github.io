import { getAllArticlesWithMarkdown } from '$lib/articles';
import { SOURCE_IDS, SOURCE_META } from '$lib/constants/sources';
import {
	API_BASE_URL,
	AUTHOR_HANDLE,
	INSTAGRAM_URL,
	SITE_NAME,
	SITE_UPDATED,
	SITE_URL
} from '$lib/seo';
import type { RequestHandler } from './$types';

export const prerender = true;

function regionLabel(regions: string[]): string {
	if (regions.length <= 1) return regions[0] ?? '';
	if (regions.length === 2) return regions.join(' and ');
	return `${regions.slice(0, -1).join(', ')}, and ${regions[regions.length - 1]}`;
}

export const GET: RequestHandler = () => {
	const articles = getAllArticlesWithMarkdown();
	const knowledgeSets = SOURCE_IDS.map((id) => {
		const meta = SOURCE_META[id];
		const links = [
			meta.regions.includes('front')
				? `[front view](${SITE_URL}/human-body/front?source=${id})`
				: '',
			meta.regions.includes('back') ? `[back view](${SITE_URL}/human-body/back?source=${id})` : '',
			meta.regions.includes('head') ? `[head view](${SITE_URL}/human-body/head?source=${id})` : '',
			meta.regions.includes('subtle')
				? `[subtle view](${SITE_URL}/human-body/subtle?source=${id})`
				: ''
		]
			.filter(Boolean)
			.join('; ');
		return `- **${meta.label}** (\`${id}\`, ${regionLabel(meta.regions)}): ${links}`;
	}).join('\n');

	const articleText = articles
		.map(
			(article) => `---

## ${article.title}

- URL: ${SITE_URL}/articles/${article.slug}
- Published: ${article.date}${article.updated ? ` (updated ${article.updated})` : ''}
- Reading time: ${article.readingMinutes} minutes
- Tags: ${article.tags.join(', ')}
- Description: ${article.description}

${article.markdown}
`
		)
		.join('\n');

	const content = `# ${SITE_NAME} — Full Site Context for AI Agents

> An interactive atlas of symbolic anatomy — mapping the human body as microcosm through classical, philosophical, and esoteric traditions — plus a magic-squares generator, articles, and a small store.

Canonical site: ${SITE_URL}
Last updated: ${SITE_UPDATED}
Author: ${SITE_NAME} (${AUTHOR_HANDLE}) — ${INSTAGRAM_URL}
Contact: ${SITE_URL}/contact
License / reuse: See ${SITE_URL}/terms

## Main pages

- Home: ${SITE_URL}/
- Human Body atlas: ${SITE_URL}/human-body
- Front of the Body atlas: ${SITE_URL}/human-body/front
- Back of the Body atlas: ${SITE_URL}/human-body/back
- Human Head — Symbolic Anatomy Atlas: ${SITE_URL}/human-body/head
- Subtle Body — Symbolic Anatomy Atlas: ${SITE_URL}/human-body/subtle
- Magic: ${SITE_URL}/magic
- Magic Squares: ${SITE_URL}/magic/squares
- Magic Cubes: ${SITE_URL}/magic/cube
- Thema: The Birth Figure: ${SITE_URL}/magic/thema
- Articles: ${SITE_URL}/articles
- Store: ${SITE_URL}/store
- About: ${SITE_URL}/about
- Contact: ${SITE_URL}/contact
- Shipping Policy: ${SITE_URL}/shipping
- Privacy Policy: ${SITE_URL}/privacy
- Terms of Service: ${SITE_URL}/terms
- Refund & Return Policy: ${SITE_URL}/refund-policy

## Knowledge sets (${SOURCE_IDS.length})

${knowledgeSets}

## Public JSON API

Static public datasets (CC BY 4.0, no server or database):

- Index: GET ${SITE_URL}/api/index.json — endpoints, version, and license.
- Greek letters: GET ${SITE_URL}/api/letters.json — 24 letters with Cratylus glosses and citations.
- Zodiac signs: GET ${SITE_URL}/api/signs.json — 12 signs in wheel order.
- Magic squares: GET ${SITE_URL}/api/squares.json — orders 3 to 10.

Worker-backed atlas API — base URL: ${API_BASE_URL}

- Sources: GET ${API_BASE_URL}/api/v1/sources — list knowledge sets, labels, and per-view entity counts. Add \`?region=front\`, \`?region=back\`, \`?region=head\`, or \`?region=subtle\`.
- Bodymap collection: GET ${API_BASE_URL}/api/v1/bodymap?source=<id>&region=front|back|head|subtle — entities for one knowledge set. \`front\` returns node entities, \`head\` returns head/face nodes, \`subtle\` returns the three region entities (\`head\`, \`diaphragm\`, \`torso\`), and \`back\` returns posterior entities.
- Single entity: GET ${API_BASE_URL}/api/v1/bodymap/entities/<entity-id>?source=<id> — one entity by id.
- Store products: GET ${API_BASE_URL}/api/v1/store/products — current catalog.
- Store product: GET ${API_BASE_URL}/api/v1/store/products/<slug> — one product.

## Store policies

- Shipping is calculated live at checkout from USPS, UPS, and FedEx rates based on destination and package details.
- Returns are accepted within 14 days of delivery; return shipping is covered by the customer.
- Payments are processed by Stripe. See ${SITE_URL}/shipping, ${SITE_URL}/refund-policy, ${SITE_URL}/privacy, and ${SITE_URL}/terms.

## Articles (${articles.length})

${articleText}

## Agent resources

- llms.txt: ${SITE_URL}/llms.txt
- llms-full.txt: ${SITE_URL}/llms-full.txt
- RSS feed: ${SITE_URL}/rss.xml
- Sitemap: ${SITE_URL}/sitemap.xml
- ARD manifest: ${SITE_URL}/.well-known/ard.json
`;

	return new Response(content, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
	});
};
