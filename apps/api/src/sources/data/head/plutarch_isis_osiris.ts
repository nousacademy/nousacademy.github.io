import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'plutarch_isis_osiris',
    label: 'Plutarch — Isis & Osiris — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['source:plutarch', 'motif:eye-of-horus', 'symbol:lunar'],
            title: 'Left Brow / Upper Eye Arch — Lunar & Sight Motif',
            description:
                'Anchored to the upper brow/eye zone on the front view to represent the Eye of Horus struck or taken in the struggle with Typhon (Set) and subsequently restored.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['source:plutarch', 'motif:eye-of-horus', 'symbol:lunar'],
            title: 'Right Brow / Upper Eye Arch — Restoration & Vigilance',
            description:
                'Paired with the opposite brow/eye zone on the front view to balance the lunar/vision allegory in Plutarch’s reading of the Horus–Set contest.'
        }
    ]
};
