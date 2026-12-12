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
	1: '𐤀',
	2: '𐤁',
	3: '𐤂',
	4: '𐤃',
	5: '𐤄',
	6: '𐤅',
	7: '𐤆',
	8: '𐤇',
	9: '𐤈',
	10: '𐤉',
	20: '𐤊',
	30: '𐤋',
	40: '𐤌',
	50: '𐤍',
	60: '𐤎',
	70: '𐤏',
	80: '𐤐',
	90: '𐤑',
	100: '𐤒',
	200: '𐤓',
	300: '𐤔',
	400: '𐤕'
};

// Ionian (Milesian) numerals: the full 27-character set, including digamma (6),
// koppa (90) and sampi (900). Upper case, matching the inscription convention.
const GREEK_IONIAN: Record<number, string> = {
	1: 'Α',
	2: 'Β',
	3: 'Γ',
	4: 'Δ',
	5: 'Ε',
	6: 'Ϝ',
	7: 'Ζ',
	8: 'Η',
	9: 'Θ',
	10: 'Ι',
	20: 'Κ',
	30: 'Λ',
	40: 'Μ',
	50: 'Ν',
	60: 'Ξ',
	70: 'Ο',
	80: 'Π',
	90: 'Ϟ',
	100: 'Ρ',
	200: 'Σ',
	300: 'Τ',
	400: 'Υ',
	500: 'Φ',
	600: 'Χ',
	700: 'Ψ',
	800: 'Ω',
	900: 'Ϡ'
};

/**
 * Cratylus letter-etymology entries, keyed by the Ionian numeral glyph.
 * `mimema` is the phonetic imitation of the letter's sound (Cratylus
 * 426c–427d); `formRelation` is the provisional ontological pole it is made to
 * stand for, including where Cratylus 439a–440e / Phaedo mark its limits.
 */
export interface GreekLetterMeaning {
	name: string;
	value: number;
	mimema: string;
	formRelation: string;
}

export const GREEK_LETTER_MEANINGS: Record<string, GreekLetterMeaning> = {
	Ρ: {
		name: 'Rho',
		value: 100,
		mimema: 'Flow, motion, agitation',
		formRelation:
			'Becoming / Flux (genesis / kinesis) — the sensible stream that Cratylus 439d–440c shows cannot replace stable Forms.'
	},
	Ι: {
		name: 'Iota',
		value: 10,
		mimema: 'Subtlety, fineness penetrating all',
		formRelation:
			'Pervasion / Intelligible Penetration — subtle ordering reaching through particulars without becoming their Form.'
	},
	Φ: {
		name: 'Phi',
		value: 500,
		mimema: 'Breath, blowing, seething, agitation',
		formRelation: 'Dynamic / Pneumatic Motion — active breath/agitation in sensible processes.'
	},
	Ψ: {
		name: 'Psi',
		value: 700,
		mimema: 'Breath, blowing, seething, agitation',
		formRelation: 'Dynamic / Pneumatic Motion — active breath/agitation in sensible processes.'
	},
	Σ: {
		name: 'Sigma',
		value: 200,
		mimema: 'Breath, blowing, seething, agitation',
		formRelation: 'Dynamic / Pneumatic Motion — active breath/agitation in sensible processes.'
	},
	Ζ: {
		name: 'Zeta',
		value: 7,
		mimema:
			'Grouped with Φ, Ψ, Σ in 427a for seething/boiling/agitation (zein / seiesthai), though lacking its own separate rule.',
		formRelation:
			'Agitation / Effervescence — turbulent sensible change (kinesis), illustrating why Cratylus 439d warns against equating reality with pure flux.'
	},
	Δ: {
		name: 'Delta',
		value: 4,
		mimema: 'Binding, holding fast, rest/stasis',
		formRelation:
			'Stability / Limit (Peras) — arresting endless flux so a thing has definite character (Cratylus 439e–440a leans toward stable being).'
	},
	Τ: {
		name: 'Tau',
		value: 300,
		mimema: 'Binding, holding fast, rest/stasis',
		formRelation:
			'Stability / Limit (Peras) — arresting endless flux so a thing has definite character (Cratylus 439e–440a leans toward stable being).'
	},
	Λ: {
		name: 'Lambda',
		value: 30,
		mimema: 'Smooth gliding / liquid slip',
		formRelation: 'Continuous Transition — smooth passage between states in sensible occurrence.'
	},
	Γ: {
		name: 'Gamma',
		value: 3,
		mimema: 'Internal check stopping a glide',
		formRelation: 'Boundary / Restraint — imposing a stop/limit on an unbounded glide.'
	},
	Ν: {
		name: 'Nu',
		value: 50,
		mimema: 'Inwardness / interiority',
		formRelation:
			'Interiority / Substance-ward Turn — inward depth contrasted with outward projection.'
	},
	Α: {
		name: 'Alpha',
		value: 1,
		mimema: 'Largeness / greatness',
		formRelation:
			'Magnitude / Bigness — participating in the Form of the Large (to mega, cf. Phaedo 100b–102d) without being Largeness itself.'
	},
	Η: {
		name: 'Eta',
		value: 8,
		mimema: 'Length / elongation',
		formRelation: 'Extension / Length — linear/extended measure in sensible things.'
	},
	Ο: {
		name: 'Omicron',
		value: 70,
		mimema: 'Roundness / circularity',
		formRelation:
			'Circularity / Totality — sensible roundness/wholeness (echoing Timaeus spherical order in later Platonic synthesis).'
	},
	Β: {
		name: 'Beta',
		value: 2,
		mimema:
			'Unassigned in 426c–427d; bilabial stop/plosive used in words like bainein ("to step/go") in broader etymological play rather than given an elementary-sound rule.',
		formRelation:
			'Locomotion / Progression — stepping or moving from state to state in sensible becoming, distinct from the unchanging Form of Motion/Rest.'
	},
	Ε: {
		name: 'Epsilon (Delphic E)',
		value: 5,
		mimema:
			'Omitted as an elementary sound in Cratylus 426c–427d, but famously paired in sacred temple tradition with the Delphic E (De E apud Delphos), read as ei ("thou art") in address to Apollo.',
		formRelation:
			'Eternal Being (To On) vs. Becoming — In Plutarch\'s Platonic reading, ei ("thou art") marks unchanging, eternal existence in contrast to transient becoming (genesis) and shifting appearances.'
	},
	Θ: {
		name: 'Theta',
		value: 9,
		mimema:
			'Unassigned in 426c–427d; aspirated dental sometimes linked in later/etymological riffs to theion ("divine") or thein ("run"), though not in Socrates\'s elementary list.',
		formRelation:
			'Divine / Noetic Order (Aspired to, Not Exhausted by Sound) — points toward intelligible/divine order (to theion) beyond phonetic imitation.'
	},
	Κ: {
		name: 'Kappa',
		value: 20,
		mimema:
			"Unassigned in 426c–427d; hard velar stop (analogous to Γ/γ's check, though Socrates assigns the stopping role to Γ/γ and binding to Δ/Τ).",
		formRelation:
			'Crisp Articulation / Cut — sharp demarcation in speech/analysis (diairesis in Platonic method), subordinate to grasping the Form itself.'
	},
	Μ: {
		name: 'Mu',
		value: 40,
		mimema:
			'Unassigned in 426c–427d (Socrates uses Ν/ν for inwardness rather than Μ/μ, though Μ/μ is labial/nasal).',
		formRelation:
			'Recollection / Interiority — inward turn (anamnesis / inner awareness), though Cratylus insists Forms are known directly rather than via letters.'
	},
	Ξ: {
		name: 'Xi',
		value: 60,
		mimema:
			'Unassigned in 426c–427d; double consonant (k+s) combining a stop and sibilant friction.',
		formRelation:
			'Composite / Hybrid — exemplifies a compound sign (suntheton) whose parts must be distinguished rather than treated as a single Form.'
	},
	Π: {
		name: 'Pi',
		value: 80,
		mimema:
			'Unassigned in 426c–427d; bilabial stop found in words of fullness/going (pan, poreuesthai) in wordplay, not a primary stoicheion rule.',
		formRelation:
			'Allness / Totality (To Pan) — sensible completeness/multiplicity, distinct from the Form of Unity or the Good.'
	},
	Υ: {
		name: 'Upsilon',
		value: 400,
		mimema: 'Unassigned in 426c–427d; close/rounded front vowel in classical Attic/Ionian.',
		formRelation:
			'Intermediate / Borderline Quality — a reminder that acoustic/phonetic features are conventional/mimetic vehicles, not metaphysical essences.'
	},
	Χ: {
		name: 'Chi',
		value: 600,
		mimema: 'Unassigned in 426c–427d; aspirated velar fricative/stop in classical Greek.',
		formRelation:
			'Aspiration / Breath-Burst — sensible breath/impulse, never identical to the intelligible Form it may help designate.'
	},
	Ω: {
		name: 'Omega',
		value: 800,
		mimema:
			'Unassigned in 426c–427d (long o, whereas Socrates picks Ο/ο for roundness and Η/η for length).',
		formRelation:
			'Completion / Bound — long-vowel closure in the alphabet, yet Cratylus 440c–e closes by turning away from names to the Forms themselves.'
	}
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
 * 81 → 𐤐𐤀 in Phoenician, ΠΑ in Greek).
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
	return remaining === 0 ? parts.join('') : null;
}
