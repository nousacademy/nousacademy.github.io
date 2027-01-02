import {
	ASPECT_FRAGMENTS,
	AXIS_FRAGMENTS,
	BODY_INTRO_TEMPLATE,
	CONJUNCTION_SAME_SIGN_FRAGMENTS,
	CONSTITUTION_TEMPLATES,
	MOON_FRAGMENTS,
	NO_ASPECTS_FRAGMENT,
	NO_LOADED_TEMPLATE,
	OPPOSITION_AXIS_TEMPLATE,
	PLANET_IN_SIGN_FRAGMENTS,
	PLANETS_LEAD,
	PLANETS_TITLE,
	LOADED_WEDGES_TITLE,
	RISING_FRAGMENTS,
	STELLIUM_TEMPLATE,
	SUN_FRAGMENTS,
	type PersonalPlanetKey
} from './themaReadings';
import { PLANET_BY_KEY, SIGNS, computeAspects, type CastChart, type Placement } from './thema';

export type ShortReading = {
	rising: string;
	sun: string;
	moon: string;
	wordCount: number;
};

export type ReadingBodyLink = {
	region: string;
	view: string;
	href: string;
};

export type FullReading = {
	rising: string;
	sun: string;
	moon: string;
	loadedWedgesHeading: string;
	loadedWedges: string[];
	planetsLead: string;
	planetPlacements: string[];
	aspects: string[];
	constitution: string;
	bodyIntro: string;
	bodyLinks: ReadingBodyLink[];
	axis: string;
	wordCount: number;
};

const PERSONAL_PLANETS: PersonalPlanetKey[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];

function fillTemplate(template: string, vars: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (match, key: string) =>
		key in vars ? String(vars[key]) : match
	);
}

function joinNames(names: string[]): string {
	if (names.length === 0) return '';
	if (names.length === 1) return names[0];
	if (names.length === 2) return `${names[0]} and ${names[1]}`;
	return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function countWords(text: string): number {
	const words = text.trim().split(/\s+/).filter(Boolean);
	return words.length;
}

function planetByKey(chart: CastChart, key: string): Placement | undefined {
	return chart.planets.find((p) => p.key === key);
}

export function buildShortReading(chart: CastChart): ShortReading {
	const sun = planetByKey(chart, 'sun');
	const moon = planetByKey(chart, 'moon');

	const rising = RISING_FRAGMENTS[chart.ascSignIndex] ?? '';
	const sunText = sun ? (SUN_FRAGMENTS[sun.signIndex] ?? '') : '';
	const moonText = moon ? (MOON_FRAGMENTS[moon.signIndex] ?? '') : '';

	return {
		rising,
		sun: sunText,
		moon: moonText,
		wordCount: countWords([rising, sunText, moonText].join(' '))
	};
}

export function buildFullReading(chart: CastChart): FullReading {
	const short = buildShortReading(chart);

	// Loaded wedges: stelliums (two or more planets in one sign) and occupied
	// opposition axes (planets in both signs of an opposite pair).
	const bySign = new Map<number, Placement[]>();
	for (const p of chart.planets) {
		const list = bySign.get(p.signIndex) ?? [];
		list.push(p);
		bySign.set(p.signIndex, list);
	}

	const constructedLoaded: string[] = [];
	let hasStellium = false;
	for (let index = 0; index < 12; index++) {
		const planets = bySign.get(index) ?? [];
		if (planets.length >= 2) {
			hasStellium = true;
			const sign = SIGNS[index];
			constructedLoaded.push(
				fillTemplate(STELLIUM_TEMPLATE, {
					sign: sign.name,
					planets: joinNames(planets.map((p) => p.name)),
					bodyRegion: sign.bodyRegion,
					phrase: sign.phrase
				})
			);
		}
	}

	const occupiedSigns = new Set(chart.planets.map((p) => p.signIndex));
	for (let index = 0; index < 6; index++) {
		const opposite = index + 6;
		if (occupiedSigns.has(index) && occupiedSigns.has(opposite)) {
			const signA = SIGNS[index];
			const signB = SIGNS[opposite];
			constructedLoaded.push(
				fillTemplate(OPPOSITION_AXIS_TEMPLATE, {
					signA: signA.name,
					signB: signB.name,
					phraseA: signA.phrase,
					phraseB: signB.phrase,
					bodyA: signA.bodyRegion,
					bodyB: signB.bodyRegion
				})
			);
		}
	}

	const loadedWedges = constructedLoaded.length > 0 ? constructedLoaded : [NO_LOADED_TEMPLATE];
	const loadedWedgesHeading = hasStellium ? LOADED_WEDGES_TITLE : PLANETS_TITLE;

	const planetPlacements: string[] = [];
	for (const key of PERSONAL_PLANETS) {
		const placement = planetByKey(chart, key);
		if (!placement) continue;
		const fragment = PLANET_IN_SIGN_FRAGMENTS[key][placement.signIndex];
		if (fragment) planetPlacements.push(fragment);
	}

	// Strongest three aspects: tightest orbs first.
	const allAspects = computeAspects(chart.planets)
		.map((aspect, order) => ({ aspect, order }))
		.sort((a, b) => a.aspect.orb - b.aspect.orb || a.order - b.order)
		.map((entry) => entry.aspect)
		.slice(0, 3);

	const aspectTexts: string[] =
		allAspects.length === 0
			? [NO_ASPECTS_FRAGMENT]
			: allAspects
					.map((aspect, index) => {
						const planetA = planetByKey(chart, aspect.a);
						const planetB = planetByKey(chart, aspect.b);
						if (!planetA || !planetB) return '';
						const signA = SIGNS[planetA.signIndex];
						const signB = SIGNS[planetB.signIndex];
						const templates =
							aspect.type === 'conjunction' && planetA.signIndex === planetB.signIndex
								? CONJUNCTION_SAME_SIGN_FRAGMENTS
								: ASPECT_FRAGMENTS[aspect.type];
						const template = templates[index % templates.length] ?? templates[0] ?? '';
						return fillTemplate(template, {
							a: PLANET_BY_KEY[aspect.a].name,
							b: PLANET_BY_KEY[aspect.b].name,
							signA: signA.name,
							signB: signB.name,
							phraseA: signA.phrase,
							phraseB: signB.phrase,
							bodyA: signA.bodyRegion,
							bodyB: signB.bodyRegion
						});
					})
					.filter(Boolean);

	// Constitution: sum the Qumran light:dark ratios across each occupied sign once.
	const sortedOccupied = [...occupiedSigns].sort((a, b) => a - b);
	let totalLight = 0;
	let totalDark = 0;
	for (const index of sortedOccupied) {
		const [lightPart, darkPart] = SIGNS[index].lightRatio.split(':').map(Number);
		if (Number.isFinite(lightPart) && Number.isFinite(darkPart)) {
			totalLight += lightPart;
			totalDark += darkPart;
		}
	}
	const totalParts = totalLight + totalDark;
	const lightPct = totalParts > 0 ? Math.round((totalLight / totalParts) * 100) : 50;
	const constitutionKey = lightPct >= 55 ? 'light' : lightPct <= 45 ? 'dark' : 'balanced';
	const constitution = fillTemplate(CONSTITUTION_TEMPLATES[constitutionKey], {
		light: totalLight,
		dark: totalDark,
		pct: lightPct
	});

	// The Body: unique occupied regions linked into the body atlas.
	const bodyLinks: ReadingBodyLink[] = sortedOccupied.map((index) => {
		const sign = SIGNS[index];
		return {
			region: sign.bodyRegion,
			view: sign.bodyView,
			href: sign.bodyHref
		};
	});
	const bodyIntro = fillTemplate(BODY_INTRO_TEMPLATE, { count: bodyLinks.length });

	const axis = AXIS_FRAGMENTS[chart.ascSignIndex] ?? '';

	const wordCount = countWords(
		[
			short.rising,
			short.sun,
			short.moon,
			...loadedWedges,
			PLANETS_LEAD,
			...planetPlacements,
			...aspectTexts,
			constitution,
			bodyIntro,
			...bodyLinks.map((link) => link.region),
			axis
		].join(' ')
	);

	return {
		rising: short.rising,
		sun: short.sun,
		moon: short.moon,
		loadedWedgesHeading,
		loadedWedges,
		planetsLead: PLANETS_LEAD,
		planetPlacements,
		aspects: aspectTexts,
		constitution,
		bodyIntro,
		bodyLinks,
		axis,
		wordCount
	};
}
