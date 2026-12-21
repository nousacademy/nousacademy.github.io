import { DATASET_LOADERS, loadSourceById, SOURCE_META } from '../sources/registry';
import { normalizeRegionKey, REGION_KEYS, type RegionKey } from '../sources/constants';
import { invalidParam } from '../utils/http';


export type SourcesResponseItem = {
	id: string;
	label: string;
	regions: string[];
	regionStats: Record<string, RegionStats>;
};


type RegionStats = {
	nodeCount: number;
	regionCount: number;
};

function json(body: unknown, init?: ResponseInit) {
	return new Response(JSON.stringify(body, null, 2), {
		...init,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			...(init?.headers || {})
		}
	});
}

function normalizeETagValue(v: string) {
	return v.trim().replace(/^W\//, '').replace(/^"+|"+$/g, '');
  }
  
  function ifNoneMatchHasETag(inm: string | null, etag: string) {
	if (!inm) return false;
  
	const want = normalizeETagValue(etag);
  
	// If-None-Match can be: W/"x", "x", "x", "y"
	return inm
	  .split(',')
	  .map((s) => normalizeETagValue(s))
	  .some((candidate) => candidate === want);
  }
  

async function computeEtag(obj: unknown) {
	const data = new TextEncoder().encode(JSON.stringify(obj));
	const hash = await crypto.subtle.digest('SHA-256', data);
	const hex = Array.from(new Uint8Array(hash))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
	return `"${hex}"`;
}

export async function handleSources(request: Request): Promise<Response> {
	const url = new URL(request.url);
	const requested = url.searchParams.get('region');
	const region = requested ? normalizeRegionKey(requested) : undefined;
	if (requested && !region) {
		return invalidParam('region', requested, [...REGION_KEYS]);
	}

	const ids = Object.keys(DATASET_LOADERS).sort();

	const sources: SourcesResponseItem[] = [];

	for (const id of ids) {
		try {
			// ✅ fix meta not found
			const meta = (SOURCE_META as Record<string, { label: string; regions: RegionKey[] }>)[id];
			if (!meta) continue;

			// ?region=front|back|head restricts the list to sources available there
			if (region && !meta.regions.includes(region)) continue;

			// loads + zod validates + caches
			const mod = await loadSourceById(id);
			const regions = REGION_KEYS.filter((key) => meta.regions.includes(key));
			const statsRegions: RegionKey[] = region ? [region] : regions;
			const regionStats: Record<string, RegionStats> = {};

			for (const statsRegion of statsRegions) {
				const col = mod.getCollection(statsRegion);
				const entities = col.entities ?? [];

				regionStats[statsRegion] = {
					nodeCount: entities.filter((e) => e.type === 'node').length,
					regionCount: entities.filter((e) => e.type === 'region').length
				};
			}

			sources.push({
				id,
				label: meta.label,
				// When filtering, report only the requested view so the payload
				// is scoped to that region rather than the source's full capability.
				regions: region ? [region] : regions,
				regionStats
			});
		} catch (err) {
			console.error(`Skipping invalid source ${id}`, err);
		}
	}

    sources.sort((a, b) => a.id.localeCompare(b.id));

	const payload = { sources };
	const etag = `"${await computeEtag(JSON.stringify(payload))}"`;


	const inm = request.headers.get('if-none-match');
	if (ifNoneMatchHasETag(inm, etag)) {
		return new Response(null, {
			status: 304,
			headers: {
				ETag: etag,
				'Cache-Control': 'public, max-age=0, s-maxage=3600'
			}
		});
	}

	return json(payload, {
		status: 200,
		headers: {
			ETag: etag,
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
}

