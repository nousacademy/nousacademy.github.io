/**
 * Shared source-of-truth for dataset sources, used by BOTH apps:
 *   - apps/api  → registry + Zod enum
 *   - apps/web  → dropdown options + SourceId type
 *
 * Adding a source:
 *   1. add its id + meta here
 *   2. add its lazy loader to apps/api/src/sources/registry.ts
 *   3. add the dataset file under apps/api/src/sources/data/
 *
 * The API still serves GET /api/v1/sources (labels, regions, counts) and the web
 * app refreshes the dropdown from it, but the option list is available offline
 * from this file.
 */
export const SOURCE_IDS = [
  'sefer_yetzirah',
  'hekhalot',
  'phaedrus',
  'plato_republic',
  'homer_odyssey',
  'orphic',
  'dionysian',
  'eleusinian',
  'egyptian_book_of_the_dead',
  'tibetan_book_of_the_dead',
  'qigong',
  'plutarch_isis_osiris',
  'neoplatonism',
  'mysteries_of_isis',
  'pythagoreanism_harmony',
  'mithraism_mysteries',
  'gnosticism_pleroma_kenoma',
  'vedic',
  'qumran_zodiac'
] as const;

export type SourceId = (typeof SOURCE_IDS)[number];

export const REGION_KEYS = ['front', 'back', 'head', 'subtle'] as const;

export type RegionKey = (typeof REGION_KEYS)[number];

export function normalizeRegionKey(value: string): RegionKey | null {
  return (REGION_KEYS as readonly string[]).includes(value) ? (value as RegionKey) : null;
}

export type SourceMeta = {
  label: string;
  regions: RegionKey[];
};

export const SOURCE_META: Record<SourceId, SourceMeta> = {
  sefer_yetzirah: {
    label: 'Sefer Yetzirah',
    regions: ['front', 'back', 'head', 'subtle']
  },
  phaedrus: {
    label: 'Plato — Phaedrus & Timaeus',
    regions: ['front', 'back', 'head', 'subtle']
  },
  plato_republic: {
    label: 'Plato — Republic, Ship & City',
    regions: ['subtle']
  },
  hekhalot: {
    label: 'Hekhalot Literature',
    regions: ['front', 'back', 'head', 'subtle']
  },
  homer_odyssey: {
    label: 'Homer — The Odyssey',
    regions: ['front', 'head', 'subtle']
  },
  orphic: {
    label: 'Orphic Tradition',
    regions: ['front', 'head', 'subtle']
  },
  dionysian: {
    label: 'Dionysian Tradition',
    regions: ['front', 'head', 'subtle']
  },
  eleusinian: {
    label: 'Eleusinian Mysteries',
    regions: ['front', 'head', 'subtle']
  },
  egyptian_book_of_the_dead: {
    label: 'Egyptian Book of the Dead',
    regions: ['front', 'back', 'head', 'subtle']
  },
  tibetan_book_of_the_dead: {
    label: 'Tibetan Book of the Dead (Bardo Thödol)',
    regions: ['front', 'back', 'head', 'subtle']
  },
  qigong: {
    label: 'Classical Chinese Qigong & Yangsheng',
    regions: ['front', 'back', 'head', 'subtle']
  },
  plutarch_isis_osiris: {
    label: 'Plutarch — Isis & Osiris',
    regions: ['front', 'head', 'subtle']
  },
  neoplatonism: {
    label: 'Neoplatonism — Microcosm',
    regions: ['front', 'back', 'head', 'subtle']
  },
  mysteries_of_isis: {
    label: 'Mysteries of Isis',
    regions: ['front', 'head', 'subtle']
  },
  pythagoreanism_harmony: {
    label: 'Pythagoreanism — Harmonia & Ratio',
    regions: ['front', 'head', 'subtle']
  },
  mithraism_mysteries: {
    label: 'Mithraism — Seven Grades & Tauroctony',
    regions: ['front', 'head', 'subtle']
  },
  gnosticism_pleroma_kenoma: {
    label: 'Gnosticism — Pneuma, Psyche & Hyle',
    regions: ['front', 'head', 'subtle']
  },
  vedic: {
    label: 'Vedic & Upanishadic — Pranic Winds & Central Axis',
    regions: ['front', 'back', 'head', 'subtle']
  },
  qumran_zodiac: {
    label: 'Qumran Physiognomy & Zodiac Man',
    regions: ['front', 'head', 'subtle']
  }
};
