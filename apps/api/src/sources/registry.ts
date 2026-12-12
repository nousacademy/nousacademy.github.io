import { missingParam, invalidParam, internalError } from '../utils/http';
import type { SourceModule } from './types';
import { SOURCE_META, type SourceId } from './constants';
import type { BodymapDataset } from './data/types';
import { makeSource } from './utils/makeSource';

export { SOURCE_META };

// Lazy dataset loaders (only load what’s requested).
// Typed as Record<SourceId, ...> so TS fails if SOURCE_IDS gains an id
// without a loader.
export const DATASET_LOADERS: Record<SourceId, () => Promise<BodymapDataset>> = {
  sefer_yetzirah: async () => (await import('./data/front/sefer_yetzirah')).seferYetzirah,
  hekhalot: async () => (await import('./data/front/hekhalot')).hekhalot,
  phaedrus: async () => (await import('./data/front/phaedrus')).phaedrus,
  homer_odyssey: async () => (await import('./data/front/homer_odyssey')).homerOdyssey,
  orphic: async () => (await import('./data/front/orphic')).orphic,
  dionysian: async () => (await import('./data/front/dionysian')).dionysian,
  eleusinian: async () => (await import('./data/front/eleusinian')).eleusinian,
  book_of_the_dead: async () =>
    (await import('./data/front/egyptian_book_of_the_dead')).egyptianBookOfTheDead,
  tibetan_book_of_the_dead: async () =>
    (await import('./data/front/tibetan_book_of_the_dead')).tibetanBookOfTheDead,
  qigong: async () => (await import('./data/front/qigong')).qigong,
  plutarch_isis_osiris: async () =>
    (await import('./data/front/plutarch_isis_osiris')).plutarchIsisOsiris,
  neoplatonism_microcosm: async () => (await import('./data/front/neoplatonism')).neoplatonism,
  mysteries_of_isis: async () => (await import('./data/front/mysteries_of_isis')).mysteriesOfIsis,
  pythagoreanism_harmony: async () =>
    (await import('./data/front/pythagoreanism_harmony')).pythagoreanHarmony,
  mithraism_mysteries: async () =>
    (await import('./data/front/mithraic_mysteries')).mithraismMysteriesDataset,
  gnosticism_pleroma_kenoma: async () =>
    (await import('./data/front/gnosticism_pleroma_kenoma')).gnosticismPleromaKenoma,
  posterior_anatomy: async () =>
    (await import('./data/back/posterior_anatomy')).posteriorAnatomy
};

// Cache built SourceModules per isolate
const cache = new Map<string, SourceModule>();

export async function requireSource(searchParams: URLSearchParams): Promise<SourceModule | Response> {
  const raw = searchParams.get('source');
  if (!raw) return missingParam('source');

  const key = raw as SourceId;

  const cached = cache.get(raw);
  if (cached) return cached;

  const loader = DATASET_LOADERS[key] as (() => Promise<BodymapDataset>) | undefined;
  if (!loader) return invalidParam('source', raw, Object.keys(DATASET_LOADERS));

  try {
    const dataset = await loader();
    const module = makeSource(dataset);

    cache.set(raw, module);
    return module;
  } catch (err) {
    return internalError(
      err instanceof Error ? { name: err.name, message: err.message } : err
    );
  }
}

export async function loadSourceById(id: string): Promise<SourceModule> {
	const cached = cache.get(id);
	if (cached) return cached;

	const loader = DATASET_LOADERS[id as SourceId] as
		| (() => Promise<BodymapDataset>)
		| undefined;
	if (!loader) {
		// throw so callers can decide to skip or return 500
		throw new Error(`Unknown source "${id}"`);
	}

	const dataset = await loader();
	const module = makeSource(dataset);

	cache.set(id, module);
	return module;
}


export type { SourceMeta } from './constants';

