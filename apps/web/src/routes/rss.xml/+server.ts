import { getAllArticles, getArticle } from '$lib/articles';
import { AUTHOR_HANDLE, INSTAGRAM_URL, SITE_NAME, SITE_URL } from '$lib/seo';
import type { RequestHandler } from './$types';

export const prerender = true;

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function cdata(value: string): string {
	return `<![CDATA[${value.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

export const GET: RequestHandler = () => {
	const articles = getAllArticles();
	const lastBuild = articles[0]
		? new Date(`${articles[0].updated ?? articles[0].date}T00:00:00Z`).toUTCString()
		: new Date().toUTCString();

	const items = articles
		.map((article) => {
			const url = `${SITE_URL}/articles/${article.slug}`;
			const html = getArticle(article.slug)?.html ?? article.description;
			const pubDate = new Date(`${article.date}T00:00:00Z`).toUTCString();
			const categories = article.tags
				.map((tag) => `      <category>${escapeXml(tag)}</category>`)
				.join('\n');
			return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(article.description)}</description>
      <content:encoded>${cdata(html)}</content:encoded>
${categories}
    </item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(SITE_NAME)} — Articles</title>
    <link>${escapeXml(`${SITE_URL}/articles`)}</link>
    <description>Essays and notes on symbolic anatomy, the atlas, and the traditions behind it.</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
    <managingEditor>${escapeXml(`${AUTHOR_HANDLE} (${INSTAGRAM_URL})`)}</managingEditor>
${items}
  </channel>
</rss>
`;
	return new Response(xml, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' }
	});
};
