// Lightweight reading-time map for the admin dashboard. Kept separate from
// lib/articles.ts so the dashboard bundle does not pull in marked/KaTeX.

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

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!match) return { data: {}, body: raw };
	const data: Record<string, string> = {};
	for (const rawLine of match[1].split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line || line.startsWith('#')) continue;
		const colon = rawLine.indexOf(':');
		if (colon === -1) continue;
		data[rawLine.slice(0, colon).trim()] = rawLine.slice(colon + 1).trim();
	}
	return { data, body: match[2] };
}

function buildReadingMap(): Record<string, number> {
	const map: Record<string, number> = {};
	for (const [filePath, raw] of Object.entries(rawFiles)) {
		const fileName = filePath.split('/').pop() ?? '';
		if (fileName.startsWith('_') || fileName.toLowerCase() === 'readme.md') continue;
		const { data, body } = parseFrontmatter(raw);
		if (data.draft === 'true') continue;
		const explicitSlug = unquote(data.slug ?? '');
		const fileSlug = fileName.replace(/\.md$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
		const slug = explicitSlug || fileSlug;
		if (!slug) continue;
		const explicitMinutes = Number(
			unquote(data.reading_time ?? data.reading_minutes ?? data.readingTime ?? '')
		);
		const words = body.trim().split(/\s+/).filter(Boolean).length;
		const computedMinutes = Math.max(1, Math.ceil(words / 200));
		map[slug] =
			Number.isFinite(explicitMinutes) && explicitMinutes > 0
				? Math.round(explicitMinutes)
				: computedMinutes;
	}
	return map;
}

const READING_MINUTES_BY_SLUG = buildReadingMap();

/** Estimated reading minutes for a `/articles/<slug>` path, if it is an article. */
export function readingMinutesForArticlePath(path: string): number | null {
	const match = /^\/articles\/([^/?#]+)\/?$/.exec(path);
	if (!match) return null;
	try {
		const slug = decodeURIComponent(match[1]);
		return READING_MINUTES_BY_SLUG[slug] ?? null;
	} catch {
		return READING_MINUTES_BY_SLUG[match[1]] ?? null;
	}
}
