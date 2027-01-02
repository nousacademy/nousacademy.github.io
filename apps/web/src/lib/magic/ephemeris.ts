/**
 * Compact low-precision ephemeris for the Thema calculator.
 *
 * Based on the classic Keplerian-element formulation (valid roughly 1800–2100),
 * with the principal lunar and Jupiter/Saturn perturbations. Accuracy is on the
 * order of a few arcminutes for the Sun and planets and ~1–2 arcminutes for the
 * Moon — ample for sign, degree, house and whole-sign chart work.
 *
 * Everything runs locally; nothing here touches the network.
 */

export type PlanetKey = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';

export type PlanetLongitude = {
	key: PlanetKey;
	longitude: number;
	retrograde: boolean;
};

export type Chart = {
	planets: PlanetLongitude[];
	ascendant: number;
	midheaven: number;
};

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);
const tan = (deg: number) => Math.tan(deg * RAD);
const atan2 = (y: number, x: number) => Math.atan2(y, x) * DEG;

export function norm360(deg: number): number {
	const n = deg % 360;
	return n < 0 ? n + 360 : n;
}

function signedDelta(deg: number): number {
	let d = norm360(deg);
	if (d > 180) d -= 360;
	return d;
}

/** Solve Kepler's equation M = E - e sin E (degrees in, degrees out). */
function solveKepler(M: number, e: number): number {
	let E = M + e * DEG * sin(M) * (1 + e * cos(M));
	for (let i = 0; i < 10; i++) {
		const dM = M - (E - e * DEG * sin(E));
		const dE = dM / (1 - e * cos(E));
		E += dE;
		if (Math.abs(dE) < 1e-9) break;
	}
	return E;
}

type OrbitalElements = {
	N: number;
	i: number;
	w: number;
	a: number;
	e: number;
	M: number;
};

function orbitPosition(el: OrbitalElements) {
	const E = solveKepler(el.M, el.e);
	const xv = el.a * (cos(E) - el.e);
	const yv = el.a * Math.sqrt(1 - el.e * el.e) * sin(E);
	const v = atan2(yv, xv);
	const r = Math.sqrt(xv * xv + yv * yv);
	return { v, r };
}

function heliocentricFromElements(el: OrbitalElements) {
	const { v, r } = orbitPosition(el);
	const vw = v + el.w;
	const xh = r * (cos(el.N) * cos(vw) - sin(el.N) * sin(vw) * cos(el.i));
	const yh = r * (sin(el.N) * cos(vw) + cos(el.N) * sin(vw) * cos(el.i));
	const zh = r * sin(vw) * sin(el.i);
	return { x: xh, y: yh, z: zh, r };
}

function sunPosition(d: number) {
	const w = 282.9404 + 4.70935e-5 * d;
	const e = 0.016709 - 1.151e-9 * d;
	const M = norm360(356.047 + 0.9856002585 * d);
	const E = solveKepler(M, e);
	const xv = cos(E) - e;
	const yv = Math.sqrt(1 - e * e) * sin(E);
	const v = atan2(yv, xv);
	const r = Math.sqrt(xv * xv + yv * yv);
	const lon = norm360(v + w);
	return { lon, r, x: r * cos(lon), y: r * sin(lon), M, w };
}

function moonLongitude(d: number, sunMeanLon: number): number {
	const N = 125.1228 - 0.0529538083 * d;
	const i = 5.1454;
	const w = 318.0634 + 0.1643573223 * d;
	const a = 60.2666;
	const e = 0.0549;
	const M = norm360(115.3654 + 13.0649929509 * d);

	const E = solveKepler(M, e);
	const xv = a * (cos(E) - e);
	const yv = a * Math.sqrt(1 - e * e) * sin(E);
	const v = atan2(yv, xv);
	const r = Math.sqrt(xv * xv + yv * yv);
	const vw = v + w;

	const xh = r * (cos(N) * cos(vw) - sin(N) * sin(vw) * cos(i));
	const yh = r * (sin(N) * cos(vw) + cos(N) * sin(vw) * cos(i));
	let lon = atan2(yh, xh);

	const Mm = M;
	const Ms = norm360(356.047 + 0.9856002585 * d);
	const Lm = norm360(Mm + w + N);
	const D = norm360(Lm - sunMeanLon);
	const F = norm360(Lm - N);

	lon +=
		-1.274 * sin(Mm - 2 * D) +
		0.658 * sin(2 * D) -
		0.186 * sin(Ms) -
		0.059 * sin(2 * Mm - 2 * D) -
		0.057 * sin(Mm - 2 * D + Ms) +
		0.053 * sin(Mm + 2 * D) +
		0.046 * sin(2 * D - Ms) +
		0.041 * sin(Mm - Ms) -
		0.035 * sin(D) -
		0.031 * sin(Mm + Ms) -
		0.015 * sin(2 * F - 2 * D) +
		0.011 * sin(Mm - 4 * D);

	return norm360(lon);
}

function planetHeliocentric(key: Exclude<PlanetKey, 'sun' | 'moon'>, d: number) {
	let el: OrbitalElements;
	switch (key) {
		case 'mercury':
			el = {
				N: 48.3313 + 3.24587e-5 * d,
				i: 7.0047 + 5.0e-8 * d,
				w: 29.1241 + 1.01444e-5 * d,
				a: 0.387098,
				e: 0.205635 + 5.59e-10 * d,
				M: norm360(168.6562 + 4.0923344368 * d)
			};
			break;
		case 'venus':
			el = {
				N: 76.6799 + 2.4659e-5 * d,
				i: 3.3946 + 2.75e-8 * d,
				w: 54.891 + 1.38374e-5 * d,
				a: 0.72333,
				e: 0.006773 - 1.302e-9 * d,
				M: norm360(48.0052 + 1.6021302244 * d)
			};
			break;
		case 'mars':
			el = {
				N: 49.5574 + 2.11081e-5 * d,
				i: 1.8497 - 1.78e-8 * d,
				w: 286.5016 + 2.92961e-5 * d,
				a: 1.523688,
				e: 0.093405 + 2.516e-9 * d,
				M: norm360(18.6021 + 0.5240207766 * d)
			};
			break;
		case 'jupiter':
			el = {
				N: 100.4542 + 2.76854e-5 * d,
				i: 1.303 - 1.557e-7 * d,
				w: 273.8777 + 1.64505e-5 * d,
				a: 5.20256,
				e: 0.048498 + 4.469e-9 * d,
				M: norm360(19.895 + 0.0830853001 * d)
			};
			break;
		case 'saturn':
			el = {
				N: 113.6634 + 2.3898e-5 * d,
				i: 2.4886 - 1.081e-7 * d,
				w: 339.3939 + 2.97661e-5 * d,
				a: 9.55475,
				e: 0.055546 - 9.499e-9 * d,
				M: norm360(316.967 + 0.0334442282 * d)
			};
			break;
	}

	const h = heliocentricFromElements(el);

	if (key === 'jupiter' || key === 'saturn') {
		const Mj = norm360(19.895 + 0.0830853001 * d);
		const Ms = norm360(316.967 + 0.0334442282 * d);
		let lonPert = 0;
		let latPert = 0;

		if (key === 'jupiter') {
			lonPert =
				-0.332 * sin(2 * Mj - 5 * Ms - 67.6) -
				0.056 * sin(2 * Mj - 2 * Ms + 21) +
				0.042 * sin(3 * Mj - 5 * Ms + 21) -
				0.036 * sin(Mj - 2 * Ms) +
				0.022 * cos(Mj - Ms) +
				0.023 * sin(2 * Mj - 3 * Ms + 52) -
				0.016 * sin(Mj - 5 * Ms - 69);
			latPert = -0.044 * sin(2 * Mj - 4 * Ms - 2) + 0.014 * sin(Mj - 3 * Ms + 32);
		} else {
			lonPert =
				0.812 * sin(2 * Mj - 5 * Ms - 67.6) -
				0.229 * cos(2 * Mj - 4 * Ms - 2) +
				0.119 * sin(Mj - 2 * Ms - 3) +
				0.046 * sin(2 * Mj - 6 * Ms - 69) +
				0.014 * sin(Mj - 3 * Ms + 32);
			latPert = 0.018 * sin(2 * Mj - 6 * Ms - 49) - 0.005 * sin(Mj - 2 * Ms - 3);
		}

		let lon = atan2(h.y, h.x) + lonPert;
		const lat = atan2(h.z, Math.sqrt(h.x * h.x + h.y * h.y)) + latPert;
		const r = h.r;
		return {
			x: r * cos(lon) * cos(lat),
			y: r * sin(lon) * cos(lat),
			z: r * sin(lat)
		};
	}

	return h;
}

function planetLongitudeAt(key: PlanetKey, d: number): number {
	const sun = sunPosition(d);
	if (key === 'sun') return sun.lon;
	if (key === 'moon') return moonLongitude(d, norm360(sun.M + sun.w));

	const h = planetHeliocentric(key, d);
	const xg = h.x + sun.x;
	const yg = h.y + sun.y;
	return norm360(atan2(yg, xg));
}

/** Julian day from a UTC millisecond timestamp. */
export function julianDayFromUtcMs(utcMs: number): number {
	return utcMs / 86400000 + 2440587.5;
}

export function computePlanets(utcMs: number): PlanetLongitude[] {
	const jd = julianDayFromUtcMs(utcMs);
	const d = jd - 2451543.5;

	const keys: PlanetKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];

	return keys.map((key) => {
		const longitude = planetLongitudeAt(key, d);
		let retrograde = false;
		// Sun and Moon are never marked retrograde in horoscopy.
		if (key !== 'sun' && key !== 'moon') {
			const before = planetLongitudeAt(key, d - 1);
			const after = planetLongitudeAt(key, d + 1);
			retrograde = signedDelta(after - before) < 0;
		}
		return { key, longitude, retrograde };
	});
}

/** Compute the seven traditional planets plus Ascendant and Midheaven. */
export function computeChart(utcMs: number, latitude: number, longitude: number): Chart {
	const planets = computePlanets(utcMs);
	const jd = julianDayFromUtcMs(utcMs);
	const T = (jd - 2451545.0) / 36525.0;

	let gmst =
		280.46061837 +
		360.98564736629 * (jd - 2451545.0) +
		0.000387933 * T * T -
		(T * T * T) / 38710000.0;
	gmst = norm360(gmst);
	const lst = norm360(gmst + longitude);

	const eps = 23.439291 - 0.0130042 * T;
	const ramc = lst * RAD;
	const latClamped = Math.max(-89.5, Math.min(89.5, latitude));
	const latRad = latClamped * RAD;
	const epsRad = eps * RAD;

	const ascRaw =
		Math.atan2(
			-Math.cos(ramc),
			Math.sin(ramc) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad)
		) * DEG;
	const ascendant = norm360(ascRaw + 180);

	const mcRaw = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(epsRad)) * DEG;
	const midheaven = norm360(mcRaw);

	return { planets, ascendant, midheaven };
}
