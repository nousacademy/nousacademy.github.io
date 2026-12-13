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

/** Readings for the Ϝ×Ϝ (6×6) square, one entry per numeral it contains. */
export const DIGAMMA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Ϝ',
		value: 6,
		role: 'grid order',
		trajectory: 'Labiovelar glide/approximant (Ϝ, /w/ — rounded lip-velar transition into vowel)',
		structural:
			'Side length / Perfect-harmonic axis (6 cells per row, column, and diagonal; first perfect number 1+2+3=6 and singly-even product 2 × 3).',
		pole: 'Harmonic-perfection / Odd-even synthesis instance — participating in the Forms of the Equal (ison, Phaedo 74a) and Limit (peras, Philebus 23c) by uniting even (2) and odd (3) factors into a sixfold line order, without being Equality or Limit itself.',
		correspondence:
			'Sun (6×6 matrix frame) (esoteric synthesis) — establishes the sixfold harmonic measure (ison / peras) of the Solar square, functioning as a structural grid parameter rather than Equality itself.',
		validation:
			'Apollo / Harmonia (solar order & musical proportion) — Strong thematic fit (with syncretic caveat): Using Ϝ (6) rather than a sibilant ligature avoids a forced breath/fricative reading on the grid order itself, while keeping 6 tied to harmonic ratio (6 : 8 : 9 : 12 in Timaeus 35b) as a syncretic bridge rather than a Platonic Form.'
	},
	{
		symbol: 'ΛϜ',
		value: 36,
		role: 'cell count Ϝ×Ϝ',
		trajectory: 'Smooth/gliding (Λ) → labiovelar glide (Ϝ)',
		structural:
			'Total cell area (Ϝ × Ϝ = 6 × 6 = 36 positions; balanced parity split of 18 odd and 18 even cells, or four 3×3 sub-grids of 9 cells each).',
		pole: 'Great-tetractys / Completed-manifold instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Multiplicity (plēthos) as the squared hexad (6²) sums the first four odd and first four even integers, without being Wholeness itself.',
		correspondence:
			'Sun (6×6 complete grid) (esoteric synthesis) — synthesizes to holon and plēthos as the thirty-six-cell Solar field (36, echoing the 36 decans of Hellenistic astrology), remaining a finite grid area rather than Wholeness itself.',
		validation:
			'Helios / Apollo (36 decans & solar circuit) — Strong syncretic fit: The double-glide pairing (ΛϜ = 36) fits smooth/continuous circulation across the 36 decans of the solar circuit in Hellenistic syncretism, while remaining distinct from Platonic Forms.'
	},
	{
		symbol: 'ΡΙΑ',
		value: 111,
		role: 'magic line constant',
		trajectory: 'Vibrating/rushing (Ρ) → fine passage (Ι) → open expanse (Α)',
		structural:
			'Invariant line sum (row, col, and main diag all equal 111; repdigit 111 = 3 × 37 preserved across all 14 lines).',
		pole: 'Kinetic-expansive / Triadic-unity instance — participating simultaneously in the Forms of Motion (kinēsis), the Large (to mega), and Sameness (tauton, Sophist 254d) as six cells resolve into an unvarying triadic repdigit (111), without being Motion or Sameness itself.',
		correspondence:
			'Sun (6×6, constant 111) (classical Agrippan square constant) — synthesizes kinēsis, to mega, and tauton into the radiant Solar magic constant (111), without identifying 111 with Sameness itself.',
		validation:
			'Helios / Apollo (Sun syncretism) — Direct thematic & phonetic alignment (with syncretic caveat): Rushing outward radiance (Ρ → Ι → Α) continues to align across Cratylus phonetics, Helios/Apollo imagery, and the Agrippan Sun constant (111).'
	},
	{
		symbol: 'ΧΞϜ',
		value: 666,
		role: 'total grid sum',
		trajectory: 'Synthetic: aspirated velar (Χ) → compound release (Ξ) → labiovelar glide (Ϝ)',
		structural:
			'Total sum of all integers 1–36 (∑ from k=1 to 36 of k = 666 = 6 × 111; 36th triangular number T₃₆ = 666, triple-six repdigit).',
		pole: 'Triangular-totality / Solar-plenum instance — participating in the Forms of the Whole (to holon) and the Large (to mega) as 36 consecutive integers aggregate into 666 (6 equal line-hexads of 111), without being Totality or Largeness itself.',
		correspondence:
			'Sun (6×6 total sum 666) (classical Agrippan solar sum) — synthesizes to holon and to mega as the complete aggregate weight (6 × 111 = 666) of the Solar matrix, remaining an arithmetic triangular sum rather than Totality itself.',
		validation:
			'Helios (solar plenum assignment) — Arithmetic-to-syncretic fit: 666 remains the 36th triangular number (6 × 111), with its Solar link coming from Renaissance magic square arithmetic rather than classical Greek myth.'
	}
];

/** Readings for the Ζ×Ζ (7×7) square, one entry per numeral it contains. */
export const ZETA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Ζ',
		value: 7,
		role: 'grid order',
		trajectory:
			'Voiced alveolar fricative/affricate (Ζ, /zd/ or /dz/ — resonant glide-stop vibration)',
		structural:
			'Side length / Heptadic prime axis (7 cells per row, column, and diagonal; third odd prime dimension and rational diameter of 5 in Republic 546c).',
		pole: 'Heptadic-limit / Prime-indivisibility instance — participating in the Forms of Oddness/Limit (peras, Philebus 23c) and Difference (thateron, Sophist 254d) by establishing an unfactorable sevenfold line order, without being Limit or Difference itself.',
		correspondence:
			'Venus (7×7 matrix frame) (esoteric synthesis) — establishes the sevenfold harmonic boundary (peras) of the Venus square, functioning as a structural grid parameter rather than Limit itself.',
		validation:
			'Athena / Aphrodite (Pythagorean heptad vs. Venus syncretism) — Split / Historical-vs-Esoteric fit: Classical Pythagorean/Aristotelian tradition (Metaphysics 1078b) assigns 7 to Athena (unbegotten prime within the decade), whereas Renaissance magic squares assign 7×7 to Venus / Aphrodite—a clear example of why classical and esoteric deity layers differ.'
	},
	{
		symbol: 'ΚΕ',
		value: 25,
		role: 'center cell',
		trajectory: 'Voiceless velar stop (Κ, kappa) → open front vowel (Ε)',
		structural:
			'Central pivot (row 3, col 3); shared intersection of 4 main lines and mean of every line (175 / 7 = 25), balancing 24 opposing pairs (sum = 50) and equal to 5² (5×5 area).',
		pole: 'Squared-mean / Unmoved-center instance — participating in the Forms of Sameness (tauton, Sophist 254d) and the Equal (ison, Phaedo 74a) by anchoring invariant equilibrium at the exact square midpoint (5²) of 1–49, without being Sameness or Equality itself.',
		correspondence:
			'Venus (7×7 interior axis) (esoteric synthesis) — synthesizes tauton and ison as the squared-pentad hub (25) holding all 24 surrounding pairs in symmetric balance, without equating 25 to Sameness itself.',
		validation:
			'Hestia / Aphrodite (central hearth vs. harmonic center) — Split / Tension fit: Structurally, an unmoved invariant center (25) still aligns with Hestia (Phaedrus 247a, tauton / stasis), while Aphrodite models the symmetric pairing (24 pairs summing to 50) radiating around that hub.'
	},
	{
		symbol: 'ΜΘ',
		value: 49,
		role: 'cell count Ζ×Ζ',
		trajectory: 'Bilabial nasal hum (Μ) → aspirated dental breath (Θ)',
		structural:
			'Total cell area (Ζ × Ζ = 7 × 7 = 49 positions; asymmetric parity split of 25 odd and 24 even cells, nested as 9 inner 3×3 + 16 ring + 24 outer border).',
		pole: 'Rational-diameter-square / Concentric-whole instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Multiplicity (plēthos) as the squared heptad (7² = 2×5² - 1) encloses concentric odd shells (1 → 9 → 25 → 49), without being Wholeness itself.',
		correspondence:
			'Venus (7×7 complete grid) (esoteric synthesis) — synthesizes to holon and plēthos as the forty-nine-cell field of Venus (49), remaining a finite grid area rather than Wholeness itself.',
		validation:
			'Aphrodite / Apollo (heptadic cycle & harmonic resonance) — Moderate / Analogical fit: 49 (7 × 7) parallels heptadic lunar/musical cycles (Apollo/Aphrodite syncretism), though 49 as 2 × 5² - 1 belongs strictly to Platonic/Pythagorean arithmetic.'
	},
	{
		symbol: 'ΡΟΕ',
		value: 175,
		role: 'magic line constant',
		trajectory: 'Vibrating/rushing (Ρ) → rounded (Ο) → open vowel (Ε)',
		structural:
			'Invariant line sum (row, col, and main diag all equal 175 = 7 × 25; the constant measure preserved across all 16 lines).',
		pole: 'Bounded-flow / Harmonic-measure instance — participating in the Forms of Motion (kinēsis), the Round/Whole (to holon / strongylon), and the Equal (ison, Phaedo 74a) as seven cells resolve into an invariant constant (175), without being Motion or Equality itself.',
		correspondence:
			'Venus (7×7, constant 175) (classical Agrippan square constant) — synthesizes kinēsis, rounded wholeness (to holon), and ison into the Venus magic constant (175), without identifying 175 with Equality itself.',
		validation:
			"Aphrodite (Venus syncretism) — Coherent thematic & phonetic alignment (with syncretic caveat): Like ΡΙΑ (111) for the Sun, ΡΟΕ (175)—flowing impulse (Ρ) gathered into rounded contour (Ο) and open resonance (Ε)—harmonizes well with Aphrodite's unifying/attracting domain and the Agrippan Venus constant (175)."
	},
	{
		symbol: '͵ΑΣΚΕ',
		value: 1225,
		role: 'total grid sum',
		trajectory:
			'Synthetic: open breath (Α with keraia ͵, 1000) → sibilant (Σ, 200) → velar stop (Κ, 20) → open vowel (Ε, 5)',
		structural:
			'Total sum of all integers 1–49 (∑ from k=1 to 49 of k = 1225 = 7 × 175 = 35²; simultaneously the 49th triangular number T₄₉ and a perfect square 35² = (5 × 7)²).',
		pole: 'Square-triangular / Squared-product totality instance — participating in the Forms of the Whole (to holon), the Equal (ison), and the Large (to mega) as 49 integers sum to 1225—both 7 lines of 175 and a pure square (5 × 7)²—without being Totality or Equality itself.',
		correspondence:
			'Venus (7×7 total sum 1225) (classical Agrippan Venus sum) — synthesizes to holon and ison as the complete aggregate weight (7 × 175 = 1225 = 35²) of the Venus matrix, remaining an arithmetic identity rather than Totality itself.',
		validation:
			'Aphrodite / Harmonia (doubly-squared proportion) — Arithmetic-to-syncretic fit: The rare coincidence that T₄₉ = 1225 = 35² (a triangular sum that is itself a perfect square) exemplifies Pythagorean proportional harmony (Harmonia), though its assignment to Venus comes via Renaissance magic square arithmetic.'
	}
];

/** Readings for the Η×Η (8×8) square, one entry per numeral it contains. */
export const ETA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Η',
		value: 8,
		role: 'grid order',
		trajectory:
			'Synthetic: long open mid-front vowel (Η, ēta — sustained vocal resonance; originally rough breathing h before Ionic reform)',
		structural:
			'Side length / Cubic-octave axis (8 cells per row, column, and diagonal; first cube 2³ = 8 and doubly-even binary power).',
		pole: 'Cubic-solid / Octave-limit instance — participating in the Forms of the Equal (ison, Phaedo 74a) and Limit (peras, Philebus 23c) by establishing an eightfold recursive binary line order (2³), without being Equality or Limit itself.',
		correspondence:
			'Mercury (8×8 matrix frame) (esoteric synthesis) — establishes the eightfold articulated measure (ison / peras) of the Mercury square, functioning as a structural grid parameter rather than Equality itself.',
		validation:
			'Hermes (Mercury syncretism & boundary-crossing) — Moderate / Analogical fit: Hermes governs thresholds, exchange, and nimble subdivision (fitting a doubly-even 2³ axis that divides cleanly at every scale), though 8 as a cube belongs to Platonic solid geometry rather than myth.'
	},
	{
		symbol: 'ΞΔ',
		value: 64,
		role: 'cell count Η×Η',
		trajectory: 'Synthetic: compound release (Ξ) → binding/resting stop (Δ)',
		structural:
			'Total cell area (Η × Η = 8 × 8 = 64 positions; simultaneously 8² and 4³, partitioning cleanly into four 4×4 sub-squares of 16 cells and 32 odd + 32 even cells).',
		pole: 'Square-cube / Recursive-manifold instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Sameness (tauton, Sophist 254d) by uniting planar square (8²) and solid cube (4³) in one self-similar hierarchy, without being Wholeness or Sameness itself.',
		correspondence:
			'Mercury (8×8 complete grid) (esoteric synthesis) — synthesizes to holon and tauton as the sixty-four-cell field of Mercury (64), remaining a finite grid area rather than Wholeness itself.',
		validation:
			'Hermes / Athena (craft-architecture & articulated grid) — Moderate / Analogical fit: A self-similar 8×8 lattice built from nested 4×4 and 2×2 sub-grids mirrors Hermetic/Athenian structural craft (technē), though 64 = 8² = 4³ is purely mathematical.'
	},
	{
		symbol: 'ΣΞ',
		value: 260,
		role: 'magic line constant',
		trajectory: 'Hissing/breath flow (Σ) → synthetic compound release (Ξ)',
		structural:
			"Invariant line sum (row, col, and main diag all equal 260 = 8 × 32.5; splits cleanly into two half-lines of 130, matching each 4×4 quadrant's magic constant).",
		pole: 'Concentrating / Articulated-equilibrium instance — participating in the Forms of the Equal (ison, Phaedo 74a) and Difference (thateron, Sophist 254d) as eight cells converge into an invariant sum (260) bisectable into twin half-constants (130 + 130), without being Equality or Difference itself.',
		correspondence:
			'Mercury (8×8, constant 260) (classical Agrippan square constant) — synthesizes ison and crisp articulation into the Mercury magic constant (260), without identifying 260 with Equality itself.',
		validation:
			"Hermes (Mercury syncretism) — Coherent functional & phonetic alignment (with syncretic caveat): ΣΞ (260)—focused breath stream (Σ) sharpening into an articulated compound point (Ξ)—aligns well with Hermes's domain of swift precision, articulation, and exchange as well as the Agrippan Mercury constant (260)."
	},
	{
		symbol: '͵ΒΠ',
		value: 2080,
		role: 'total grid sum',
		trajectory:
			'Synthetic: voiced bilabial stop (Β with keraia ͵, 2000) → voiceless bilabial stop (Π, 80)',
		structural:
			'Total sum of all integers 1–64 (∑ from k=1 to 64 of k = 2080 = 8 × 260; 64th triangular number T₆₄ = 2080, composed of twin bilabial stops Β and Π).',
		pole: 'Binary-triangular / Total-articulation instance — participating in the Forms of the Whole (to holon) and the Large (to mega) as 64 consecutive integers aggregate into 2080 (8 equal line-octads of 260), without being Totality or Largeness itself.',
		correspondence:
			'Mercury (8×8 total sum 2080) (classical Agrippan Mercury sum) — synthesizes to holon and to mega as the complete aggregate weight (8 × 260 = 2080) of the Mercury matrix, remaining an arithmetic triangular sum rather than Totality itself.',
		validation:
			'Hermes (mercantile tally & complete reckoning) — Arithmetic-to-syncretic fit: Totaling all 64 positions into 2080 (8 × 260) fits Hermes as patron of reckoning and exact tally by metaphor only, as 2080 (T₆₄) comes from Renaissance magic square arithmetic.'
	}
];

/** Readings for the Θ×Θ (9×9) square, one entry per numeral it contains. */
export const THETA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Θ',
		value: 9,
		role: 'grid order',
		trajectory: 'Aspirated dental breath (Θ, theta — breath passing through dental closure)',
		structural:
			'Side length / Composite-triadic axis (9 cells per row, column, and diagonal; first odd square 3² = 9 and calendrical interval in Republic 587e).',
		pole: 'Squared-triad / Cyclical-limit instance — participating in the Forms of Oddness/Limit (peras, Philebus 23c) and Sameness (tauton, Sophist 254d) by squaring the triad (3²) into a ninefold line order, without being Limit or Sameness itself.',
		correspondence:
			'Moon (9×9 matrix frame) (esoteric synthesis) — establishes the ninefold cyclical measure (peras / tauton) of the Lunar square, functioning as a structural grid parameter rather than Limit itself.',
		validation:
			"Selene / Artemis (Moon & cyclical measure) — Strong thematic fit (with syncretic caveat): 9 governs the nine Muses, enneadic lunar/gestational cycles, and Plato's calendrical interval (Republic 587e), fitting Selene/Artemis cleanly as a cyclical frame while keeping peras distinct as a Form."
	},
	{
		symbol: 'ΜΑ',
		value: 41,
		role: 'center cell',
		trajectory: 'Bilabial nasal hum (Μ) → open expanse (Α)',
		structural:
			'Central pivot (row 4, col 4); shared intersection of 4 main lines and mean of every line (369 / 9 = 41), balancing 40 opposing pairs (sum = 82).',
		pole: 'Unmoved-center / Odd-majority instance — participating in the Forms of Sameness (tauton, Sophist 254d) and the Equal (ison, Phaedo 74a) by holding invariant equilibrium at the exact midpoint of 1–81, without being Sameness or Equality itself.',
		correspondence:
			'Moon (9×9 interior axis) (esoteric synthesis) — synthesizes tauton and ison as the fixed hub (41) anchoring all 40 surrounding pairs, without equating 41 to Sameness itself.',
		validation:
			'Hestia / Selene (central hearth vs. lunar axis) — Split / Tension fit: Structurally, an invariant unmoved center (41) belongs to Hestia (Phaedrus 247a, tauton / stasis), whereas Selene/Moon models the mutable 40 pairs orbiting that still axis.'
	},
	{
		symbol: 'ΠΑ',
		value: 81,
		role: 'cell count Θ×Θ',
		trajectory: 'Voiceless bilabial stop (Π) → open expanse (Α)',
		structural:
			'Total cell area (Θ × Θ = 9 × 9 = 81 positions; fourth power of three 3⁴ = 81, dividing into 9 sub-grids of 3×3 and 41 odd + 40 even cells).',
		pole: 'Fourth-power-triad / Nested-whole instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Multiplicity (plēthos) as 9 triadic 3×3 matrices compose a single 81-cell field (3⁴), without being Wholeness itself.',
		correspondence:
			'Moon (9×9 complete grid) (esoteric synthesis) — synthesizes to holon and plēthos as the eighty-one-cell Lunar field (81), remaining a finite grid area rather than Wholeness itself.',
		validation:
			"Hecate / Selene (triple-triadic lunar manifold) — Strong syncretic fit: 81 (9 × 9 = 3⁴, nine 3×3 matrices) resonates strongly with Hecate (trimorphos, triple-bodied lunar goddess) and Selene's ninefold phases, though 81 = 3⁴ is strictly mathematical."
	},
	{
		symbol: 'ΤΞΘ',
		value: 369,
		role: 'magic line constant',
		trajectory: 'Synthetic: halting stop (Τ) → compound release (Ξ) → aspirated breath (Θ)',
		structural:
			'Invariant line sum (row, col, and main diag all equal 369 = 9 × 41; divisible by 9 and 41, preserved across all 20 lines).',
		pole: 'Triadic-transition / Cyclical-equilibrium instance — participating sequentially in Rest (stasis), Division (diairesis), and Outgoing Breath/Motion (kinēsis, Sophist 254d) while resolving nine cells into an invariant sum (369), without being any single Form itself.',
		correspondence:
			'Moon (9×9, constant 369) (classical Agrippan square constant) — synthesizes stasis, diairesis, and kinēsis into the Lunar magic constant (369), without identifying 369 with Rest or Motion itself.',
		validation:
			'Selene / Artemis (Moon syncretism) — Coherent thematic & phonetic alignment (with syncretic caveat): ΤΞΘ (369)—arrest (Τ), sharp division (Ξ), and outgoing breath (Θ)—parallels lunar phase transitions (waxing, fullness, waning) alongside the Agrippan Moon constant (369).'
	},
	{
		symbol: '͵ΓΤΚΑ',
		value: 3321,
		role: 'total grid sum',
		trajectory:
			'Synthetic: velar stop (Γ with keraia ͵, 3000) → halting stop (Τ, 300) → velar stop (Κ, 20) → open vowel (Α, 1)',
		structural:
			'Total sum of all integers 1–81 (∑ from k=1 to 81 of k = 3321 = 9 × 369; 81st triangular number T₈₁ = 3321 = 81 × 41).',
		pole: 'Enneadic-triangular / Planetary-terminus instance — participating in the Forms of the Whole (to holon) and the Large (to mega) as 81 consecutive integers aggregate into 3321 (9 equal line-enneads of 369), without being Totality or Largeness itself.',
		correspondence:
			'Moon (9×9 total sum 3321) (classical Agrippan lunar sum) — synthesizes to holon and to mega as the complete aggregate weight (9 × 369 = 3321) closing the traditional seven-planet sequence, remaining an arithmetic sum rather than Totality itself.',
		validation:
			'Selene (sublunary closure assignment) — Arithmetic-to-syncretic fit: In classical Ptolemaic/Neoplatonic cosmology, the Moon forms the lower boundary of the seven planetary spheres, giving 3321 (9 × 369) a structural role as the planetary terminus in Renaissance magic square tables rather than classical myth.'
	}
];

/** Readings for the Ι×Ι (10×10) square, one entry per numeral it contains. */
export const IOTA_GRID_READINGS: GridReading[] = [
	{
		symbol: 'Ι',
		value: 10,
		role: 'grid order',
		trajectory: 'Fine/piercing front vowel (Ι, iōta — minimal, slender vocal axis)',
		structural:
			'Side length / Decadic axis (10 cells per row, column, and diagonal; Pythagorean tetractys sum 1+2+3+4=10 and singly-even product 2 × 5).',
		pole: 'Decadic-completion / Limit-measure instance — participating in the Forms of the Equal (ison, Phaedo 74a) and Limit (peras, Philebus 23c) by bounding the number cycle at tenfold order (10), without being Equality or Limit itself.',
		correspondence:
			'Earth (10×10 matrix frame) (modern/synthetic decade extension) — establishes the tenfold terrestrial/decadic measure (peras) beyond the seven classical planets, functioning as a structural grid parameter rather than Limit itself.',
		validation:
			'Gaia / Demeter (terrestrial & decadic measure assignment) — Strong thematic fit (with post-classical caveat): In Pythagoreanism (Metaphysics 986a), 10 is the all-containing dekás, which aligns naturally with Gaia (all-bearing foundation) and Demeter (harvest/earthly measure), though 10×10 as Earth is a post-Renaissance extension.'
	},
	{
		symbol: 'Ρ',
		value: 100,
		role: 'cell count Ι×Ι',
		trajectory: 'Vibrating/rushing (Ρ, rhō — continuous kinetic tongue-trill)',
		structural:
			'Total cell area (Ι × Ι = 10 × 10 = 100 positions; squared decade 10² = 100, partitioning into 50 odd + 50 even cells or four 5×5 sub-grids of 25 cells).',
		pole: 'Squared-decade / Receptacle-manifold instance — participating in the Forms of the Whole (to holon, Theaetetus 204a) and Receptacle (chōra, Timaeus 49a–52b) as a hundredfold field (10²) contains all 100 discrete positions, without being Wholeness or Place itself.',
		correspondence:
			"Earth (10×10 complete grid) (modern/synthetic decade extension) — synthesizes to holon and chōra as the hundred-cell terrestrial field (100, echoing Plato's 100-year mortal cycle in Republic 615a), remaining a finite grid area rather than Wholeness itself.",
		validation:
			'Gaia / Rhea (all-containing matrix & receptacle) — Strong syncretic fit: 100 (Ρ = 10²) as an all-enclosing grid field (chōra) parallels Gaia and Rhea as foundational matrices, while keeping chōra distinct from mythic personification.'
	},
	{
		symbol: 'ΦΕ',
		value: 505,
		role: 'magic line constant',
		trajectory: 'Synthetic: lip-fricative flow (Φ) → open vocal resonance (Ε)',
		structural:
			'Invariant line sum (row, col, and main diag all equal 505 = 10 × 50.5; palindromic decimal 505, preserved across all 22 lines).',
		pole: 'Grounded-measure / Symmetric-equilibrium instance — participating in the Forms of the Equal (ison, Phaedo 74a) and the Whole (to holon) as ten cells resolve into an invariant palindromic sum (505), without being Equality or Wholeness itself.',
		correspondence:
			'Earth (10×10, constant 505) (modern/synthetic decade extension) — synthesizes ison and grounded receptacle (chōra) into the 10×10 magic constant (505), without identifying 505 with Equality itself.',
		validation:
			"Demeter / Gaia (terrestrial assignment) — Thematic-to-synthetic fit: Demeter (law-bearing earth, Thesmophoros) and Gaia fit an invariant foundational sum (505), though 505 (ΦΕ) derives from extending Agrippa's 3×3–9×9 sequence to n = 10 rather than a classical table."
	},
	{
		symbol: '͵ΕΝ',
		value: 5050,
		role: 'total grid sum',
		trajectory:
			'Synthetic: open front vowel (Ε with keraia ͵, 5000) → dental nasal resonance (Ν, 50)',
		structural:
			'Total sum of all integers 1–100 (∑ from k=1 to 100 of k = 5050 = 10 × 505; 100th triangular number T₁₀₀ = 5050, repeating 50 across thousands and tens).',
		pole: 'Decadic-triangular / Terrestrial-plenum instance — participating in the Forms of the Whole (to holon) and the Large (to mega) as 100 consecutive integers aggregate into 5050 (10 equal line-decads of 505), without being Totality or Largeness itself.',
		correspondence:
			'Earth (10×10 total sum 5050) (modern/synthetic decade extension) — synthesizes to holon and to mega as the complete aggregate weight (10 × 505 = 5050) closing the 3×3–10×10 series, remaining an arithmetic triangular sum rather than Totality itself.',
		validation:
			'Gaia (all-bearing earth plenum) — Arithmetic-to-syncretic fit: Summing 1–100 into 5050 (10 × 505) parallels Gaia as the all-sustaining foundation by analogy only, as 5050 (T₁₀₀) is a purely arithmetic triangular sum.'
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
