export type LetterSystemId = 'hebrew' | 'greek' | 'latin';

export const LETTER_SYSTEMS: { id: LetterSystemId; label: string }[] = [
	{ id: 'hebrew', label: 'Hebrew' },
	{ id: 'greek', label: 'Greek (Ionian)' },
	{ id: 'latin', label: 'Latin' }
];

export const DEFAULT_LETTER_SYSTEM: LetterSystemId = 'hebrew';

const HEBREW: Record<number, string> = {
	1: 'א', 2: 'ב', 3: 'ג', 4: 'ד', 5: 'ה', 6: 'ו', 7: 'ז', 8: 'ח', 9: 'ט',
	10: 'י', 20: 'כ', 30: 'ל', 40: 'מ', 50: 'נ', 60: 'ס', 70: 'ע', 80: 'פ', 90: 'צ',
	100: 'ק', 200: 'ר', 300: 'ש', 400: 'ת'
};

// Ionian (Milesian) numerals: the full 27-character set, including stigma (6),
// koppa (90) and sampi (900).
const GREEK_IONIAN: Record<number, string> = {
	1: 'α', 2: 'β', 3: 'γ', 4: 'δ', 5: 'ε', 6: 'ϛ', 7: 'ζ', 8: 'η', 9: 'θ',
	10: 'ι', 20: 'κ', 30: 'λ', 40: 'μ', 50: 'ν', 60: 'ξ', 70: 'ο', 80: 'π', 90: 'ϟ',
	100: 'ρ', 200: 'σ', 300: 'τ', 400: 'υ', 500: 'φ', 600: 'χ', 700: 'ψ', 800: 'ω',
	900: 'ϡ'
};

const LATIN: Record<number, string> = Object.fromEntries(
	Array.from({ length: 26 }, (_, i) => [i + 1, String.fromCharCode(65 + i)])
);

const MAPS: Record<LetterSystemId, Record<number, string>> = {
	hebrew: HEBREW,
	greek: GREEK_IONIAN,
	latin: LATIN
};

/** Letter equivalent for a number, or null when the system has no letter for it. */
export function letterForNumber(n: number, system: LetterSystemId): string | null {
	return MAPS[system]?.[n] ?? null;
}

/**
 * Numeral written as letters for any number. Single letters are used where the
 * system has a value for it; otherwise the number is composed from the largest
 * available values (e.g. 81 → פ א in Hebrew, πα in Greek). Latin has no
 * composite numerals, so > 26 returns null.
 */
export function numeralForNumber(n: number, system: LetterSystemId): string | null {
	if (!Number.isInteger(n) || n < 1) return null;
	const map = MAPS[system];
	const direct = map?.[n];
	if (direct) return direct;
	if (!map) return null;

	const values = Object.keys(map)
		.map(Number)
		.sort((a, b) => b - a);

	// Hebrew convention avoids spelling 15/16 with the divine name.
	if (system === 'hebrew' && (n === 15 || n === 16)) {
		return n === 15 ? 'טו' : 'טז';
	}

	let remaining = n;
	const parts: string[] = [];
	for (const v of values) {
		if (v > remaining) continue;
		parts.push(map[v]);
		remaining -= v;
		if (remaining === 0) break;
	}
	return remaining === 0 ? parts.join(' ') : null;
}
