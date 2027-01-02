import type { AspectType } from './thema';

/**
 * Wording fragments for the Thema readings. Edit the text here; the builder
 * in themaReading.ts only selects and assembles these fragments.
 *
 * Voice: second person, present tense, "the chart shows", no predictions,
 * no dates, no medical claims, never "you will". Every sign fragment names
 * the wedge phrase and the body region ruled by that sign.
 */

/** One fragment per rising sign, indexed Aries (0) through Pisces (11). */
export const RISING_FRAGMENTS: string[] = [
	'Aries rises at the horizon, where House of the word governs your head and face. The chart shows a direct, initiating bearing: you meet experience at the front edge and speak plainly.',
	'Taurus rises at the horizon, where Gateway or form governs your neck and throat. The chart shows a steady, sensory bearing: you receive experience slowly and give it shape through voice and touch.',
	'Gemini rises at the horizon, where Animating duality governs your shoulders, arms and hands. The chart shows a quick, mobile bearing: you meet the world through words, gestures and restless curiosity.',
	'Cancer rises at the horizon, where Moon reveals the sun governs your chest and stomach. The chart shows a receptive, sheltering bearing: you read the emotional weather and gather what feels like home.',
	'Leo rises at the horizon, where Potentiality of creation governs your heart, spine and back. The chart shows a warm, expressive bearing: you stand upright, claim your place and create from the centre.',
	'Virgo rises at the horizon, where Return to the womb governs your abdomen and intestines. The chart shows a discerning, tending bearing: you notice what is out of order and refine it through careful service.',
	'Libra rises at the horizon, where Balancing the waters governs your kidneys and lower back. The chart shows a relational, weighing bearing: you seek proportion, hold several sides at once and choose the graceful line.',
	'Scorpio rises at the horizon, where Escape from the enclosure governs your reproductive organs. The chart shows an intense, penetrating bearing: you sense what lies beneath the surface and guard what is private.',
	'Sagittarius rises at the horizon, where Beginning of generation governs your hips and thighs. The chart shows a forward, searching bearing: you move toward wide horizons and look for the larger meaning.',
	'Capricorn rises at the horizon, where The vessel half-filled governs your knees and bones. The chart shows a measured, structural bearing: you build slowly, carry responsibility and respect what lasts.',
	'Aquarius rises at the horizon, where Logos becomes form governs your ankles and circulation. The chart shows a detached, inventive bearing: you step outside convention and think in systems and patterns.',
	'Pisces rises at the horizon, where Psyche returns to the waters governs your feet and lymph. The chart shows a porous, imaginative bearing: you feel the whole field and move by intuition and image.'
];

/** One fragment per Sun sign, indexed Aries (0) through Pisces (11). */
export const SUN_FRAGMENTS: string[] = [
	'The Sun sits in Aries, under House of the word, at your head and face. The chart shows your core vitality as direct, courageous and self-starting; you shine when you begin something on your own terms.',
	'The Sun sits in Taurus, under Gateway or form, at your neck and throat. The chart shows your core vitality as steady, embodied and loyal; you shine through patience, craft and quiet presence.',
	'The Sun sits in Gemini, under Animating duality, at your shoulders, arms and hands. The chart shows your core vitality as verbal, versatile and quick; you shine when you learn, connect and keep several threads moving.',
	'The Sun sits in Cancer, under Moon reveals the sun, at your chest and stomach. The chart shows your core vitality as protective, intuitive and rooted; you shine when you care for what is vulnerable and make a shelter.',
	'The Sun sits in Leo, under Potentiality of creation, at your heart, spine and back. The chart shows your core vitality as radiant, generous and creative; you shine when you take centre stage with warmth.',
	'The Sun sits in Virgo, under Return to the womb, at your abdomen and intestines. The chart shows your core vitality as precise, practical and restorative; you shine through discernment, craft and useful order.',
	'The Sun sits in Libra, under Balancing the waters, at your kidneys and lower back. The chart shows your core vitality as gracious, fair and relational; you shine when you weigh both sides and bring harmony.',
	'The Sun sits in Scorpio, under Escape from the enclosure, at your reproductive organs. The chart shows your core vitality as deep, concentrated and transformative; you shine when you face what is hidden and renew yourself.',
	'The Sun sits in Sagittarius, under Beginning of generation, at your hips and thighs. The chart shows your core vitality as expansive, candid and philosophical; you shine through travel, teaching and faith in meaning.',
	'The Sun sits in Capricorn, under The vessel half-filled, at your knees and bones. The chart shows your core vitality as disciplined, capable and enduring; you shine through structure, patience and steady responsibility.',
	'The Sun sits in Aquarius, under Logos becomes form, at your ankles and circulation. The chart shows your core vitality as original, independent and systemic; you shine when you invent, reform and hold a wider view.',
	'The Sun sits in Pisces, under Psyche returns to the waters, at your feet and lymph. The chart shows your core vitality as compassionate, imaginative and receptive; you shine when you soften boundaries and translate feeling into image.'
];

/** One fragment per Moon sign, indexed Aries (0) through Pisces (11). */
export const MOON_FRAGMENTS: string[] = [
	'The Moon sits in Aries, under House of the word, at your head and face. The chart shows your inner life as quick, candid and independent; you feel first and act at once when emotion rises.',
	'The Moon sits in Taurus, under Gateway or form, at your neck and throat. The chart shows your inner life as slow, sensual and steady; you settle through touch, routine and reliable comforts.',
	'The Moon sits in Gemini, under Animating duality, at your shoulders, arms and hands. The chart shows your inner life as curious, talkative and changeable; you digest feeling by naming it and asking questions.',
	'The Moon sits in Cancer, under Moon reveals the sun, at your chest and stomach. The chart shows your inner life as tender, protective and attuned; you feel the room before anyone speaks and mother what is small.',
	'The Moon sits in Leo, under Potentiality of creation, at your heart, spine and back. The chart shows your inner life as warm, proud and expressive; you need appreciation and feel whole when your heart is seen.',
	'The Moon sits in Virgo, under Return to the womb, at your abdomen and intestines. The chart shows your inner life as careful, helpful and self-critical; you settle by organizing, mending and making yourself useful.',
	'The Moon sits in Libra, under Balancing the waters, at your kidneys and lower back. The chart shows your inner life as gentle, social and peace-seeking; you feel steadiest when company is fair and beauty surrounds you.',
	'The Moon sits in Scorpio, under Escape from the enclosure, at your reproductive organs. The chart shows your inner life as deep, private and all-or-nothing; you bond intensely and feel what is unspoken.',
	'The Moon sits in Sagittarius, under Beginning of generation, at your hips and thighs. The chart shows your inner life as optimistic, restless and seeking; you need room to roam and meaning to carry with you.',
	'The Moon sits in Capricorn, under The vessel half-filled, at your knees and bones. The chart shows your inner life as reserved, responsible and self-contained; you feel secure through competence, structure and time-tested habits.',
	'The Moon sits in Aquarius, under Logos becomes form, at your ankles and circulation. The chart shows your inner life as cool, observing and unconventional; you process feeling at a distance and need freedom to breathe.',
	'The Moon sits in Pisces, under Psyche returns to the waters, at your feet and lymph. The chart shows your inner life as fluid, empathic and dreamlike; you absorb the mood around you and need quiet to return to yourself.'
];

export type PersonalPlanetKey = 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';

/**
 * Planet-in-sign fragments for Mercury through Saturn, indexed by sign
 * (Aries = 0 through Pisces = 11). Each names the wedge phrase and body region.
 */
export const PLANET_IN_SIGN_FRAGMENTS: Record<PersonalPlanetKey, string[]> = {
	mercury: [
		'Mercury in Aries speaks House of the word through your head and face.',
		'Mercury in Taurus gives Gateway or form a patient voice at your neck and throat.',
		'Mercury in Gemini quickens Animating duality through your shoulders, arms and hands.',
		'Mercury in Cancer remembers Moon reveals the sun at your chest and stomach.',
		'Mercury in Leo announces Potentiality of creation through your heart, spine and back.',
		'Mercury in Virgo refines Return to the womb through your abdomen and intestines.',
		'Mercury in Libra weighs Balancing the waters at your kidneys and lower back.',
		'Mercury in Scorpio probes Escape from the enclosure through your reproductive organs.',
		'Mercury in Sagittarius teaches Beginning of generation through your hips and thighs.',
		'Mercury in Capricorn defines The vessel half-filled at your knees and bones.',
		'Mercury in Aquarius diagrams Logos becomes form through your ankles and circulation.',
		'Mercury in Pisces imagines Psyche returns to the waters at your feet and lymph.'
	],
	venus: [
		'Venus in Aries warms House of the word at your head and face.',
		'Venus in Taurus savours Gateway or form through your neck and throat.',
		'Venus in Gemini enjoys Animating duality through your shoulders, arms and hands.',
		'Venus in Cancer cherishes Moon reveals the sun at your chest and stomach.',
		'Venus in Leo celebrates Potentiality of creation at your heart, spine and back.',
		'Venus in Virgo tones Return to the womb through your abdomen and intestines.',
		'Venus in Libra harmonizes Balancing the waters at your kidneys and lower back.',
		'Venus in Scorpio bonds through Escape from the enclosure at your reproductive organs.',
		'Venus in Sagittarius delights in Beginning of generation through your hips and thighs.',
		'Venus in Capricorn commits to The vessel half-filled at your knees and bones.',
		'Venus in Aquarius befriends Logos becomes form through your ankles and circulation.',
		'Venus in Pisces dissolves into Psyche returns to the waters at your feet and lymph.'
	],
	mars: [
		'Mars in Aries drives House of the word through your head and face.',
		'Mars in Taurus steadies Gateway or form at your neck and throat.',
		'Mars in Gemini sparks Animating duality through your shoulders, arms and hands.',
		'Mars in Cancer defends Moon reveals the sun at your chest and stomach.',
		'Mars in Leo asserts Potentiality of creation through your heart, spine and back.',
		'Mars in Virgo sharpens Return to the womb through your abdomen and intestines.',
		'Mars in Libra fights for Balancing the waters at your kidneys and lower back.',
		'Mars in Scorpio intensifies Escape from the enclosure through your reproductive organs.',
		'Mars in Sagittarius charges into Beginning of generation through your hips and thighs.',
		'Mars in Capricorn works The vessel half-filled at your knees and bones.',
		'Mars in Aquarius disrupts Logos becomes form through your ankles and circulation.',
		'Mars in Pisces diverts Psyche returns to the waters at your feet and lymph.'
	],
	jupiter: [
		'Jupiter in Aries enlarges House of the word through your head and face.',
		'Jupiter in Taurus enriches Gateway or form at your neck and throat.',
		'Jupiter in Gemini multiplies Animating duality through your shoulders, arms and hands.',
		'Jupiter in Cancer nurtures Moon reveals the sun at your chest and stomach.',
		'Jupiter in Leo magnifies Potentiality of creation through your heart, spine and back.',
		'Jupiter in Virgo expands Return to the womb through your abdomen and intestines.',
		'Jupiter in Libra broadens Balancing the waters at your kidneys and lower back.',
		'Jupiter in Scorpio deepens Escape from the enclosure through your reproductive organs.',
		'Jupiter in Sagittarius amplifies Beginning of generation through your hips and thighs.',
		'Jupiter in Capricorn blesses The vessel half-filled at your knees and bones.',
		'Jupiter in Aquarius opens Logos becomes form through your ankles and circulation.',
		'Jupiter in Pisces floods Psyche returns to the waters at your feet and lymph.'
	],
	saturn: [
		'Saturn in Aries disciplines House of the word through your head and face.',
		'Saturn in Taurus stabilizes Gateway or form at your neck and throat.',
		'Saturn in Gemini orders Animating duality through your shoulders, arms and hands.',
		'Saturn in Cancer guards Moon reveals the sun at your chest and stomach.',
		'Saturn in Leo tests Potentiality of creation through your heart, spine and back.',
		'Saturn in Virgo corrects Return to the womb through your abdomen and intestines.',
		'Saturn in Libra balances Balancing the waters at your kidneys and lower back.',
		'Saturn in Scorpio contains Escape from the enclosure through your reproductive organs.',
		'Saturn in Sagittarius bounds Beginning of generation through your hips and thighs.',
		'Saturn in Capricorn builds The vessel half-filled at your knees and bones.',
		'Saturn in Aquarius structures Logos becomes form through your ankles and circulation.',
		'Saturn in Pisces limits Psyche returns to the waters at your feet and lymph.'
	]
};

/** Loaded-wedge templates for stelliums and occupied opposition axes. */
export const STELLIUM_TEMPLATE = 'Stellium {sign}: {planets} at {bodyRegion}, {phrase}.';
export const OPPOSITION_AXIS_TEMPLATE =
	'{signA}–{signB} axis: {phraseA} at your {bodyA} against {phraseB}, {bodyB}.';
export const NO_LOADED_TEMPLATE =
	'The chart shows no stellium and no occupied opposition axis; the planets spread across the wheel.';
export const PLANETS_LEAD = 'Other planets:';

/** Aspect sentence templates, keyed by aspect type. Multiple variants are rotated per reading. */
export const ASPECT_FRAGMENTS: Record<AspectType, string[]> = {
	conjunction: [
		'{a} ({signA}) and {b} ({signB}) conjoin: {phraseA} joins {phraseB} at your {bodyA} and {bodyB}.',
		'A conjunction links {a} ({signA}) with {b} ({signB}): {phraseA} meets {phraseB} at your {bodyA} and {bodyB}.'
	],
	opposition: [
		'{a} ({signA}) opposes {b} ({signB}): {phraseA} faces {phraseB} at your {bodyA} and {bodyB}.',
		'Across the wheel, {a} ({signA}) and {b} ({signB}) oppose each other: {phraseA} against {phraseB} at your {bodyA} and {bodyB}.'
	],
	trine: [
		'With {a} ({signA}) in trine to {b} ({signB}), {phraseA} and {phraseB} flow through your {bodyA} and {bodyB}.',
		'{a} ({signA}) and {b} ({signB}) form a trine, carrying {phraseA} and {phraseB} through your {bodyA} and {bodyB}.'
	],
	square: [
		'The square between {a} ({signA}) and {b} ({signB}) sets {phraseA} against {phraseB} at your {bodyA} and {bodyB}.',
		'{a} ({signA}) squares {b} ({signB}): {phraseA} presses {phraseB} at your {bodyA} and {bodyB}.'
	],
	sextile: [
		'{a} ({signA}) catches a sextile from {b} ({signB}): {phraseA} joins {phraseB} at your {bodyA} and {bodyB}.',
		'{a} ({signA}) and {b} ({signB}) sit in sextile, opening {phraseA} and {phraseB} across your {bodyA} and {bodyB}.'
	]
};
export const CONJUNCTION_SAME_SIGN_FRAGMENTS: string[] = [
	'{a} and {b} conjoin in {signA}: {phraseA} at your {bodyA}.',
	'A conjunction in {signA} brings {a} and {b} together, concentrating {phraseA} at your {bodyA}.'
];
export const NO_ASPECTS_FRAGMENT =
	'The chart shows no major aspect within orb; the planets speak from separate wedges.';

/** Heading for the wedge/planet section: reserve "Loaded Wedges" for actual stelliums. */
export const LOADED_WEDGES_TITLE = 'The Loaded Wedges';
export const PLANETS_TITLE = 'The Planets';

/** Constitution templates, keyed by which house the Qumran light share favours. */
export const CONSTITUTION_TEMPLATES = {
	light:
		'Qumran ratios across occupied wedges total {light} light to {dark} darkness ({pct}% light); the chart leans toward the house of light.',
	balanced:
		'Qumran ratios across occupied wedges total {light} light to {dark} darkness ({pct}% light); the chart holds the two houses near balance.',
	dark: 'Qumran ratios across occupied wedges total {light} light to {dark} darkness ({pct}% light); the chart leans toward the house of darkness.'
};

/** Body section intro; the atlas links themselves are generated from the chart. */
export const BODY_INTRO_TEMPLATE = 'Body regions lit:';

/** One closing sentence per rising sign (the Axis), naming the diameter and its tension. */
export const AXIS_FRAGMENTS: string[] = [
	'Aries–Libra axis: House of the word at your head and face against Balancing the waters at kidneys and lower back, speech against measure.',
	'Taurus–Scorpio axis: Gateway or form at your neck and throat against Escape from the enclosure at reproductive organs, the held gate against the hidden exit.',
	'Gemini–Sagittarius axis: Animating duality at your shoulders, arms and hands against Beginning of generation at hips and thighs, scatter against direction.',
	'Cancer–Capricorn axis: Moon reveals the sun at your chest and stomach meets The vessel half-filled at knees and bones — womb against vessel, home against structure.',
	'Leo–Aquarius axis: Potentiality of creation at your heart, spine and back against Logos becomes form at ankles and circulation, the personal flame against the impersonal pattern.',
	'Virgo–Pisces axis: Return to the womb at your abdomen and intestines against Psyche returns to the waters at feet and lymph, analysis against dissolution.',
	'Libra–Aries axis: Balancing the waters at your kidneys and lower back against House of the word at head and face, compromise against the first declaration.',
	'Scorpio–Taurus axis: Escape from the enclosure at your reproductive organs against Gateway or form at neck and throat, release against the held gate.',
	'Sagittarius–Gemini axis: Beginning of generation at your hips and thighs against Animating duality at shoulders, arms and hands, the long aim against the double question.',
	'Capricorn–Cancer axis: The vessel half-filled at your knees and bones against Moon reveals the sun at chest and stomach, structure against the womb of home.',
	'Aquarius–Leo axis: Logos becomes form at your ankles and circulation against Potentiality of creation at heart, spine and back, the pattern against the personal flame.',
	'Pisces–Virgo axis: Psyche returns to the waters at your feet and lymph against Return to the womb at abdomen and intestines, dissolution against the harvest.'
];
