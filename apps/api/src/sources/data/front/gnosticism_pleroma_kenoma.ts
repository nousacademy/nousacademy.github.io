import type { BodymapDataset } from '../types';

// Converted from the original `title`/`view`/`regions`+`nodes` draft to the
// BodymapDataset shape. The torso region originally also listed organs this
// dataset does not define (gall bladder, small intestine, large intestine,
// bladder); makeSource rejects contains-references to unknown ids, so only
// defined nodes remain.
export const gnosticismPleromaKenoma: BodymapDataset = {
    id: 'gnosticism_pleroma_kenoma',
    label: 'Gnosticism — Pneuma, Psyche & Hyle',
    entities: [
        {
            type: 'node',
            id: 'heart',
            tags: [
                'tradition:gnosticism',
                'source:gospel-of-thomas',
                'source:tripartite-tractate',
                'motif:inner-spark'
            ],
            title: 'Heart — Hidden Spark & Psychic Pivot',
            description:
                'Anchored at the center of the chest where the psychic self mediates between hidden pneumatic light within and the surrounding material frame.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:inbreathed-pneuma'],
            title: 'Lungs — Dual Breath (Demiurgic vs. Pneumatic)',
            description:
                'Reflects the Sethian creation account in which the Demiurge breathes psychic life into the molded body while Sophia’s hidden light-power (pneuma) enters secretly alongside it.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:archontic-melothesia'],
            title: 'Liver — Archontic Visceral Fashioning',
            description:
                'In the Apocryphon of John’s anatomical catalog of the psychic/material body, specific subordinate powers fashion individual internal organs—linking the liver to fiery, wrathful, and bilious impulses.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:hylic-appetite'],
            title: 'Stomach — Appetitive Bondage & Material Sustenance',
            description:
                'Tied to the archontic construction of the lower digestive tract that binds consciousness to physical hunger, consumption, and the cycle of generation.'
        },
        {
            type: 'node',
            id: 'spleen',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:archontic-melothesia'],
            title: 'Spleen — Melancholic & Earthly Humoral Tie',
            description:
                'Part of the detailed internal organ list in the Apocryphon of John where planetary angels govern distinct visceral humors and bodily heaviness.'
        },
        {
            type: 'node',
            id: 'left_kidney',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:archontic-melothesia'],
            title: 'Left Kidney — Lower Psychic / Passional Seat',
            description:
                'Included in the Apocryphon of John’s catalog of internal powers governing bodily desire and reactivity within the lower trunk.'
        },
        {
            type: 'node',
            id: 'right_kidney',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:archontic-melothesia'],
            title: 'Right Kidney — Paired Visceral Governance',
            description:
                'Pairs with the left kidney in the archontic distribution of psychic and somatic functions across the lower abdomen.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:kenoma-action'],
            title: 'Left Hand — Action Within the Kenoma (Deficiency)',
            description:
                'Represents outward entanglement and labor within the cosmos of deficiency (kenoma) governed by fate (heimarmene).'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['tradition:gnosticism', 'source:gospel-of-philip', 'motif:bridal-chamber-seal'],
            title: 'Right Hand — Sacramental Seal & Gesture of Gnosis',
            description:
                'Represents ritual sealing, anointing, and the sacramental gestures (such as chrism and the Bridal Chamber in Valentinian texts) that release the initiate from archontic fate.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tradition:gnosticism', 'source:pistis-sophia', 'motif:descent-into-hyle'],
            title: 'Left Foot — Descent into Materiality',
            description:
                'Marks the soul’s downward trajectory into dense matter and entanglement with the lower cosmic spheres.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: [
                'tradition:gnosticism',
                'source:pistis-sophia',
                'source:gospel-of-thomas',
                'motif:ascent-past-archons'
            ],
            title: 'Right Foot — Ascent & Passing the Toll-Collectors',
            description:
                'Represents the upward return of the awakened soul stepping past the planetary gatekeepers (telonai) using password-seals and gnosis.'
        }
    ]
};
