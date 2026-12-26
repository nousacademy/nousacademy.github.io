#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs';
import { argv } from 'node:process';

const ROOT = process.cwd();
const ARTICLES_DIR = `${ROOT}/apps/web/src/content/articles`;
const STATIC_DIR = `${ROOT}/apps/web/static`;

function fail(message) {
	console.log(`✗ ${message}`);
	process.exitCode = 1;
}
function warn(message) {
	console.log(`! ${message}`);
}
function ok(message) {
	console.log(`✓ ${message}`);
}

function parseFrontmatter(raw) {
	if (!raw.startsWith('---')) return { data: {}, body: raw };
	const end = raw.indexOf('\n---', 3);
	if (end === -1) return { data: {}, body: raw };
	const fm = raw.slice(3, end).replace(/^\r?\n/, '');
	const body = raw.slice(end + 4).replace(/^\r?\n/, '');
	const data = {};
	for (const line of fm.split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const colon = trimmed.indexOf(':');
		if (colon === -1) continue;
		const key = trimmed.slice(0, colon).trim();
		let value = trimmed.slice(colon + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		data[key] = value;
	}
	return { data, body };
}

function imageDimensions(file) {
	const buf = readFileSync(file);
	if (buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
		return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
	}
	if (buf[0] === 0xff && buf[1] === 0xd8) {
		let offset = 2;
		while (offset + 9 < buf.length) {
			if (buf[offset] !== 0xff) {
				offset++;
				continue;
			}
			const marker = buf[offset + 1];
			const length = buf.readUInt16BE(offset + 2);
			if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
				return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
			}
			offset += 2 + length;
		}
	}
	if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
		const chunk = buf.toString('ascii', 12, 16);
		if (chunk === 'VP8X') {
			const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
			const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
			return { width, height };
		}
		if (chunk === 'VP8 ' && buf.length >= 30) {
			const width = (buf[26] | (buf[27] << 8)) & 0x3fff;
			const height = (buf[28] | (buf[29] << 8)) & 0x3fff;
			return { width, height };
		}
		if (chunk === 'VP8L' && buf.length >= 25) {
			const bits = buf.readUInt32LE(21);
			const width = (bits & 0x3fff) + 1;
			const height = ((bits >> 14) & 0x3fff) + 1;
			return { width, height };
		}
	}
	return null;
}

function checkImage(articleFile, label, path, { requireOg = false, warnDimensions = true } = {}) {
	if (!path) return;
	if (!path.startsWith('/')) {
		fail(`${label}: "${path}" must be an absolute static path starting with "/"`);
		return;
	}
	const file = `${STATIC_DIR}${path}`;
	if (!existsSync(file)) {
		fail(`${label}: file not found for "${path}" (${file})`);
		return;
	}
	const dims = imageDimensions(file);
	if (!dims) {
		warn(`${label}: could not read dimensions for ${path}; expected ${requireOg ? '1200×630' : 'a valid image'}`);
		return;
	}
	if (requireOg) {
		if (dims.width !== 1200 || dims.height !== 630) {
			fail(`${label}: ${path} is ${dims.width}×${dims.height}; social previews need 1200×630`);
		} else {
			ok(`${label}: ${path} is 1200×630`);
		}
	} else if (warnDimensions && (dims.width !== 1200 || dims.height !== 630)) {
		warn(`${label}: ${path} is ${dims.width}×${dims.height} — fine for display, but add a 1200×630 og_image for social previews`);
	}
}

const files = argv.slice(2);
const targets = files.length
	? files
	: (await import('node:fs')).readdirSync(ARTICLES_DIR)
			.filter((name) => name.endsWith('.md') && !name.startsWith('_'))
			.map((name) => `${ARTICLES_DIR}/${name}`);

if (!targets.length) {
	fail('No article files provided or found.');
}

const seenSlugs = new Map();
// SITE_UPDATED is injected from the Vite build date (today, UTC).
const siteUpdated = new Date().toISOString().slice(0, 10);

for (const rawPath of targets) {
	const file = rawPath.startsWith('/') ? rawPath : `${ROOT}/${rawPath}`;
	if (!existsSync(file)) {
		fail(`${rawPath}: not found`);
		continue;
	}
	if (!statSync(file).isFile()) continue;
	const raw = readFileSync(file, 'utf8');
	const { data, body } = parseFrontmatter(raw);
	const name = file.split('/').pop();
	const isTemplate = name.startsWith('_');
	if (isTemplate) continue;

	console.log(`\n${name}`);
	const title = (data.title ?? '').trim();
	const description = (data.description ?? '').trim();
	const date = (data.date ?? '').trim();
	const slug =
		(data.slug ?? '').trim() || name.replace(/\.md$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');

	if (data.draft === 'true') {
		ok('draft — skipping publish checks');
		continue;
	}
	if (!title) fail('title is required');
	if (!description) fail('description is required');
	if (!date) fail('date is required');
	if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(`date "${date}" must be YYYY-MM-DD`);
	if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
		fail(`slug "${slug}" must use lowercase letters, numbers, and hyphens`);
	}
	if (seenSlugs.has(slug)) fail(`duplicate slug "${slug}" (also in ${seenSlugs.get(slug)})`);
	else seenSlugs.set(slug, name);

	if (description) {
		if (description.length < 110) {
			warn(`description is ${description.length} chars — aim for 110–155 for fuller search snippets`);
		} else if (description.length > 160) {
			fail(`description is ${description.length} chars — keep it 110–160 so it isn't truncated`);
		} else {
			ok(`description length: ${description.length} chars`);
		}
		if (!/[.!?]$/.test(description)) {
			warn('description does not end with sentence punctuation; check it is not cut off mid-sentence');
		}
	}

	if (/^#\s+/m.test(body)) {
		fail('body contains a Markdown H1 ("# ..."); the article page renders the title as the only H1');
	} else {
		ok('no duplicate H1 in body');
	}

	const localImages = [...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)]
		.map((m) => m[1].trim().split(/\s+/)[0])
		.filter((src) => !/^https?:\/\//i.test(src));
	for (const src of localImages) {
		if (!src.startsWith('/')) fail(`image "${src}" must use an absolute static path (/img/...)`);
		else if (!existsSync(`${STATIC_DIR}${src}`)) fail(`image not found: ${src}`);
	}

	const cover = (data.cover ?? '').trim();
	const ogImage = (data.og_image ?? '').trim();
	if (cover) checkImage(name, 'cover', cover, { warnDimensions: false });
	if (ogImage) {
		checkImage(name, 'og_image', ogImage, { requireOg: true });
	} else if (cover) {
		// cover without a dedicated OG image: verify its dimensions so the social preview isn't distorted
		const fileCover = `${STATIC_DIR}${cover}`;
		if (existsSync(fileCover)) {
			const dims = imageDimensions(fileCover);
			if (dims && (dims.width !== 1200 || dims.height !== 630)) {
				warn(`no og_image set and cover is ${dims.width}×${dims.height} — add a 1200×630 og_image`);
			}
		}
	} else if (existsSync(`${STATIC_DIR}/img/preview/home.jpg`)) {
		const dims = imageDimensions(`${STATIC_DIR}/img/preview/home.jpg`);
		if (dims && (dims.width !== 1200 || dims.height !== 630)) {
			fail(`default OG image /img/preview/home.jpg is ${dims.width}×${dims.height}, expected 1200×630`);
		}
	}

	if (data.related_product) {
		ok(`related_product: ${data.related_product} (verify it exists in the store API at build time)`);
	}

	const internalLinks = [...body.matchAll(/\]\(((?:https?:\/\/nousacademy\.github\.io)?\/(?:human-body(?:\/(?:front|back|head|subtle))?|magic(?:-squares|\/squares)|articles|store)[^)]*)\)/g)];
	if (!internalLinks.length) {
		warn('no internal links to /human-body, /human-body/front|back|head|subtle, /magic/squares, /articles, or /store');
	}

	if (date && date > siteUpdated) {
		warn(`article date ${date} is in the future relative to today (${siteUpdated})`);
	}
}

console.log('\nDone. Run `cd apps/web && npm run check && npm run build` and verify the built article HTML.');
