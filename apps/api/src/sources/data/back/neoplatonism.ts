import type { BodymapDataset } from '../types';

//  Only nodes grounded in Neoplatonic hierarchy (Plotinus,
// Enneads IV.3; Proclus) are defined
export const neoplatonismBackDataset: BodymapDataset = {
    id: 'neoplatonism',
    label: 'Neoplatonism — Nous, Procession (Proodos) & Reversion (Epistrophe)',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:neoplatonism', 'source:plotinus-enneads', 'motif:spherical-nous'],
            title: 'Posterior Skull & Crown — Cranial Seat of Nous & Reversion',
            description:
                'Covers the upper head and rear cranium corresponding to the spherical/intellective order (nous) and the soul’s upward turning (epistrophe) toward intelligible principles without abandoning its lower bodily care.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: ['tradition:neoplatonism', 'source:proclus-elements', 'motif:vertical-procession'],
            title: 'Spinal Column & Sacrum — Vertical Conduit of Procession & Ordering',
            description:
                'Tracks the axial column as a structural line of procession (proodos) and formative ordering (logoi) extending from upper intellective guidance down into the lower corporeal frame.',
            contains: ['thoracic_spine', 'lumbar_spine', 'sacrum_coccyx']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:neoplatonism', 'source:plotinus-enneads', 'motif:epistrophe-one'],
            title: 'Crown Vertex — Summit of Reversion (Epistrophe)',
            description:
                'Marks the highest point of the head oriented toward higher intelligible contemplation while remaining anchored to the animated body below.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:neoplatonism', 'source:plotinus-enneads', 'motif:nous-soul-hinge'],
            title: 'Occipital Base — Upper Cranial Hinge of Soul & Intellect',
            description:
                'Marks the posterior base of the skull where intellectual turning meets the downward descent of soul-power into bodily form.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: ['tradition:neoplatonism', 'source:proclus-elements', 'motif:unbroken-series'],
            title: 'Mid-Axial Spine — Continuity of Formative Order',
            description:
                'Represents the mid-column segment along the vertical series where formative principles (logoi) structure and hold together corporeal parts.'
        },
        {
            type: 'node',
            id: 'lumbar_spine',
            tags: ['tradition:neoplatonism', 'source:plotinus-enneads', 'motif:lower-animation'],
            title: 'Lower Axial Spine — Lower Corporeal Transmission',
            description:
                'Represents the lower lumbar column along the vertical axis as soul-activity extends downward into denser somatic matter.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: ['tradition:neoplatonism', 'source:plotinus-enneads', 'motif:corporeal-boundary'],
            title: 'Sacral Base — Lower Axial Anchor in Matter',
            description:
                'Marks the base of the axial column where formative ordering meets the lower bodily limit without the soul itself being divided or lost.'
        }
    ]
};