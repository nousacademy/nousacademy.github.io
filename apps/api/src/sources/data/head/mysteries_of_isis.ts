import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'mysteries_of_isis',
    label: 'Mysteries of Isis — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['source:apuleius', 'motif:brow-disc-serpent', 'symbol:lunar'],
            title: 'Left Brow / Upper Eye Arch — Nocturnal Vision & Brow Disc',
            description:
                'Anchored to the upper brow zone on the front view to evoke the luminous moon-like disc and flanking serpent imagery in Isis’s nocturnal apparition.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['source:apuleius', 'motif:solar-crown-initiate', 'symbol:renewal'],
            title: 'Right Brow / Upper Eye Arch — Initiatory Illumination',
            description:
                'Paired with the opposite brow zone to represent post-initiation clarity and solar/palm-rayed renewal.'
        }
    ]
};
