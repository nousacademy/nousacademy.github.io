import { marked } from 'marked';
import katex from 'katex';

export type ArticleMeta = {
	slug: string;
	title: string;
	description: string;
	date: string;
	updated: string | null;
	tags: string[];
	cover: string | null;
	ogImage: string | null;
	relatedProduct: string | null;
};

export type ArticleSummary = ArticleMeta & {
	readingMinutes: number;
};

export type Article = ArticleSummary & {
	html: string;
	markdown: string;
};

const rawFiles = import.meta.glob('../content/articles/*.md', {
	eager: true,
	query: '?raw',
	import: 'default'
}) as Record<string, string>;

function unquote(value: string): string {
	const trimmed = value.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"')) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'"))
	) {
		return trimmed.slice(1, -1);
	}
	return trimmed;
}

function parseValue(value: string): string | string[] | boolean {
	const trimmed = value.trim();
	if (trimmed === 'true') return true;
	if (trimmed === 'false') return false;
	if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
		return trimmed
			.slice(1, -1)
			.split(',')
			.map((entry) => unquote(entry))
			.filter(Boolean);
	}
	return unquote(trimmed);
}

function parseFrontmatter(raw: string): {
	data: Record<string, string | string[] | boolean>;
	body: string;
} {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!match) return { data: {}, body: raw };
	const data: Record<string, string | string[] | boolean> = {};
	const listKey = { current: '' };
	for (const rawLine of match[1].split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line || line.startsWith('#')) continue;
		if (listKey.current && line.startsWith('- ')) {
			const current = data[listKey.current];
			const list = Array.isArray(current) ? current : [];
			list.push(unquote(line.slice(2)));
			data[listKey.current] = list;
			continue;
		}
		const colon = rawLine.indexOf(':');
		if (colon === -1) continue;
		const key = rawLine.slice(0, colon).trim();
		const rawValue = rawLine.slice(colon + 1).trim();
		listKey.current = '';
		if (!rawValue) {
			data[key] = [];
			listKey.current = key;
			continue;
		}
		data[key] = parseValue(rawValue);
	}
	return { data, body: match[2] };
}

function asString(value: string | string[] | boolean | undefined): string {
	return typeof value === 'string' ? value : '';
}

function asTags(value: string | string[] | boolean | undefined): string[] {
	if (Array.isArray(value)) return value.map((tag) => tag.trim()).filter(Boolean);
	if (typeof value === 'string' && value.trim()) {
		return value
			.split(',')
			.map((tag) => tag.trim())
			.filter(Boolean);
	}
	return [];
}

function renderMarkdown(body: string): string {
	const mathBlocks: string[] = [];
	const withPlaceholders = body.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex: string) => {
		const html = katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
		const token = `@@NOUS_MATH_${mathBlocks.length}@@`;
		mathBlocks.push(`<div class="math-block">${html}</div>`);
		return `\n\n${token}\n\n`;
	});
	let html = marked.parse(withPlaceholders, { async: false }) as string;
	html = html.replace(
		/<p>@@NOUS_MATH_(\d+)@@<\/p>/g,
		(_match, index: string) => mathBlocks[Number(index)] ?? ''
	);
	return html;
}

function loadArticles(): Article[] {
	const articles: Article[] = [];
	const seen = new Set<string>();
	for (const [filePath, raw] of Object.entries(rawFiles)) {
		const fileName = filePath.split('/').pop() ?? '';
		if (fileName.startsWith('_') || fileName.toLowerCase() === 'readme.md') continue;
		const { data, body } = parseFrontmatter(raw);
		if (data.draft === true || data.draft === 'true') continue;

		const title = asString(data.title);
		const description = asString(data.description);
		const date = asString(data.date);
		const updated = asString(data.updated) || null;
		const cover = asString(data.cover) || null;
		const ogImage = asString(data.og_image) || null;
		const relatedProduct = asString(data.related_product) || null;
		const explicitSlug = asString(data.slug);
		const fileSlug = fileName.replace(/\.md$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
		const slug = explicitSlug || fileSlug;

		if (!title || !description || !date) {
			throw new Error(
				`Article "${fileName}" is missing required frontmatter (title, description, date).`
			);
		}
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
			throw new Error(`Article "${fileName}" has an invalid date (expected YYYY-MM-DD).`);
		}
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
			throw new Error(
				`Article "${fileName}" has an invalid slug "${slug}" (use lowercase letters, numbers, hyphens).`
			);
		}
		if (seen.has(slug)) {
			throw new Error(`Duplicate article slug "${slug}" (${fileName}).`);
		}
		seen.add(slug);

		const html = renderMarkdown(body);
		const words = body.trim().split(/\s+/).filter(Boolean).length;
		const explicitReading = Number(asString(data.reading_time ?? data.reading_minutes));
		const readingMinutes =
			Number.isFinite(explicitReading) && explicitReading > 0
				? Math.round(explicitReading)
				: Math.max(1, Math.ceil(words / 200));
		articles.push({
			slug,
			title,
			description,
			date,
			updated,
			tags: asTags(data.tags),
			cover,
			ogImage,
			relatedProduct,
			readingMinutes,
			html,
			markdown: body.trim()
		});
	}
	return articles.sort((a, b) => {
		const byDate = new Date(b.date).getTime() - new Date(a.date).getTime();
		return byDate || a.slug.localeCompare(b.slug);
	});
}

export function getAllArticles(): ArticleSummary[] {
	return loadArticles().map(({ html: _html, markdown: _markdown, ...summary }) => summary);
}

export function getAllArticlesWithMarkdown(): Array<ArticleSummary & { markdown: string }> {
	return loadArticles().map(({ html: _html, ...rest }) => rest);
}

export function getArticle(slug: string): Article | null {
	return loadArticles().find((article) => article.slug === slug) ?? null;
}
