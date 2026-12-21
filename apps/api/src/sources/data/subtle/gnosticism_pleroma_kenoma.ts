import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'gnosticism_pleroma_kenoma',
    label: 'Gnosticism — Pneuma, Psyche & Hyle — Subtle',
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
        }
    ]
};
