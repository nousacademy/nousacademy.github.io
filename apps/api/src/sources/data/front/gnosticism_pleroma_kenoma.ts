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
            type: 'region',
            id: 'head',
            tags: [
                'tradition:gnosticism',
                'source:apocryphon-of-john',
                'source:gospel-of-truth',
                'layer:pneumatic-nous'
            ],
            title: 'Head — Nous, Pneuma & Awakening from Oblivion',
            description:
                'Covers the upper crown, brow, and sensory portals associated with the divine spark (pneuma/spinther), rational illumination (nous), and waking from the sleep or intoxication of material oblivion (lethe).',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: [
                'tradition:gnosticism',
                'source:tripartite-tractate',
                'source:apocryphon-of-john',
                'layer:psychic-anima'
            ],
            title: 'Thoracic / Vital Center — Psychic Soul (Psyche) & Demiurgic Breath',
            description:
                'Covers the chest and diaphragm as the intermediate psychic domain—formed by the Demiurge and archontic powers yet capable of turning upward toward pneumatic gnosis or downward toward hylic attachment.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: [
                'tradition:gnosticism',
                'source:apocryphon-of-john',
                'source:hippolytus-refutatio',
                'layer:hylic-archontic'
            ],
            title: 'Torso, Viscera & Limbs — Hylic Garment & Archontic Melothesia',
            description:
                'Covers the abdominal viscera, hands, and feet as the material body (hyle / "garment of skin") fashioned by planetary archons—where each organ and limb corresponds to a cosmic ruler in Gnostic astrological melothesia.',
            contains: [
                'stomach',
                'liver',
                'spleen',
                'left_kidney',
                'right_kidney',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tradition:gnosticism', 'source:gospel-of-truth', 'motif:sleep-oblivion'],
            title: 'Left Brow — Sensory Veil & Archontic Sleep',
            description:
                'Represents outward-turned sense perception bound to cosmic illusion and forgetfulness (lethe) prior to inner awakening.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tradition:gnosticism', 'source:apocryphon-of-john', 'motif:epinoia-illumination'],
            title: 'Right Brow — Luminous Epinoia & Recognition',
            description:
                'Represents inward vision awakened by Epinoia (luminous reflection/insight) enabling the divine spark to recognize its origin beyond the archons.'
        },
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
