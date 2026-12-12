import type { BodymapDataset } from '../types';

export const phaedrusBackDataset: BodymapDataset = {
    id: 'phaedrus',
    label: 'Phaedrus — Charioteer, Winged Regrowth & Upper Ascent',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:platonism', 'source:plato-phaedrus', 'motif:charioteer-nous'],
            title: 'Posterior Skull & Crown — Hegemonic Seat of the Charioteer',
            description:
                'Covers the upper head and rear cranium corresponding to the governing intelligence (charioteer / nous) that guides the paired horses of the soul toward intelligible being above the heavens.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'posterior_trunk_limbs',
            tags: ['tradition:platonism', 'source:plato-phaedrus', 'motif:wing-sprouting'],
            title: 'Scapulae — Regrowth of the Soul’s Wings',
            description:
                'Covers the shoulder blades where the soul’s plumage (pteron) swells, throbs, and sprouts anew when nourished by beauty and recollection (anamnesis) of the Forms.',
            contains: ['left_scapula', 'right_scapula']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:platonism', 'source:plato-phaedrus', 'motif:hyperuranian-ascent'],
            title: 'Crown Vertex — Upward Orientation Toward the Hyperuranian',
            description:
                'Marks the highest point of the head in the soul’s upward reach toward the region above the heavens (hyperouranios topos) where true being and beauty are contemplated.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:platonism', 'source:plato-phaedrus', 'motif:charioteer-reins'],
            title: 'Occipital Base — Rear Cranial Balance of the Charioteer',
            description:
                'Marks the posterior base of the skull along the upper governing axis as the charioteer moderates the spirited and appetitive horses.'
        },
        {
            type: 'node',
            id: 'left_scapula',
            tags: ['tradition:platonism', 'source:plato-phaedrus', 'motif:left-wing-growth'],
            title: 'Left Scapula — Left Wing-Germ & Swelling Plume',
            description:
                'Represents the left dorsal shoulder region where the soul’s wing-roots swell and push outward upon encountering earthly beauty that recalls the divine.'
        },
        {
            type: 'node',
            id: 'right_scapula',
            tags: ['tradition:platonism', 'source:plato-phaedrus', 'motif:right-wing-growth'],
            title: 'Right Scapula — Right Wing-Germ & Swelling Plume',
            description:
                'Represents the right dorsal shoulder region paired with the left scapula as the soul’s wings grow to lift the heavy downward pull of embodiment.'
        }
    ]
};