import lettersJson from '$data/letters.json';
import signsJson from '$data/signs.json';
import squaresJson from '$data/squares.json';

export type PublicLetter = {
	glyph: string;
	name: string;
	transliteration: string;
	number_value: number;
	cratylus_gloss: string | null;
	cratylus_citation: string | null;
	working_definition: string;
	element_or_quality: string;
	notes: string;
};

export type PublicSign = {
	index: number;
	sign: string;
	glyph: string;
	greek_letter_pair: string;
	wedge_phrase: string;
	wedge_phrase_lines: string[];
	ruling_planet: string;
	ruling_planet_key: string;
	element: 'Fire' | 'Earth' | 'Air' | 'Water';
	body_region: string;
	body_atlas_view: string;
	body_atlas_path: string;
	qumran_light_ratio: string;
	combined_meaning: string;
};

export type PublicSquare = {
	order: number;
	planetary_ruler: string;
	grid: number[][];
	magic_constant: number;
	total: number;
	letter_mapping: Record<string, string>;
};

export const PUBLIC_LETTERS = lettersJson.letters as PublicLetter[];
export const PUBLIC_SIGNS = signsJson.signs as PublicSign[];
export const PUBLIC_SQUARES = squaresJson.squares as PublicSquare[];

export const PUBLIC_DATA_VERSION = lettersJson.schema_version;
export const PUBLIC_DATA_LICENSE = lettersJson.license;

export const PUBLIC_LETTER_BY_GLYPH = new Map<string, PublicLetter>(
	PUBLIC_LETTERS.map((letter) => [letter.glyph, letter])
);

export const PUBLIC_SQUARE_BY_ORDER = new Map<number, PublicSquare>(
	PUBLIC_SQUARES.map((square) => [square.order, square])
);

export function lettersForSign(sign: PublicSign): [PublicLetter, PublicLetter] {
	const glyphs = Array.from(sign.greek_letter_pair);
	const first = PUBLIC_LETTER_BY_GLYPH.get(glyphs[0] ?? '');
	const second = PUBLIC_LETTER_BY_GLYPH.get(glyphs[1] ?? '');
	if (!first || !second) {
		throw new Error(`Sign ${sign.sign} has an unknown Greek letter pair`);
	}
	return [first, second];
}
