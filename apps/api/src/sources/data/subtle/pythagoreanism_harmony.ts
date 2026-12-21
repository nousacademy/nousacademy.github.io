import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'pythagoreanism_harmony',
    label: 'Pythagoreanism — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:pythagoreanism', 'motif:tetraktys'],
            title: 'Head — Nous, Number & the Tetraktys',
            description:
                'Number as principle. The tetraktys, 1+2+3+4=10, the decade, source of nature in the oath. Harmonia, ratio, governs the whole soul and cosmos, not the head alone, placed here by altitude as knowing. Much of this account comes from late sources, Iamblichus and Diogenes Laertius, not Pythagoras himself, who wrote nothing.'
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:pythagoreanism', 'motif:katharsis'],
            title: 'Thoracic — Psyche, Breath & Music',
            description:
                'Psyche as harmony of the body, purified by music. Modes and rhythms retune the soul as strings are retuned, breath and chest carrying song. Katharsis here is tuning, not washing, feeling brought into ratio.'
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:pythagoreanism', 'motif:transmigration'],
            title: 'Lower Body — Soma, Diet, Silence & Return',
            description:
                'The body disciplined by diet, silence, and daily self examination, because psyche transmigrates, human to animal and back, kinship of all living things. What the lower body eats and does binds or frees the soul for its next form.'
        }
    ]
};
