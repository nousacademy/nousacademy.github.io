/**
 * Single composition rule for a sign's `combined_meaning`.
 *
 * The meaning is derived deterministically from the wedge phrase and the two
 * letter records' Cratylus glosses. Correcting a letter record and re-running
 * `scripts/build-data.mjs` (or `npm run build` in apps/web) propagates the
 * change to every sign that uses that letter.
 */
export function letterGlossFragment(letter) {
	if (letter.cratylus_gloss) return letter.cratylus_gloss;
	if (letter.working_definition) {
		const definition = letter.working_definition.replace(/\.\s*$/, '');
		return `${definition} (working definition, open for discussion)`;
	}
	return 'no explicit Cratylus gloss';
}

export function composeSignMeaning(sign, lettersByGlyph) {
	const glyphs = Array.from(sign.greek_letter_pair ?? '');
	if (glyphs.length !== 2) {
		throw new Error(`Sign ${sign.sign} must have a two-letter Greek pair`);
	}
	const [first, second] = glyphs.map((glyph) => {
		const letter = lettersByGlyph.get(glyph);
		if (!letter) throw new Error(`Sign ${sign.sign} references unknown letter ${glyph}`);
		return letter;
	});
	return `${sign.wedge_phrase}: ${first.name} — ${letterGlossFragment(first)}; ${second.name} — ${letterGlossFragment(second)}.`;
}
