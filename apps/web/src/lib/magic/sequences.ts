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

/** Readings for the Γ×Γ (3×3) square, one entry per numeral it contains. */
export interface GridReading {
	symbol: string;
	value: number;
	role: string;
	trajectory: string;
	structural: string;
	pole: string;
	correspondence: string;
	validation: string;
}

export const GAMMA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Γ',
		value: 3,
		role: 'grid order',
		trajectory: 'Velar stop (Γ) → open vowel (Α in gamma / base consonant onset)',
		structural:
			'Side length / Triadic axis (3 cells per row, column, and diagonal; first odd prime dimension).',
		pole: 'Triadic-limit instance — participating in the Form of Oddness/Limit (peras, cf. Philebus 23c–26d) by bounding each line to three discrete positions, without being Limit itself.',
		correspondence:
			'Saturn (3×3 matrix frame) (esoteric synthesis) — establishes the three-fold boundary (peras) of the 3×3 container, functioning as a limiting grid parameter rather than Limit itself.',
		validation:
			'Kronos / Hecate (Saturnian & triadic assignment) — Strong thematic fit (with syncretic caveat): Kronos aligns with structural boundary (peras), while Hecate (trimorphos / crossroads) reflects triadic division (3), though peras is a Platonic/Pythagorean metaphysical principle rather than a deity.'
	},
	{
		symbol: 'Ε',
		value: 5,
		role: 'center cell',
		trajectory: 'Mid-front open vowel (Ε, uncrowded vocal aperture)',
		structural:
			'Central pivot (row 1, col 1); shared intersection of 4 lines (middle row, middle column, both diagonals) and mean of every line (15 / 3 = 5).',
		pole: 'Unmoved-center / Mean instance — participating in the Forms of Sameness (tauton, Sophist 254d) and Equal/Mean (ison, Phaedo 74a–c) by holding invariant equilibrium across all opposing pairs (1+9, 2+8, 3+7, 4+6), without being Sameness or Equality itself.',
		correspondence:
			'Saturn (3×3 interior axis) / Sun (analogical center) (esoteric synthesis) — synthesizes tauton and ison as the fixed hub around which the surrounding numbers balance, without equating the numeral 5 to Sameness itself.',
		validation:
			"Hestia (central hearth assignment) — Direct classical/Platonic fit (Phaedrus 247a): In Plato's Phaedrus, Hestia alone remains fixed at the center of the cosmic house while the other gods process—matching an invariant central pivot (tauton / stasis) remarkably well."
	},
	{
		symbol: 'Θ',
		value: 9,
		role: 'cell count Γ×Γ',
		trajectory: 'Aspirated dental breath (Θ, theta — breath passing through dental closure)',
		structural:
			'Total cell area (Γ × Γ = 3 × 3 = 9 positions; 5 odd cross cells + 4 even corner cells).',
		pole: 'Completed-manifold instance — participating in the Form of the Whole (to holon, Theaetetus 204a–205a) as a squared triad (3²) containing all nine distinct parts (1–9), without being Wholeness itself.',
		correspondence:
			'Saturn (3×3 complete grid) / Moon (9 resonance) (esoteric synthesis) — synthesizes to holon as the full ninefold enclosure of the 3×3 square (9 cells), while remaining a finite grid area rather than Wholeness itself.',
		validation:
			'Kronos / Rhea (enclosure & generational matrix) — Moderate / Analogical fit: Rhea (as mother/matrix of the Olympian order) and Kronos (as enclosing boundary) parallel a ninefold completed field (to holon), though 9 as a square area is purely mathematical.'
	},
	{
		symbol: 'ΙΕ',
		value: 15,
		role: 'magic line constant',
		trajectory: 'Fine/piercing front vowel (Ι) → wider vocal opening (Ε)',
		structural:
			'Invariant line sum (row, col, diag all equal 15; the constant measure preserved across all 8 lines).',
		pole: 'Equal-measure / Dilating instance — participating in the Forms of the Equal (ison, Phaedo 74a) and the Large (to mega) as every three-cell line resolves to the identical sum (15), without being Equality or Largeness itself.',
		correspondence:
			'Saturn (3×3, constant 15) (classical Agrippan square constant) — synthesizes ison and stasis into a fixed magic constant (15) governing all eight lines of the Saturn square, without identifying 15 with Equality itself.',
		validation:
			'Kronos (Saturn syncretism) — Strong thematic fit (with syncretic caveat): Kronos/Saturn governs fixed law, measure, and invariant limit, fitting an unvarying line sum (15) across every direction of the square.'
	},
	{
		symbol: 'ΜΕ',
		value: 45,
		role: 'total grid sum',
		trajectory: 'Bilabial nasal hum (Μ, closed lip resonance) → open front vowel (Ε)',
		structural:
			'Total sum of all integers 1–9 (∑ from k=1 to 9 of k = 45 = 3 × 15; closed interior sum opening into three equal line-triads).',
		pole: 'Summed-totality instance — participating in the Forms of the Whole (to holon) and Multiplicity (plēthos) as all nine distinct numbers unite into a single aggregate (45), without being Totality itself.',
		correspondence:
			'Saturn (3×3 total sum 45) (esoteric synthesis) — synthesizes to holon and plēthos as the complete numerical weight of the Saturn matrix (3 × 15 = 45), remaining an arithmetic sum rather than Totality itself.',
		validation:
			'Kronos / Gaia (foundational sum assignment) — Partial / Analogical fit: Kronos (all-containing temporal limit) and Gaia (all-bearing foundation) parallel an all-inclusive sum (45), though 45 is an arithmetic consequence of 1–9 rather than a classical mythic attribute.'
	}
];

/** Readings for the Δ×Δ (4×4) square, one entry per numeral it contains. */
export const DELTA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Δ',
		value: 4,
		role: 'grid order',
		trajectory: 'Binding/resting dental stop (Δ) → open vowel (Α in delta)',
		structural:
			'Side length / Quaternary axis (4 cells per row, column, and diagonal; first composite square order 2²).',
		pole: 'Reciprocal-limit / Equal-times-equal instance — participating in the Forms of the Equal (ison, Phaedo 74a) and Limit (peras, Philebus 23c) through fourfold symmetry (2 × 2), without being Equality or Limit itself.',
		correspondence:
			'Jupiter (4×4 matrix frame) (esoteric synthesis) — establishes the four-fold proportional measure (ison / peras) of the Jupiter square, functioning as a structural grid parameter rather than Equality itself.',
		validation:
			"Zeus / Dike (Jupiter & civic justice assignment) — Strong thematic fit (with syncretic caveat): In Pythagorean/Aristotelian tradition (Metaphysics 985b), 4 is linked to Dike (Justice/Reciprocity) and Zeus's cosmic/civic order, though ison remains an intelligible Form rather than a mythic deity."
	},
	{
		symbol: 'ΙϚ',
		value: 16,
		role: 'cell count Δ×Δ',
		trajectory:
			'Fine/piercing front vowel (Ι) → synthetic sibilant-dental cluster (Ϛ, stigma = στ)',
		structural:
			'Total cell area (Δ × Δ = 4 × 4 = 16 positions; balanced parity split of 8 odd and 8 even cells across four 2×2 quadrants).',
		pole: 'Divisible-whole / Proportional-manifold instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Multiplicity (plēthos) as a double-square area (2⁴) partitioned into equal quadrants, without being Wholeness or Multiplicity itself.',
		correspondence:
			'Jupiter (4×4 complete grid) (esoteric synthesis) — synthesizes to holon and plēthos as the sixteen-cell field of Jupiter (16), remaining a finite grid area rather than Wholeness itself.',
		validation:
			'Zeus / Hera (sovereign pair & four-quartered cosmos) — Moderate / Analogical fit: Four-quartered cosmic expanse aligns with Olympian sovereignty over ordered space (to holon), though 16 as a square area is purely mathematical.'
	},
	{
		symbol: 'ΛΔ',
		value: 34,
		role: 'magic line constant',
		trajectory: 'Smooth/gliding (Λ) → binding/resting stop (Δ)',
		structural:
			'Invariant line & sub-square sum (row, col, diag, the 2×2 center, and all four 2×2 corner quadrants equal 34).',
		pole: 'Arrested-flow / Proportional-equilibrium instance — participating in the Forms of Rest (stasis, Sophist 254d) and the Equal (ison, Phaedo 74a) as dynamic distribution across four cells settles into an invariant sum (34), without being Rest or Equality itself.',
		correspondence:
			'Jupiter (4×4, constant 34) (classical Agrippan square constant) — synthesizes stasis and ison into a governing magic constant (34) across lines and quadrants, without identifying 34 with Equality itself.',
		validation:
			'Zeus (Jupiter syncretism) — Strong functional fit (with syncretic caveat): Unlike the phonetic-only reading of ΛΔ (which fitted Kronos/arrest), in Δ×Δ ΛΔ (34) governs distributive balance across lines and quadrants, aligning well with Zeus as distributor of cosmic/civic measure (ison), while keeping Form participation distinct from myth.'
	},
	{
		symbol: 'ΡΛϚ',
		value: 136,
		role: 'total grid sum',
		trajectory: 'Vibrating/rushing (Ρ) → smooth glide (Λ) → synthetic sibilant-stop (Ϛ)',
		structural:
			'Total sum of all integers 1–16 (∑ from k=1 to 16 of k = 136 = 4 × 34; total numerical weight distributed across four equal line-quadruples).',
		pole: 'Distributed-totality instance — participating in the Forms of Motion (kinēsis), the Whole (to holon), and the Large (to mega) as 16 progressive terms aggregate into 136, without being Totality or Largeness itself.',
		correspondence:
			'Jupiter (4×4 total sum 136) (esoteric synthesis) — synthesizes to holon and to mega as the complete aggregate weight (4 × 34 = 136) of the Jupiter matrix, remaining an arithmetic sum rather than Totality itself.',
		validation:
			"Zeus / Atlas (all-encompassing measure assignment) — Partial / Analogical fit: Zeus's overarching sovereignty parallels an all-inclusive sum (136), though 136 is the 16th triangular number (T₁₆ = 136) rather than a classical deity attribute."
	}
];

/** Readings for the Ε×Ε (5×5) square, one entry per numeral it contains. */
export const EPSILON_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Ε',
		value: 5,
		role: 'grid order',
		trajectory: 'Mid-front open vowel (Ε, uncrowded vocal aperture)',
		structural:
			'Side length / Pentadic axis (5 cells per row, column, and diagonal; second odd prime dimension and hypotenuse of 3-4-5).',
		pole: 'Pentadic-limit / Radial-axis instance — participating in the Forms of Oddness/Limit (peras, Philebus 23c) and Difference (thateron, Sophist 254d) by establishing a fivefold non-bisectable line order, without being Limit or Difference itself.',
		correspondence:
			'Mars (5×5 matrix frame) (esoteric synthesis) — establishes the fivefold active/asymmetric boundary (peras) of the Mars square, functioning as a structural grid parameter rather than Limit itself.',
		validation:
			'Ares (Mars syncretism) — Moderate / Analogical fit: Ares embodies forceful assertion and asymmetric drive (matching an odd prime order 5 that breaks fourfold equilibrium), though peras is a metaphysical principle rather than a mythic god.'
	},
	{
		symbol: 'ΙΓ',
		value: 13,
		role: 'center cell',
		trajectory: 'Fine/piercing front vowel (Ι) → velar stop (Γ, gamma)',
		structural:
			'Central pivot (row 2, col 2); shared intersection of 4 main lines and mean of every line (65 / 5 = 13), balancing 12 opposing pairs (sum = 26).',
		pole: 'Unmoved-center / Odd-majority instance — participating in the Forms of Sameness (tauton, Sophist 254d) and the Equal (ison, Phaedo 74a) by anchoring invariant equilibrium at the exact midpoint of 1–25, without being Sameness or Equality itself.',
		correspondence:
			'Mars (5×5 interior axis) (esoteric synthesis) — synthesizes tauton and ison as the fixed hub (13) holding all 12 outer pairs in tension, without equating 13 to Sameness itself.',
		validation:
			'Hestia / Ares (central hearth vs. martial pivot) — Split / Tension fit: Structurally, an unmoved invariant center (13) still belongs to Hestia (Phaedrus 247a, tauton / stasis), whereas Mars/Ares governs the outer dynamic tension rather than stillness.'
	},
	{
		symbol: 'ΚΕ',
		value: 25,
		role: 'cell count Ε×Ε',
		trajectory: 'Voiceless velar stop (Κ, kappa) → open front vowel (Ε)',
		structural:
			'Total cell area (Ε × Ε = 5 × 5 = 25 positions; asymmetric parity split of 13 odd and 12 even cells, or 9 inner core + 16 outer border).',
		pole: 'Squared-pentad / Nested-whole instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Multiplicity (plēthos) as a squared odd prime (5²) containing an inner 3×3 core and 16-cell border, without being Wholeness itself.',
		correspondence:
			'Mars (5×5 complete grid) (esoteric synthesis) — synthesizes to holon and plēthos as the twenty-five-cell field of Mars (25), remaining a finite grid area rather than Wholeness itself.',
		validation:
			'Ares / Athena (martial order & structured battle-array) — Moderate / Analogical fit: A 5×5 phalanx-like array with an inner core and outer perimeter aligns with disciplined martial order (Athena/Ares), though 25 as a square area is purely mathematical.'
	},
	{
		symbol: 'ΞΕ',
		value: 65,
		role: 'magic line constant',
		trajectory: 'Synthetic: compound release (Ξ) → open vowel (Ε)',
		structural:
			'Invariant line sum (row, col, diag all equal 65; the constant measure preserved across all 12 lines).',
		pole: 'Compound-to-open / Equal-measure instance — participating in the Forms of the Equal (ison, Phaedo 74a) and Multiplicity-in-Unity (plēthos / to mega) as five distinct cells resolve into an identical sum (65), without being Equality itself.',
		correspondence:
			'Mars (5×5, constant 65) (classical Agrippan square constant) — synthesizes ison and directed tension into the fixed magic constant (65) governing all twelve lines of the Mars square, without identifying 65 with Equality itself.',
		validation:
			'Ares (Mars syncretism) — Partial / Syncretic fit: In the earlier phonetic-only reading, ΞΕ leaned solar/Apollonian (compound release into open breadth), whereas inside Ε×Ε ΞΕ (65) is the Agrippan Mars constant—illustrating how numeric constant assignment (65) overrides pure phonetic analogy.'
	},
	{
		symbol: 'ΤΚΕ',
		value: 325,
		role: 'total grid sum',
		trajectory: 'Synthetic: halting stop (Τ) → velar stop (Κ) → open vowel (Ε)',
		structural:
			'Total sum of all integers 1–25 (∑ from k=1 to 25 of k = 325 = 5 × 65; 25th triangular number T₂₅ = 325).',
		pole: 'Triangular-totality instance — participating in the Forms of the Whole (to holon) and the Large (to mega) as 25 consecutive integers aggregate into 325 (5 equal line-pentads of 65), without being Totality or Largeness itself.',
		correspondence:
			'Mars (5×5 total sum 325) (esoteric synthesis) — synthesizes to holon and to mega as the complete aggregate weight (5 × 65 = 325) of the Mars matrix, remaining an arithmetic sum rather than Totality itself.',
		validation:
			'Ares / Nike (total victory & complete martial muster) — Loose / Analogical fit: Totaling all 25 positions into 325 represents complete muster/strength by metaphor only, as 325 (T₂₅) is a purely arithmetic triangular sum.'
	}
];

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
