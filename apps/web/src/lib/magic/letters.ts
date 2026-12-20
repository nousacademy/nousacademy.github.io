export type LetterSystemId = 'arabic' | 'proto-sianitic' | 'greek';

export const LETTER_SYSTEMS: { id: LetterSystemId; label: string }[] = [
	{ id: 'arabic', label: 'Arabic numerals' },
	{ id: 'proto-sianitic', label: 'Proto-Canaanite' },
	{ id: 'greek', label: 'Greek (Ionian)' }
];

export const DEFAULT_LETTER_SYSTEM: LetterSystemId = 'arabic';

// Unicode has no Proto-Canaanite block, so the letters use the codepoints
// (U+10900–U+10915) conventionally used for the script, carrying the same
// gematria values: 1–9, the tens 10–90 and the hundreds 100–400.
const PROTO_CANAANITE: Record<number, string> = {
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

/**
 * Proto-Canaanite letter lore for the glyphs. Each entry keeps the
 * acrophonic sign, the Mother/Double/Simple group and elemental correlate, and
 * splits the Cratylus-style correlate into `mimema` (sound/quality) and
 * `formRelation` (ontological pole).
 */
export interface ProtoCanaaniteLetterMeaning {
	name: string;
	value: number;
	acrophonic: string;
	group: 'Mother' | 'Double' | 'Simple';
	element: string;
	mimema: string;
	formRelation: string;
}

export const PROTO_CANAANITE_LETTER_MEANINGS: Record<string, ProtoCanaaniteLetterMeaning> = {
	'𐤀': {
		name: 'Aleph',
		value: 1,
		acrophonic: 'Ox',
		group: 'Mother',
		element: 'Breath / Air (glottal onset)',
		mimema: 'Primary Initiation',
		formRelation:
			'Silent closure and release of breath at the glottis; points toward Origin (Arche) prior to sensible differentiation.'
	},
	'𐤁': {
		name: 'Beth',
		value: 2,
		acrophonic: 'House',
		group: 'Double',
		element: 'Earth / Enclosure (bilabial stop)',
		mimema: 'Containment / Chamber',
		formRelation: 'Lips seal around breath; Receptacle / Interiority holding determinate being.'
	},
	'𐤂': {
		name: 'Gimel',
		value: 3,
		acrophonic: 'Camel',
		group: 'Double',
		element: 'Earth / Check (velar stop)',
		mimema: 'Internal Arch / Check',
		formRelation:
			'Back of tongue checks airflow; Mediation / Bridge checking pure flow into structured movement.'
	},
	'𐤃': {
		name: 'Daleth',
		value: 4,
		acrophonic: 'Door',
		group: 'Double',
		element: 'Earth / Threshold (dental-alveolar stop)',
		mimema: 'Threshold / Arrest & Opening',
		formRelation:
			'Tongue-tip acts as a hinged barrier; Determination / Threshold dividing inside from outside.'
	},
	'𐤄': {
		name: 'He',
		value: 5,
		acrophonic: 'Window / Jubilee',
		group: 'Simple',
		element: 'Air / Breath (glottal fricative)',
		mimema: 'Open Exhalation / Passage',
		formRelation:
			'Unobstructed breath passing through; Aperture / Participation letting intelligible light or air pass into becoming.'
	},
	'𐤅': {
		name: 'Waw',
		value: 6,
		acrophonic: 'Hook / Peg',
		group: 'Simple',
		element: 'Air / Glide (labio-velar glide)',
		mimema: 'Linkage / Continuous Glide',
		formRelation:
			'Smooth lip-rounding joining sound; Relation / Copula binding parts into a sequence.'
	},
	'𐤆': {
		name: 'Zayin',
		value: 7,
		acrophonic: 'Weapon / Blade',
		group: 'Simple',
		element: 'Fire / Friction (voiced alveolar sibilant)',
		mimema: 'Incisive Vibration / Agitation',
		formRelation:
			'Vibrating air along a narrow edge; Active Division / Strife differentiating one thing from another.'
	},
	'𐤇': {
		name: 'Heth',
		value: 8,
		acrophonic: 'Fence / Wall',
		group: 'Simple',
		element: 'Air / Enclosure (pharyngeal fricative)',
		mimema: 'Bounded Breath / Enclosure',
		formRelation:
			'Breath pressed against a narrow throat passage; Limit / Boundary (Peras) containing indeterminate flow.'
	},
	'𐤈': {
		name: 'Teth',
		value: 9,
		acrophonic: 'Wheel / Coiled',
		group: 'Simple',
		element: 'Earth / Torsion (emphatic dental stop)',
		mimema: 'Compressed Torsion / Coiled Force',
		formRelation:
			'Dense, inward-curved stoppage; Tension / Self-Contained Whole holding stability against flux.'
	},
	'𐤉': {
		name: 'Yodh',
		value: 10,
		acrophonic: 'Hand / Arm',
		group: 'Simple',
		element: 'Air / Channel (palatal approximant)',
		mimema: 'Fine Penetration / Pointed Reach',
		formRelation:
			'Narrow, high tongue channel; Intelligible Ordering reaching delicately into particulars.'
	},
	'𐤊': {
		name: 'Kaph',
		value: 20,
		acrophonic: 'Open Palm',
		group: 'Double',
		element: 'Air / Release (velar stop)',
		mimema: 'Concave Release / Grasp',
		formRelation:
			'Curved back-palate closure and release; Comprehension / Receptivity grasping a form cleanly.'
	},
	'𐤋': {
		name: 'Lamedh',
		value: 30,
		acrophonic: 'Ox-goad',
		group: 'Simple',
		element: 'Water / Lateral Flow (alveolar lateral approximant)',
		mimema: 'Guided Slip / Lateral Flow',
		formRelation:
			'Air gliding around a central point; Direction / Measure guiding motion without halting it.'
	},
	'𐤌': {
		name: 'Mem',
		value: 40,
		acrophonic: 'Water',
		group: 'Mother',
		element: 'Water / Fluid Flow (bilabial nasal)',
		mimema: 'Submerged Undulation / Continuous Hum',
		formRelation:
			'Unbroken nasal resonance behind closed lips; Flux / Material Substrate in fluid movement.'
	},
	'𐤍': {
		name: 'Nun',
		value: 50,
		acrophonic: 'Fish / Serpent',
		group: 'Simple',
		element: 'Water / Inward Current (alveolar nasal)',
		mimema: 'Inward Turn / Sinuous Continuity',
		formRelation:
			'Tongue-tip seals forward while resonance turns inward; Immanence / Hidden Continuity moving beneath the surface.'
	},
	'𐤎': {
		name: 'Samekh',
		value: 60,
		acrophonic: 'Prop / Support',
		group: 'Simple',
		element: 'Air / Sustained Stream (alveolar sibilant)',
		mimema: 'Sustained Axial Friction / Bracing',
		formRelation:
			'Steady, held pneumatic stream; Structural Support / Steadiness maintaining tension over time.'
	},
	'𐤏': {
		name: 'Ayin',
		value: 70,
		acrophonic: 'Eye',
		group: 'Simple',
		element: 'Fire / Inner Sight (pharyngeal fricative/stop)',
		mimema: 'Deep Interior Resonance / Perception',
		formRelation:
			'Inward-rooted vibration; Insight / Intelligible Vision beyond outward surface appearance.'
	},
	'𐤐': {
		name: 'Pe',
		value: 80,
		acrophonic: 'Mouth',
		group: 'Double',
		element: 'Air / Outburst (bilabial stop)',
		mimema: 'Utterance / Outward Projection',
		formRelation:
			'Lips part with a sharp outward breath burst; Expression / Manifestation from interior to outer appearance.'
	},
	'𐤑': {
		name: 'Tsade',
		value: 90,
		acrophonic: 'Fishhook / Side',
		group: 'Simple',
		element: 'Fire / Sharp Edge (emphatic sibilant/affricate)',
		mimema: 'Catch & Drag / Sharp Hook',
		formRelation:
			'Sudden arrest hooked into friction; Articulated Cut (Diairesis) isolating a distinct part.'
	},
	'𐤒': {
		name: 'Qoph',
		value: 100,
		acrophonic: 'Back of Head / Needle-eye',
		group: 'Simple',
		element: 'Earth / Rear Anchor (uvular stop)',
		mimema: 'Deep Rear Pivot / Narrow Aperture',
		formRelation:
			'Deepest rear-tongue closure; Transcendent Limit / Axis anchoring articulation at its rear bound.'
	},
	'𐤓': {
		name: 'Resh',
		value: 200,
		acrophonic: 'Head',
		group: 'Double',
		element: 'Fire / Agitation (alveolar trill/tap)',
		mimema: 'Rapid Agitation / Impulse',
		formRelation:
			'Rapid vibration of the tongue-tip; Dynamic Motion (Kinesis) at the leading edge of becoming.'
	},
	'𐤔': {
		name: 'Shin',
		value: 300,
		acrophonic: 'Tooth',
		group: 'Mother',
		element: 'Fire / Radiant Heat (palato-alveolar sibilant)',
		mimema: 'Dispersion / Radiant Friction',
		formRelation:
			'Wide rushing breath dispersed across teeth/palate; Diffusive Energy / Sensible Fire radiating outward.'
	},
	'𐤕': {
		name: 'Taw',
		value: 400,
		acrophonic: 'Mark / Cross',
		group: 'Double',
		element: 'Earth / Final Seal (dental stop)',
		mimema: 'Final Seal / Fixed Limit',
		formRelation:
			'Crisp final tongue-tip closure terminating breath; Completion / Invariant Mark fixing identity against flux.'
	}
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
	/** Glyph origin / articulatory note, when one is recorded. */
	glyphNote?: string;
	/** Elemental correspondence shown as a modal label. */
	element?: 'earth' | 'water' | 'air' | 'fire';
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
		element: 'air',
		mimema:
			'Grouped with Φ, Ψ, Σ in 427a for seething/boiling/agitation (zein / seiesthai), though lacking its own separate rule.',
		formRelation:
			'Agitation / Effervescence — turbulent sensible change (kinesis), illustrating why Cratylus 439d warns against equating reality with pure flux.'
	},
	Δ: {
		name: 'Delta',
		value: 4,
		element: 'water',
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
		element: 'air',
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
		element: 'fire',
		mimema: 'Largeness / greatness',
		formRelation:
			'Magnitude / Bigness — participating in the Form of the Large (to mega, cf. Phaedo 100b–102d) without being Largeness itself.'
	},
	Η: {
		name: 'Eta',
		value: 8,
		element: 'water',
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
		element: 'earth',
		mimema:
			'Unassigned in 426c–427d; bilabial stop/plosive used in words like bainein ("to step/go") in broader etymological play rather than given an elementary-sound rule.',
		formRelation:
			'Locomotion / Progression — stepping or moving from state to state in sensible becoming, distinct from the unchanging Form of Motion/Rest.'
	},
	Ε: {
		name: 'Epsilon (Delphic E)',
		value: 5,
		element: 'fire',
		mimema:
			'Omitted as an elementary sound in Cratylus 426c–427d, but famously paired in sacred temple tradition with the Delphic E (De E apud Delphos), read as ei ("thou art") in address to Apollo.',
		formRelation:
			'Eternal Being (To On) vs. Becoming — In Plutarch\'s Platonic reading, ei ("thou art") marks unchanging, eternal existence in contrast to transient becoming (genesis) and shifting appearances.'
	},
	Θ: {
		name: 'Theta',
		value: 9,
		element: 'fire',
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
	},
	Ϝ: {
		name: 'Digamma',
		value: 6,
		element: 'earth',
		glyphNote:
			'Ϝ / ϝ — from Proto-Canaanite 𐤅 Waw (archaic /w/); lip-rounded voiced glide (Cratylus 426c–427d articulatory method; unattested by name in Cratylus).',
		mimema: 'Structural linking / spanning across elements rather than magnitude itself.',
		formRelation:
			'Relational/connective instance participating in to mega (Phaedo 100b–102d) without being Largeness itself.'
	}
};

const MAPS: Record<Exclude<LetterSystemId, 'arabic'>, Record<number, string>> = {
	'proto-sianitic': PROTO_CANAANITE,
	greek: GREEK_IONIAN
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
 * 81 → 𐤐𐤀 in Proto-Canaanite, ΠΑ in Greek).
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
