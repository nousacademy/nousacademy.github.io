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
  'homer_odyssey',
  'orphic',
  'dionysian',
  'eleusinian',
  'book_of_the_dead',
  'tibetan_book_of_the_dead',
  'qigong',
  'plutarch_isis_osiris',
  'neoplatonism_microcosm',
  'mysteries_of_isis',
  'pythagoreanism_harmony',
  'mithraism_mysteries',
  'gnosticism_pleroma_kenoma',
  'qigong_back'
] as const;

export type SourceId = (typeof SOURCE_IDS)[number];

export type RegionKey = 'front' | 'back' | 'brain';

export type SourceMeta = {
  label: string;
  regions: RegionKey[];
};

export const SOURCE_META: Record<SourceId, SourceMeta> = {
  sefer_yetzirah: {
    label: 'Sefer Yetzirah',
    regions: ['front']
  },
  phaedrus: {
    label: 'Plato — Phaedrus',
    regions: ['front']
  },
  hekhalot: {
    label: 'Hekhalot Literature',
    regions: ['front']
  },
  homer_odyssey: {
    label: 'Homer — The Odyssey',
    regions: ['front']
  },
  orphic: {
    label: 'Orphic Tradition',
    regions: ['front']
  },
  dionysian: {
    label: 'Dionysian Tradition',
    regions: ['front']
  },
  eleusinian: {
    label: 'Eleusinian Mysteries',
    regions: ['front']
  },
  book_of_the_dead: {
    label: 'Egyptian Book of the Dead',
    regions: ['front']
  },
  tibetan_book_of_the_dead: {
    label: 'Tibetan Book of the Dead (Bardo Thödol)',
    regions: ['front']
  },
  qigong: {
    label: 'Classical Chinese Qigong & Yangsheng',
    regions: ['front']
  },
  plutarch_isis_osiris: {
    label: 'Plutarch — Isis & Osiris',
    regions: ['front']
  },
  neoplatonism_microcosm: {
    label: 'Neoplatonism — Microcosm',
    regions: ['front']
  },
  mysteries_of_isis: {
    label: 'Mysteries of Isis',
    regions: ['front']
  },
  pythagoreanism_harmony: {
    label: 'Pythagoreanism — Harmonia & Ratio',
    regions: ['front']
  },
  mithraism_mysteries: {
    label: 'Mithraism — Seven Grades & Tauroctony',
    regions: ['front']
  },
  gnosticism_pleroma_kenoma: {
    label: 'Gnosticism — Pneuma, Psyche & Hyle',
    regions: ['front']
  },
  qigong_back: {
    label: 'Qigong — Governing Vessel (Du Mai), Three Gates & Grounding',
    regions: ['back']
  }
};
