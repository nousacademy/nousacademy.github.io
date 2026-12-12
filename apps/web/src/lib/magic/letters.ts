export type LetterSystemId = 'arabic' | 'hebrew' | 'greek' | 'latin';

export const LETTER_SYSTEMS: { id: LetterSystemId; label: string }[] = [
	{ id: 'arabic', label: 'Arabic numerals' },
	{ id: 'hebrew', label: 'Hebrew' },
	{ id: 'greek', label: 'Greek (Ionian)' },
	{ id: 'latin', label: 'Latin' }
];

export const DEFAULT_LETTER_SYSTEM: LetterSystemId = 'arabic';

const HEBREW: Record<number, string> = {
	1: 'א', 2: 'ב', 3: 'ג', 4: 'ד', 5: 'ה', 6: 'ו', 7: 'ז', 8: 'ח', 9: 'ט',
	10: 'י', 20: 'כ', 30: 'ל', 40: 'מ', 50: 'נ', 60: 'ס', 70: 'ע', 80: 'פ', 90: 'צ',
	100: 'ק', 200: 'ר', 300: 'ש', 400: 'ת'
};

// Ionian (Milesian) numerals: the full 27-character set, including digamma (6),
// koppa (90) and sampi (900). Upper case, matching the inscription convention.
const GREEK_IONIAN: Record<number, string> = {
	1: 'Α', 2: 'Β', 3: 'Γ', 4: 'Δ', 5: 'Ε', 6: 'Ϝ', 7: 'Ζ', 8: 'Η', 9: 'Θ',
	10: 'Ι', 20: 'Κ', 30: 'Λ', 40: 'Μ', 50: 'Ν', 60: 'Ξ', 70: 'Ο', 80: 'Π', 90: 'Ϟ',
	100: 'Ρ', 200: 'Σ', 300: 'Τ', 400: 'Υ', 500: 'Φ', 600: 'Χ', 700: 'Ψ', 800: 'Ω',
	900: 'Ϡ'
};

const LATIN: Record<number, string> = Object.fromEntries(
	Array.from({ length: 26 }, (_, i) => [i + 1, String.fromCharCode(65 + i)])
);

const MAPS: Record<Exclude<LetterSystemId, 'arabic'>, Record<number, string>> = {
	hebrew: HEBREW,
	greek: GREEK_IONIAN,
	latin: LATIN
};

/** Letter equivalent for a number, or null when the system has no letter for it. */
export function letterForNumber(n: number, system: LetterSystemId): string | null {
	if (system === 'arabic') return Number.isInteger(n) && n > 0 ? String(n) : null;
	return MAPS[system]?.[n] ?? null;
}

/**
 * Numeral written as letters for any number, or as plain decimal digits for
 * 'arabic'. Single letters are used where the system has a value for it;
 * otherwise the number is composed from the largest available values (e.g.
 * 81 → פ א in Hebrew, ΠΑ in Greek).
 */
export function numeralForNumber(n: number, system: LetterSystemId): string | null {
	if (!Number.isInteger(n) || n < 1) return null;
	if (system === 'arabic') return String(n);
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
