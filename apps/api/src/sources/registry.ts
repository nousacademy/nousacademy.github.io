import { missingParam, invalidParam, internalError } from '../utils/http';
import type { SourceModule } from './types';
import { SOURCE_META, type SourceId } from './constants';
import type { BodymapDataset } from './data/types';
import { makeSource } from './utils/makeSource';

export { SOURCE_META };

/**
 * A source can cover multiple views: combine its front, optional back, head,
 * and subtle entities into one dataset. Wiring only matches the ids present in
 * the current view's SVG, so each view activates its own nodes/regions. Entity
 * ids must stay unique across the combined set (makeSource enforces this).
 */
function combine(
  front: BodymapDataset,
  back: BodymapDataset | undefined,
  head: BodymapDataset,
  subtle: BodymapDataset
): BodymapDataset {
  return {
    ...front,
    entities: [
      ...front.entities.map((e) => ({ ...e, view: 'front' as const })),
      ...(back?.entities.map((e) => ({ ...e, view: 'back' as const })) ?? []),
      ...head.entities.map((e) => ({ ...e, view: 'head' as const })),
      ...subtle.entities.map((e) => ({ ...e, view: 'subtle' as const }))
    ]
  };
}

// Lazy dataset loaders (only load what’s requested).
// Typed as Record<SourceId, ...> so TS fails if SOURCE_IDS gains an id
// without a loader.
export const DATASET_LOADERS: Record<SourceId, () => Promise<BodymapDataset>> = {
  sefer_yetzirah: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/sefer_yetzirah'),
      import('./data/back/sefer_yetzirah'),
      import('./data/head/sefer_yetzirah'),
      import('./data/subtle/sefer_yetzirah')
    ]);
    return combine(front.seferYetzirah, back.seferYetzirahBackDataset, head.headDataset, subtle.subtleDataset);
  },
  hekhalot: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/hekhalot'),
      import('./data/back/hekhalot'),
      import('./data/head/hekhalot'),
      import('./data/subtle/hekhalot')
    ]);
    return combine(front.hekhalot, back.hekhalotBackDataset, head.headDataset, subtle.subtleDataset);
  },
  phaedrus: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/phaedrus'),
      import('./data/back/phaedrus'),
      import('./data/head/phaedrus'),
      import('./data/subtle/phaedrus')
    ]);
    return combine(front.phaedrus, back.phaedrusBackDataset, head.headDataset, subtle.subtleDataset);
  },
  homer_odyssey: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/homer_odyssey'),
      import('./data/head/homer_odyssey'),
      import('./data/subtle/homer_odyssey')
    ]);
    return combine(front.homerOdyssey, undefined, head.headDataset, subtle.subtleDataset);
  },
  orphic: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/orphic'),
      import('./data/head/orphic'),
      import('./data/subtle/orphic')
    ]);
    return combine(front.orphic, undefined, head.headDataset, subtle.subtleDataset);
  },
  dionysian: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/dionysian'),
      import('./data/head/dionysian'),
      import('./data/subtle/dionysian')
    ]);
    return combine(front.dionysian, undefined, head.headDataset, subtle.subtleDataset);
  },
  eleusinian: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/eleusinian'),
      import('./data/head/eleusinian'),
      import('./data/subtle/eleusinian')
    ]);
    return combine(front.eleusinian, undefined, head.headDataset, subtle.subtleDataset);
  },
  egyptian_book_of_the_dead: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/egyptian_book_of_the_dead'),
      import('./data/back/egyptian_book_of_the_dead'),
      import('./data/head/egyptian_book_of_the_dead'),
      import('./data/subtle/egyptian_book_of_the_dead')
    ]);
    return combine(front.egyptianBookOfTheDead, back.egyptianBookOfTheDead, head.headDataset, subtle.subtleDataset);
  },
  tibetan_book_of_the_dead: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/tibetan_book_of_the_dead'),
      import('./data/back/tibetan_book_of_the_dead'),
      import('./data/head/tibetan_book_of_the_dead'),
      import('./data/subtle/tibetan_book_of_the_dead')
    ]);
    return combine(front.tibetanBookOfTheDead, back.tibetanBookOfTheDead, head.headDataset, subtle.subtleDataset);
  },
  qigong: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/qigong'),
      import('./data/back/qigong'),
      import('./data/head/qigong'),
      import('./data/subtle/qigong')
    ]);
    return combine(front.qigong, back.qigongBackDataset, head.headDataset, subtle.subtleDataset);
  },
  plutarch_isis_osiris: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/plutarch_isis_osiris'),
      import('./data/head/plutarch_isis_osiris'),
      import('./data/subtle/plutarch_isis_osiris')
    ]);
    return combine(front.plutarchIsisOsiris, undefined, head.headDataset, subtle.subtleDataset);
  },
  neoplatonism: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/neoplatonism'),
      import('./data/back/neoplatonism'),
      import('./data/head/neoplatonism'),
      import('./data/subtle/neoplatonism')
    ]);
    return combine(front.neoplatonism, back.neoplatonismBackDataset, head.headDataset, subtle.subtleDataset);
  },
  mysteries_of_isis: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/mysteries_of_isis'),
      import('./data/head/mysteries_of_isis'),
      import('./data/subtle/mysteries_of_isis')
    ]);
    return combine(front.mysteriesOfIsis, undefined, head.headDataset, subtle.subtleDataset);
  },
  pythagoreanism_harmony: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/pythagoreanism_harmony'),
      import('./data/head/pythagoreanism_harmony'),
      import('./data/subtle/pythagoreanism_harmony')
    ]);
    return combine(front.pythagoreanHarmony, undefined, head.headDataset, subtle.subtleDataset);
  },
  mithraism_mysteries: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/mithraic_mysteries'),
      import('./data/head/mithraic_mysteries'),
      import('./data/subtle/mithraic_mysteries')
    ]);
    return combine(front.mithraismMysteriesDataset, undefined, head.headDataset, subtle.subtleDataset);
  },
  gnosticism_pleroma_kenoma: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/gnosticism_pleroma_kenoma'),
      import('./data/head/gnosticism_pleroma_kenoma'),
      import('./data/subtle/gnosticism_pleroma_kenoma')
    ]);
    return combine(front.gnosticismPleromaKenoma, undefined, head.headDataset, subtle.subtleDataset);
  },
  vedic: async () => {
    const [front, back, head, subtle] = await Promise.all([
      import('./data/front/vedic'),
      import('./data/back/vedic'),
      import('./data/head/vedic'),
      import('./data/subtle/vedic')
    ]);
    return combine(front.vedic, back.vedic, head.headDataset, subtle.subtleDataset);
  },
  qumran_zodiac: async () => {
    const [front, head, subtle] = await Promise.all([
      import('./data/front/qumran'),
      import('./data/head/qumran'),
      import('./data/subtle/qumran')
    ]);
    return combine(front.qumranZodiac, undefined, head.headDataset, subtle.subtleDataset);
  },
  plato_republic: async () => {
    const subtle = await import('./data/subtle/plato_republic');
    return {
      id: subtle.subtleDataset.id,
      label: SOURCE_META.plato_republic.label,
      entities: subtle.subtleDataset.entities.map((e) => ({ ...e, view: 'subtle' as const }))
    };
  }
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

