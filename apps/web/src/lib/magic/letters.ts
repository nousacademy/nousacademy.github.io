export type LetterSystemId = 'arabic' | 'phoenician' | 'greek' | 'latin';

export const LETTER_SYSTEMS: { id: LetterSystemId; label: string }[] = [
	{ id: 'arabic', label: 'Arabic numerals' },
	{ id: 'phoenician', label: 'Phoenician (Proto-Canaanite)' },
	{ id: 'greek', label: 'Greek (Ionian)' },
	{ id: 'latin', label: 'Latin' }
];

export const DEFAULT_LETTER_SYSTEM: LetterSystemId = 'arabic';

// Unicode has no Proto-Canaanite block, so the letters are the Phoenician
// characters (U+10900–U+10915) that descend from it, carrying the same
// gematria values: 1–9, the tens 10–90 and the hundreds 100–400.
const PHOENICIAN: Record<number, string> = {
	1: '𐤀', 2: '𐤁', 3: '𐤂', 4: '𐤃', 5: '𐤄', 6: '𐤅', 7: '𐤆', 8: '𐤇', 9: '𐤈',
	10: '𐤉', 20: '𐤊', 30: '𐤋', 40: '𐤌', 50: '𐤍', 60: '𐤎', 70: '𐤏', 80: '𐤐', 90: '𐤑',
	100: '𐤒', 200: '𐤓', 300: '𐤔', 400: '𐤕'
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
	phoenician: PHOENICIAN,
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
 * 81 → 𐤐 𐤀 in Phoenician, ΠΑ in Greek).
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
