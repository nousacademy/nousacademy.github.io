/**
 * Readings for each magic constant, keyed by its decimal value. `sequence` is
 * the Greek Ionian numeral spelling of the constant (uppercase, our glyph set);
 * the remaining fields are the articulatory, sequence, ontological and
 * planetary analysis shown when the constant is clicked.
 */
export interface MagicConstantReading {
	sequence: string;
	trajectory: string;
	reading: string;
	pole: string;
	correspondence: string;
}

export const MAGIC_CONSTANT_READINGS: Record<number, MagicConstantReading> = {
	15: {
		sequence: 'ΙΕ',
		trajectory: 'Fine/piercing front vowel (Ι) → wider vocal opening (Ε)',
		reading: 'Narrow passage opening into broader resonance',
		pole: 'Dilating / Expanding instance — participating in the Form of the Large (to mega) via transition from constriction to expanse, without being Largeness itself.',
		correspondence:
			'Saturn (3×3, constant 15) (esoteric synthesis) — reflects an expanding/dilating participation in to mega as narrow passage opens into broader measure, without equating the sequence to Largeness itself.'
	},
	34: {
		sequence: 'ΛΔ',
		trajectory: 'Smooth/gliding (Λ) → binding/resting stop (Δ)',
		reading: 'Smooth glide settling or halting in place',
		pole: 'Arrested-motion instance — participating in the Form of Rest (stasis, cf. Sophist 254d) by terminating kinetic glide into fixed position, without being Rest itself.',
		correspondence:
			'Jupiter (4×4, constant 34) (esoteric synthesis) — mirrors an arrested-motion pole in stasis where gliding movement settles into bound limit, while remaining a particular rather than Rest itself.'
	},
	65: {
		sequence: 'ΞΕ',
		trajectory: 'Synthetic: compound release (Ξ) → open vowel (Ε)',
		reading: 'Sharp combined release opening into broad sound',
		pole: 'Compound-to-open instance — participating in the Form of the Many-to-One / Unfolding (to mega / plēthos) as a dense consonant cluster resolves into open vocal breadth, without being Breadth or Multiplicity itself.',
		correspondence:
			'Sun (6×6, constant 111) (esoteric synthesis) — corresponds to a compound-to-open unfolding into breadth/radiance, participating in to mega / plēthos without being the Form itself.'
	},
	111: {
		sequence: 'ΡΙΑ',
		trajectory: 'Vibrating/rushing (Ρ) → fine passage (Ι) → open expanse (Α)',
		reading: 'Rushing flow threading through and opening wide',
		pole: 'Kinetic-expansive instance — participating simultaneously in the Forms of Motion (kinēsis) and the Large (to mega) as directed velocity opens into uncrowded measure, without being Motion or Largeness itself.',
		correspondence:
			'Sun (6×6, constant 111) / Mars (5×5, constant 65) (esoteric synthesis) — bridges active motion (kinēsis) and open expanse (to mega), expressing directed flow/force without becoming Motion or Largeness itself.'
	},
	175: {
		sequence: 'ΡΟΕ',
		trajectory: 'Vibrating/rushing (Ρ) → rounded (Ο) → open vowel (Ε)',
		reading: 'Streaming motion rounded and released openly',
		pole: 'Bounded-flow instance — participating in the Forms of Motion (kinēsis) and the Round/Whole (to holon / strongylon) before opening into resonance, without being Motion or Wholeness itself.',
		correspondence:
			'Venus (7×7, constant 175) (esoteric synthesis) — reflects streaming motion gathered into a rounded/harmonized contour before opening out, participating in kinēsis and wholeness without being the Form itself.'
	},
	260: {
		sequence: 'ΣΞ',
		trajectory: 'Hissing/breath flow (Σ) → synthetic compound release (Ξ)',
		reading: 'Breath stream tightening into a compound discharge',
		pole: 'Concentrating / Intensifying instance — participating in the Form of the Small/Dense (to smikron / compression) as dispersed breath converges into a sharp compound point, without being Smallness or Density itself.',
		correspondence:
			'Mercury (8×8, constant 260) (esoteric synthesis) — matches a concentrating/intensifying pole in to smikron as dispersed breath sharpens into a distinct point, without being Smallness itself.'
	},
	505: {
		sequence: 'ΦΕ',
		trajectory: 'Synthetic: lip-fricative flow (Φ) → open vocal resonance (Ε)',
		reading:
			'Milesian numeral for 505 (500 + 5); phonetically, breath stream opening into steady resonance',
		pole: 'Grounded-receptive instance — participating in the Form of the Whole/Receptacle (to holon / chōra, cf. Timaeus 49a–52b) and bounded measure (505), without being Wholeness or Receptacle itself.',
		correspondence:
			'Earth (10×10, constant 505) (modern/synthetic decade extension) — matches the 10×10 magic constant 505 (ΦΕ) and synthesizes bounded receptacle/measure (to holon / chōra) as a tenfold completion beyond the classical seven-planet set, without equating the sequence to Earth or Wholeness itself.'
	},
	369: {
		sequence: 'ΤΞΘ',
		trajectory: 'Synthetic: halting stop (Τ) → compound release (Ξ) → aspirated breath (Θ)',
		reading: 'Arrested check, compound break, and breath exhalation',
		pole: 'Triadic transition instance — participating sequentially in Rest (stasis), Division/Rupture (diairesis), and Outgoing Breath/Motion (kinēsis), without being any single Form itself.',
		correspondence:
			'Moon (9×9, constant 369) (lunar assignment) — synthesizes a shifting triadic passage across stasis, diairesis, and kinēsis into mutable/cyclical phase transition without identifying any single phase with the Form itself.'
	}
};
