import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'pythagoreanism_harmony',
    label: 'Pythagoreanism — Harmonia & Ratio — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: [
                'tradition:pythagoreanism',
                'source:aristotle-metaphysics-1-5',
                'systoichia:unlimited-plurality'
            ],
            title: 'Left Brow — Unbounded / Plural Pole (Systoichia)',
            description:
                'Aligns with the left column of the Pythagorean systoichia (unlimited/plurality), representing open, unmeasured variation that requires ratio to become intelligible.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tradition:pythagoreanism', 'source:aristotle-metaphysics-1-5', 'systoichia:limit-unity'],
            title: 'Right Brow — Limiting / Unity Pole (Systoichia)',
            description:
                'Aligns with the right column of the Pythagorean systoichia (limit/unity), representing definite boundary and measure acting on perception.'
        }
    ]
};
