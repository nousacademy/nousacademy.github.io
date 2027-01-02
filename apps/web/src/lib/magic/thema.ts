import { computeChart, norm360, type Chart, type PlanetKey } from './ephemeris';

import { PUBLIC_LETTER_BY_GLYPH, PUBLIC_SIGNS, type PublicLetter } from './publicData';

export type SignInfo = {
	index: number;
	name: string;
	glyph: string;
	letters: string;
	phrase: string;
	phraseLines: string[];
	lightRatio: string;
	ruler: string;
	rulerKey: PlanetKey;
	element: 'Fire' | 'Earth' | 'Air' | 'Water';
	bodyRegion: string;
	bodyView: string;
	bodyHref: string;
	combinedMeaning: string;
};

/** Signs are read from /data/signs.json; wedge order and wording stay 1:1. */
export const SIGNS: SignInfo[] = PUBLIC_SIGNS.map((record) => ({
	index: record.index,
	name: record.sign,
	glyph: record.glyph,
	letters: record.greek_letter_pair,
	phrase: record.wedge_phrase,
	phraseLines: record.wedge_phrase_lines,
	lightRatio: record.qumran_light_ratio,
	ruler: record.ruling_planet,
	rulerKey: record.ruling_planet_key as PlanetKey,
	element: record.element,
	bodyRegion: record.body_region,
	bodyView: record.body_atlas_view,
	bodyHref: record.body_atlas_path,
	combinedMeaning: record.combined_meaning
}));

export function letterRecordsForSign(sign: SignInfo): [PublicLetter, PublicLetter] {
	const glyphs = Array.from(sign.letters);
	const first = PUBLIC_LETTER_BY_GLYPH.get(glyphs[0] ?? '');
	const second = PUBLIC_LETTER_BY_GLYPH.get(glyphs[1] ?? '');
	if (!first || !second) {
		throw new Error(`Sign ${sign.name} has an unknown Greek letter pair`);
	}
	return [first, second];
}

export type PlanetInfo = {
	key: PlanetKey;
	name: string;
	glyph: string;
	enneadOrder: number;
	enneadPlanet: string;
};

export const PLANETS: PlanetInfo[] = [
	{ key: 'sun', name: 'Sun', glyph: '☉', enneadOrder: 6, enneadPlanet: 'Sun' },
	{ key: 'moon', name: 'Moon', glyph: '☽', enneadOrder: 9, enneadPlanet: 'Moon' },
	{ key: 'mercury', name: 'Mercury', glyph: '☿', enneadOrder: 8, enneadPlanet: 'Mercury' },
	{ key: 'venus', name: 'Venus', glyph: '♀', enneadOrder: 7, enneadPlanet: 'Venus' },
	{ key: 'mars', name: 'Mars', glyph: '♂', enneadOrder: 5, enneadPlanet: 'Mars' },
	{ key: 'jupiter', name: 'Jupiter', glyph: '♃', enneadOrder: 4, enneadPlanet: 'Jupiter' },
	{ key: 'saturn', name: 'Saturn', glyph: '♄', enneadOrder: 3, enneadPlanet: 'Saturn' }
];

export const PLANET_BY_KEY: Record<PlanetKey, PlanetInfo> = Object.fromEntries(
	PLANETS.map((p) => [p.key, p])
) as Record<PlanetKey, PlanetInfo>;

export type Placement = {
	key: string;
	name: string;
	glyph: string;
	longitude: number;
	signIndex: number;
	degree: number;
	house: number;
	retrograde: boolean;
	enneadOrder: number | null;
	kind: 'planet' | 'angle';
};

export type CastChart = {
	ascendant: number;
	midheaven: number;
	ascSignIndex: number;
	planets: Placement[];
	angles: Placement[];
};

export function signIndexOfLongitude(lon: number): number {
	return Math.floor(norm360(lon) / 30) % 12;
}

export function degreeInSign(lon: number): number {
	return norm360(lon) % 30;
}

export function wholeSignHouse(lon: number, ascendant: number): number {
	return ((signIndexOfLongitude(lon) - signIndexOfLongitude(ascendant) + 12) % 12) + 1;
}

export function formatDegree(degree: number): string {
	const whole = Math.floor(degree);
	let minutes = Math.round((degree - whole) * 60);
	let deg = whole;
	if (minutes >= 60) {
		deg += 1;
		minutes -= 60;
	}
	if (deg >= 30) deg = 29;
	return `${String(deg).padStart(2, '0')}° ${String(minutes).padStart(2, '0')}′`;
}

export function castChart(chart: Chart): CastChart {
	const ascSignIndex = signIndexOfLongitude(chart.ascendant);
	const planets: Placement[] = chart.planets.map((p) => {
		const info = PLANET_BY_KEY[p.key];
		return {
			key: p.key,
			name: info.name,
			glyph: info.glyph,
			longitude: norm360(p.longitude),
			signIndex: signIndexOfLongitude(p.longitude),
			degree: degreeInSign(p.longitude),
			house: wholeSignHouse(p.longitude, chart.ascendant),
			retrograde: p.retrograde,
			enneadOrder: info.enneadOrder,
			kind: 'planet'
		};
	});

	const angles: Placement[] = [
		{
			key: 'asc',
			name: 'Ascendant',
			glyph: 'ASC',
			longitude: norm360(chart.ascendant),
			signIndex: ascSignIndex,
			degree: degreeInSign(chart.ascendant),
			house: 1,
			retrograde: false,
			enneadOrder: null,
			kind: 'angle'
		},
		{
			key: 'mc',
			name: 'Midheaven',
			glyph: 'MC',
			longitude: norm360(chart.midheaven),
			signIndex: signIndexOfLongitude(chart.midheaven),
			degree: degreeInSign(chart.midheaven),
			house: wholeSignHouse(chart.midheaven, chart.ascendant),
			retrograde: false,
			enneadOrder: null,
			kind: 'angle'
		}
	];

	return {
		ascendant: norm360(chart.ascendant),
		midheaven: norm360(chart.midheaven),
		ascSignIndex,
		planets,
		angles
	};
}

/** Compute the symbolic demo chart: the Thema Mundi, with Cancer rising. */
export function themaMundiChart(): CastChart {
	const ascendant = 105; // 15° Cancer
	const midheaven = 15; // 15° Aries — the tenth whole-sign house from Cancer
	const raw: { key: PlanetKey; lon: number }[] = [
		{ key: 'moon', lon: 95 }, // 5° Cancer
		{ key: 'sun', lon: 135 }, // 15° Leo
		{ key: 'mercury', lon: 165 }, // 15° Virgo
		{ key: 'venus', lon: 195 }, // 15° Libra
		{ key: 'mars', lon: 225 }, // 15° Scorpio
		{ key: 'jupiter', lon: 255 }, // 15° Sagittarius
		{ key: 'saturn', lon: 285 } // 15° Capricorn
	];
	const chart: Chart = {
		ascendant,
		midheaven,
		planets: raw.map(({ key, lon }) => ({ key, longitude: lon, retrograde: false }))
	};
	return castChart(chart);
}

export function computeCastChart(utcMs: number, latitude: number, longitude: number): CastChart {
	return castChart(computeChart(utcMs, latitude, longitude));
}

export type AspectType = 'conjunction' | 'opposition' | 'trine' | 'square' | 'sextile';

export type Aspect = {
	a: PlanetKey;
	b: PlanetKey;
	type: AspectType;
	glyph: string;
	angle: number;
	orb: number;
};

const ASPECT_DEFS: { type: AspectType; glyph: string; angle: number; orb: number }[] = [
	{ type: 'conjunction', glyph: '☌', angle: 0, orb: 8 },
	{ type: 'sextile', glyph: '⚹', angle: 60, orb: 6 },
	{ type: 'square', glyph: '□', angle: 90, orb: 6 },
	{ type: 'trine', glyph: '△', angle: 120, orb: 6 },
	{ type: 'opposition', glyph: '☍', angle: 180, orb: 8 }
];

export function computeAspects(planets: Placement[]): Aspect[] {
	const found: Aspect[] = [];
	for (let i = 0; i < planets.length; i++) {
		for (let j = i + 1; j < planets.length; j++) {
			const a = planets[i];
			const b = planets[j];
			let sep = Math.abs(a.longitude - b.longitude) % 360;
			if (sep > 180) sep = 360 - sep;

			let best: (typeof ASPECT_DEFS)[number] | null = null;
			let bestOrb = Infinity;
			for (const def of ASPECT_DEFS) {
				const orb = Math.abs(sep - def.angle);
				if (orb <= def.orb && orb < bestOrb) {
					best = def;
					bestOrb = orb;
				}
			}
			if (best) {
				found.push({
					a: a.key as PlanetKey,
					b: b.key as PlanetKey,
					type: best.type,
					glyph: best.glyph,
					angle: best.angle,
					orb: bestOrb
				});
			}
		}
	}
	return found;
}

function parseDateParts(dateStr: string): [number, number, number] | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
	if (!m) return null;
	return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function parseTimeParts(timeStr: string): [number, number] | null {
	const m = /^(\d{2}):(\d{2})/.exec(timeStr);
	if (!m) return null;
	return [Number(m[1]), Number(m[2])];
}

/**
 * Convert a local wall date/time at the birthplace into a UTC millisecond
 * timestamp using the manual UTC offset in hours.
 */
export function localWallToUtcMs(
	dateStr: string,
	timeStr: string,
	offsetHours: number
): number | null {
	const dp = parseDateParts(dateStr);
	const tp = parseTimeParts(timeStr);
	if (!dp || !tp) return null;
	const [y, mo, d] = dp;
	const [hh, mm] = tp;
	const asUtc = Date.UTC(y, mo - 1, d, hh, mm, 0);
	const hours = Number.isFinite(offsetHours) ? offsetHours : 0;
	return asUtc - hours * 3600000;
}
