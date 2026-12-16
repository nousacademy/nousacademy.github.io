import { missingParam, invalidParam, internalError } from '../utils/http';
import type { SourceModule } from './types';
import { SOURCE_META, type SourceId } from './constants';
import type { BodymapDataset } from './data/types';
import { makeSource } from './utils/makeSource';

export { SOURCE_META };

/**
 * A source can cover both views: combine its front and back entities into one
 * dataset. Wiring only matches the ids present in the current view's SVG, so
 * each view activates its own nodes. Entity ids must stay unique across the
 * combined set (makeSource enforces this).
 */
function combine(front: BodymapDataset, back: BodymapDataset): BodymapDataset {
  return {
    ...front,
    entities: [
      ...front.entities.map((e) => ({ ...e, view: 'front' as const })),
      ...back.entities.map((e) => ({ ...e, view: 'back' as const }))
    ]
  };
}

// Lazy dataset loaders (only load what’s requested).
// Typed as Record<SourceId, ...> so TS fails if SOURCE_IDS gains an id
// without a loader.
export const DATASET_LOADERS: Record<SourceId, () => Promise<BodymapDataset>> = {
  sefer_yetzirah: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/sefer_yetzirah'),
      import('./data/back/sefer_yetzirah')
    ]);
    return combine(front.seferYetzirah, back.seferYetzirahBackDataset);
  },
  hekhalot: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/hekhalot'),
      import('./data/back/hekhalot')
    ]);
    return combine(front.hekhalot, back.hekhalotBackDataset);
  },
  phaedrus: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/phaedrus'),
      import('./data/back/phaedrus')
    ]);
    return combine(front.phaedrus, back.phaedrusBackDataset);
  },
  homer_odyssey: async () => (await import('./data/front/homer_odyssey')).homerOdyssey,
  orphic: async () => (await import('./data/front/orphic')).orphic,
  dionysian: async () => (await import('./data/front/dionysian')).dionysian,
  eleusinian: async () => (await import('./data/front/eleusinian')).eleusinian,
  egyptian_book_of_the_dead: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/egyptian_book_of_the_dead'),
      import('./data/back/egyptian_book_of_the_dead')
    ]);
    return combine(front.egyptianBookOfTheDead, back.egyptianBookOfTheDead);
  },
  tibetan_book_of_the_dead: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/tibetan_book_of_the_dead'),
      import('./data/back/tibetan_book_of_the_dead')
    ]);
    return combine(front.tibetanBookOfTheDead, back.tibetanBookOfTheDead);
  },
  qigong: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/qigong'),
      import('./data/back/qigong')
    ]);
    return combine(front.qigong, back.qigongBackDataset);
  },
  plutarch_isis_osiris: async () =>
    (await import('./data/front/plutarch_isis_osiris')).plutarchIsisOsiris,
  neoplatonism: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/neoplatonism'),
      import('./data/back/neoplatonism')
    ]);
    return combine(front.neoplatonism, back.neoplatonismBackDataset);
  },
  mysteries_of_isis: async () => (await import('./data/front/mysteries_of_isis')).mysteriesOfIsis,
  pythagoreanism_harmony: async () =>
    (await import('./data/front/pythagoreanism_harmony')).pythagoreanHarmony,
  mithraism_mysteries: async () =>
    (await import('./data/front/mithraic_mysteries')).mithraismMysteriesDataset,
  gnosticism_pleroma_kenoma: async () =>
    (await import('./data/front/gnosticism_pleroma_kenoma')).gnosticismPleromaKenoma,
  vedic: async () => {
    const [front, back] = await Promise.all([
      import('./data/front/vedic'),
      import('./data/back/vedic')
    ]);
    return combine(front.vedic, back.vedic);
  },
  qumran_zodiac: async () => (await import('./data/front/qumran')).qumranZodiac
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

