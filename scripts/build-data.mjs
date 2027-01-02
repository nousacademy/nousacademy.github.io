#!/usr/bin/env node
/**
 * Validates /data, regenerates sign combined meanings from the shared
 * composition rule, and (with --export) copies the public JSON files into the
 * built static site at /api/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { composeSignMeaning } from './data-compose.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');
const dataDir = path.join(repoRoot, 'data');

function fail(message) {
	console.error(`data: ${message}`);
	process.exit(1);
}

function readJson(name) {
	const file = path.join(dataDir, name);
	try {
		return JSON.parse(fs.readFileSync(file, 'utf8'));
	} catch (error) {
		fail(`could not read ${file}: ${error.message}`);
	}
}

const lettersDoc = readJson('letters.json');
const signsDoc = readJson('signs.json');
const squaresDoc = readJson('squares.json');

/* Validate letters */
const letters = lettersDoc.letters;
if (!Array.isArray(letters) || letters.length !== 24) {
	fail('letters.json must contain exactly 24 letters');
}
const lettersByGlyph = new Map();
for (const letter of letters) {
	for (const key of ['glyph', 'name', 'transliteration', 'number_value', 'element_or_quality', 'working_definition', 'notes']) {
		if (!(key in letter)) fail(`letter record missing ${key}: ${JSON.stringify(letter)}`);
	}
	if (!('cratylus_gloss' in letter) || !('cratylus_citation' in letter)) {
		fail(`letter ${letter.glyph} must carry cratylus_gloss and cratylus_citation fields`);
	}
	if (!letter.cratylus_gloss && !letter.working_definition) {
		fail(`unassigned letter ${letter.glyph} needs a working_definition for discussion`);
	}
	if (lettersByGlyph.has(letter.glyph)) fail(`duplicate letter glyph ${letter.glyph}`);
	lettersByGlyph.set(letter.glyph, letter);
}

/* Regenerate combined meanings */
const signs = signsDoc.signs;
if (!Array.isArray(signs) || signs.length !== 12) fail('signs.json must contain exactly 12 signs');
let signsChanged = false;
signs.forEach((sign, expectedIndex) => {
	if (sign.index !== expectedIndex) fail(`sign ${sign.sign} has index ${sign.index}, expected ${expectedIndex}`);
	if (!Array.isArray(sign.wedge_phrase_lines) || sign.wedge_phrase_lines.length === 0) {
		fail(`sign ${sign.sign} is missing wedge_phrase_lines`);
	}
	if (!/^\d+:\d+$/.test(sign.qumran_light_ratio ?? '')) {
		fail(`sign ${sign.sign} has an invalid qumran_light_ratio`);
	}
	const composed = composeSignMeaning(sign, lettersByGlyph);
	if (sign.combined_meaning !== composed) {
		sign.combined_meaning = composed;
		signsChanged = true;
	}
});
if (signsChanged) {
	fs.writeFileSync(path.join(dataDir, 'signs.json'), `${JSON.stringify(signsDoc, null, 2)}\n`);
	console.log('data: updated combined_meaning in signs.json');
}

/* Validate squares */
const squares = squaresDoc.squares;
if (!Array.isArray(squares) || squares.length !== 8) fail('squares.json must contain orders 3 to 10');
squares.forEach((square, i) => {
	const order = i + 3;
	if (square.order !== order) fail(`squares.json expected order ${order}, got ${square.order}`);
	const { grid, magic_constant, total } = square;
	if (!Array.isArray(grid) || grid.length !== order || grid.some((row) => row.length !== order)) {
		fail(`square ${order} has an invalid grid shape`);
	}
	const flat = grid.flat();
	const expected = Array.from({ length: order * order }, (_, n) => n + 1);
	if ([...flat].sort((a, b) => a - b).join(',') !== expected.join(',')) {
		fail(`square ${order} is not a normal magic square (1..${order * order})`);
	}
	const expectedConstant = (order * (order * order + 1)) / 2;
	if (magic_constant !== expectedConstant) fail(`square ${order} has wrong magic_constant`);
	const expectedTotal = (order * order * (order * order + 1)) / 2;
	if (total !== expectedTotal) fail(`square ${order} has wrong total`);
	if (!square.planetary_ruler) fail(`square ${order} is missing planetary_ruler`);
	if (!square.letter_mapping || Object.keys(square.letter_mapping).length !== order * order) {
		fail(`square ${order} is missing its letter_mapping`);
	}
});

function writeApiFiles(apiDir) {
	fs.mkdirSync(apiDir, { recursive: true });
	for (const name of ['letters.json', 'signs.json', 'squares.json']) {
		fs.copyFileSync(path.join(dataDir, name), path.join(apiDir, name));
	}
	const index = {
		name: 'Nous Academy Public Data',
		version: '1.0.0',
		description:
			'Static JSON datasets for the Thema Greek letter wheel, zodiac signs, and magic squares.',
		license: 'CC BY 4.0',
		license_url: 'https://creativecommons.org/licenses/by/4.0/',
		source: 'https://github.com/nousacademy/nousacademy.github.io/tree/master/data',
		discussions: 'https://github.com/nousacademy/nousacademy.github.io/discussions',
		base_url: 'https://nousacademy.github.io',
		endpoints: {
			letters: '/api/letters.json',
			signs: '/api/signs.json',
			squares: '/api/squares.json',
			index: '/api/index.json'
		}
	};
	fs.writeFileSync(path.join(apiDir, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);
}

if (process.argv.includes('--stage')) {
	// Stage before Vite prerender so links to /api/*.json resolve and the static
	// assets are copied into build/api by the build. The staged copy is ignored.
	const stageDir = path.join(repoRoot, 'apps', 'web', 'static', 'api');
	writeApiFiles(stageDir);
	console.log(`data: staged static API in ${stageDir}`);
}

if (process.argv.includes('--export')) {
	const apiDir = path.join(repoRoot, 'apps', 'web', 'build', 'api');
	if (!fs.existsSync(path.dirname(apiDir))) {
		fail('apps/web/build does not exist; run vite build before exporting the static JSON API');
	}
	writeApiFiles(apiDir);
	console.log(`data: exported static API to ${apiDir}`);
}
