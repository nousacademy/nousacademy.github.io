import { getAllArticles } from '$lib/articles';
import { SITE_UPDATED, SITE_URL } from '$lib/seo';
import { fetchProducts } from '$lib/store/api';
import type { RequestHandler } from './$types';

export const prerender = true;

type SitemapEntry = {
	path: string;
	changefreq: string;
	priority: string;
	lastmod?: string;
};

const staticPages: SitemapEntry[] = [
	{ path: '/', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '1.0' },
	{ path: '/human-body', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.9' },
	{ path: '/human-body/front', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.9' },
	{ path: '/human-body/back', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.8' },
	{ path: '/human-body/head', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.7' },
	{ path: '/human-body/subtle', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.7' },
	{ path: '/magic', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.8' },
	{ path: '/magic/squares', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.8' },
	{ path: '/magic/cube', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.8' },
	{ path: '/magic/thema', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.8' },
	{ path: '/how-to-read', lastmod: SITE_UPDATED, changefreq: 'monthly', priority: '0.7' },
	{ path: '/articles', changefreq: 'weekly', priority: '0.8' },
	{ path: '/store', changefreq: 'weekly', priority: '0.7' },
	{ path: '/about', changefreq: 'yearly', priority: '0.5' },
	{ path: '/careers', changefreq: 'monthly', priority: '0.4' },
	{ path: '/contact', changefreq: 'yearly', priority: '0.4' },
	{ path: '/shipping', changefreq: 'yearly', priority: '0.4' },
	{ path: '/privacy', changefreq: 'yearly', priority: '0.3' },
	{ path: '/terms', changefreq: 'yearly', priority: '0.3' },
	{ path: '/refund-policy', changefreq: 'yearly', priority: '0.3' }
];

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

async function storeEntries(): Promise<SitemapEntry[]> {
	try {
		const products = await fetchProducts();
		return products.map((product) => {
			const updated = product.updatedAt?.slice(0, 10) ?? '';
			const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(updated) ? updated : undefined;
			return {
				path: `/store/${product.slug}`,
				...(lastmod ? { lastmod } : {}),
				changefreq: 'weekly',
				priority: '0.7'
			};
		});
	} catch (err) {
		console.warn('sitemap: could not load store products', err);
		return [];
	}
}

export const GET: RequestHandler = async () => {
	const articleEntries: SitemapEntry[] = getAllArticles().map((article) => ({
		path: `/articles/${article.slug}`,
		lastmod: article.updated ?? article.date,
		changefreq: 'monthly',
		priority: '0.7'
	}));
	const productEntries = await storeEntries();
	const urls = [...staticPages, ...articleEntries, ...productEntries]
		.filter((entry) => !entry.path.startsWith('/admin'))
		.map((entry) => {
			const lines = [`    <loc>${escapeXml(`${SITE_URL}${entry.path}`)}</loc>`];
			if (entry.lastmod) lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
			lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
			lines.push(`    <priority>${entry.priority}</priority>`);
			return `  <url>\n${lines.join('\n')}\n  </url>`;
		})
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' }
	});
};
