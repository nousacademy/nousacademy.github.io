import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'gnosticism_pleroma_kenoma',
    label: 'Gnosticism — Pneuma, Psyche & Hyle — Head',
    entities: [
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
        }
    ]
};
