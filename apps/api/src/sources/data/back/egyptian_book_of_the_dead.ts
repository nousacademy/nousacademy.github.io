import type { BodymapDataset } from '../types';

// Only nodes grounded in Egyptian Book of the
// Dead motifs (Spell 42 limb deifications and Spell 155 Djed-pillar
// spinal/neck stability) are defined, and every `contains` entry matches a
// defined node.
export const egyptianBookOfTheDead: BodymapDataset = {
    id: 'egyptian_book_of_the_dead',
    label: 'Egyptian Book of the Dead — Deified Limbs (Spell 42) & Djed Backbone Stability (Spell 155)',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:egyptian', 'source:book-of-the-dead', 'spell:42'],
            title: 'Posterior Skull & Crown — Deified Head & Hair (Spell 42)',
            description:
                'Covers the upper crown and rear skull aligned with Spell 42’s identification of the head and hair with primeval/divine powers (such as Nun and Ra), securing cranial permanence against decay.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: ['tradition:egyptian', 'source:book-of-the-dead', 'spell:155-djed'],
            title: 'Backbone & Sacrum — Djed Pillar Stability & Vertebral Column',
            description:
                'Tracks the vertebral column and sacral base associated with upright stability, Osirian continuity, and the golden Djed-pillar rite (Spell 155) that restores and upholds the spine.',
            contains: ['thoracic_spine', 'sacrum_coccyx']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:egyptian', 'source:book-of-the-dead', 'spell:42'],
            title: 'Crown Vertex — Primeval Summit of the Head',
            description:
                'Marks the apex of the cranium within the Spell 42 body-part consecration sequence, establishing divine permanence at the summit of the body.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:egyptian', 'source:book-of-the-dead', 'spell:155-djed'],
            title: 'Occipital Base — Upper Neck & Djed Amulet Alignment',
            description:
                'Marks the rear base of the skull near the upper neck/throat zone where the Djed amulet (Spell 155) aligns with the top of the spinal column to steady the deceased.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: ['tradition:egyptian', 'source:book-of-the-dead', 'spell:42-backbone'],
            title: 'Mid-Backbone — Structural Spine & Stability',
            description:
                'Represents the mid-dorsal backbone as an upright, unyielding support in the Spell 42 and Spell 155 traditions of bodily reconstitution.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: ['tradition:egyptian', 'source:book-of-the-dead', 'spell:155-djed'],
            title: 'Sacral Base — Lower Pillar Root',
            description:
                'Marks the lower axial base where the spinal column meets the pelvis, grounding the vertical pillar.'
        }
    ]
};