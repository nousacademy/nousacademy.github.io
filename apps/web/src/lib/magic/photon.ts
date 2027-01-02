/**
 * Photon (Komoot) birthplace autocomplete client.
 *
 * Endpoint: https://photon.komoot.io/api/?q={query}&limit=6&lang=en
 * Photon is free and keyless; results are cached in memory per session to keep
 * repeat queries from refetching. Place text typed by the user is sent only to
 * Photon for lookup; it is never sent to our own API.
 */

export type PhotonPlace = {
	id: string;
	name: string;
	state: string;
	country: string;
	label: string;
	lat: number;
	lon: number;
	osmValue: string;
};

const PHOTON_ENDPOINT = 'https://photon.komoot.io/api/';
const PHOTON_TIMEOUT_MS = 5000;
const PHOTON_LIMIT = 6;
const CACHE_LIMIT = 100;

const PLACE_TYPES = new Set(['city', 'town', 'village', 'hamlet', 'suburb', 'county', 'state']);

const cache = new Map<string, PhotonPlace[]>();

export function normalizePhotonQuery(query: string): string {
	return query.trim().replace(/\s+/g, ' ').toLowerCase();
}

function asText(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

function normalizeFeature(feature: unknown): PhotonPlace | null {
	if (!feature || typeof feature !== 'object') return null;
	const f = feature as {
		geometry?: { coordinates?: unknown };
		properties?: Record<string, unknown>;
	};
	const coords = f.geometry?.coordinates;
	if (!Array.isArray(coords) || coords.length < 2) return null;
	const lon = Number(coords[0]);
	const lat = Number(coords[1]);
	if (
		!Number.isFinite(lon) ||
		!Number.isFinite(lat) ||
		lon < -180 ||
		lon > 180 ||
		lat < -90 ||
		lat > 90
	) {
		return null;
	}

	const props = f.properties ?? {};
	const osmValue = asText(props.osm_value).toLowerCase();
	if (!PLACE_TYPES.has(osmValue)) return null;

	const name = asText(props.name) || asText(props.city);
	if (!name) return null;
	const state = asText(props.state) || asText(props.county);
	const country = asText(props.country);
	const label = [name, state, country].filter(Boolean).join(', ');

	return {
		id: `${osmValue}:${lon.toFixed(5)},${lat.toFixed(5)}:${label}`,
		name,
		state,
		country,
		label,
		lat,
		lon,
		osmValue
	};
}

export function normalizePhotonResponse(data: unknown): PhotonPlace[] {
	if (!data || typeof data !== 'object') return [];
	const features = (data as { features?: unknown }).features;
	if (!Array.isArray(features)) return [];
	const out: PhotonPlace[] = [];
	const seen = new Set<string>();
	for (const feature of features) {
		const place = normalizeFeature(feature);
		if (!place) continue;
		const key = `${place.osmValue}|${place.name}|${place.state}|${place.country}|${place.lat.toFixed(
			3
		)}|${place.lon.toFixed(3)}`;
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(place);
	}
	return out;
}

export function getCachedPhotonPlaces(query: string): PhotonPlace[] | undefined {
	return cache.get(normalizePhotonQuery(query));
}

export async function searchPhotonPlaces(
	query: string,
	outerSignal?: AbortSignal
): Promise<PhotonPlace[]> {
	const key = normalizePhotonQuery(query);
	if (key.length < 3) return [];
	const cached = cache.get(key);
	if (cached) return cached;

	if (outerSignal?.aborted) {
		throw new DOMException('Place search aborted', 'AbortError');
	}

	const controller = new AbortController();
	let timedOut = false;
	const onOuterAbort = () => controller.abort();
	outerSignal?.addEventListener('abort', onOuterAbort, { once: true });
	const timeout = setTimeout(() => {
		timedOut = true;
		controller.abort();
	}, PHOTON_TIMEOUT_MS);

	try {
		const url = `${PHOTON_ENDPOINT}?q=${encodeURIComponent(
			query.trim()
		)}&limit=${PHOTON_LIMIT}&lang=en`;
		const res = await fetch(url, {
			signal: controller.signal,
			headers: { Accept: 'application/json' }
		});
		if (!res.ok) throw new Error(`Place search failed (${res.status})`);
		const data: unknown = await res.json();
		const places = normalizePhotonResponse(data);
		if (cache.size >= CACHE_LIMIT) {
			const oldest = cache.keys().next().value;
			if (oldest !== undefined) cache.delete(oldest);
		}
		cache.set(key, places);
		return places;
	} catch (err) {
		if (outerSignal?.aborted) {
			throw new DOMException('Place search aborted', 'AbortError');
		}
		if (timedOut) throw new Error('Place search timed out');
		throw err;
	} finally {
		clearTimeout(timeout);
		outerSignal?.removeEventListener('abort', onOuterAbort);
	}
}
