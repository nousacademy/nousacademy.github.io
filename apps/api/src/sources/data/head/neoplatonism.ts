import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'neoplatonism',
    label: 'Neoplatonism — Microcosm — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tradition:neoplatonism', 'motif:vision-ascent', 'vehicle:augoeides'],
            title: 'Left Brow / Upper Eye Arch — Perception as Threshold to Intellect',
            description:
                'Anchored to the upper front eye/brow zone as a bridge from sensible perception toward higher contemplation and intelligible light.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tradition:neoplatonism', 'motif:noetic-clarity', 'vehicle:augoeides'],
            title: 'Right Brow / Upper Eye Arch — Clarity & Contemplative Focus',
            description:
                'Pairs with the left brow/eye node to represent focused discernment and the turn of attention inward and upward.'
        }
    ]
};
