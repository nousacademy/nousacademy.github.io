import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'mysteries_of_isis',
    label: 'Mysteries of Isis — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:initiation-renewal'],
            title: 'Head — Isis Revealed, Crown of Palms',
            description:
                'Book XI of Apuleius, Metamorphoses. Isis appears to Lucius in sleep, moon-disc and serpents on her brow, and names herself, one goddess under many names. After initiation he stands before the crowd in a linen robe, palm leaves raying from his head like the sun. Seeing replaces blindness.',
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:devotion-revelation'],
            title: 'Thoracic — Vow, Awe & the Secret Rite',
            description:
                'The heart of the initiation. Lucius, restored by eating the roses from the priest\'s garland, vows himself to Isis for life. Of the rite itself he may say only that he approached the boundary of death, trod the threshold of Proserpine, and returned through all the elements, worshipping the gods face to face. Fear gives way to quiet joy.',
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:posture-threshold'],
            title: 'Lower Body — Ass to Man, Upright Restoration',
            description:
                'Lucius spent the novel as an ass, appetite and fortune ruling a beast body. Eating the roses restores upright human form, hands and feet his own again. Below the vow, the body is returned from animal bondage to human posture, then given to the goddess in service.',
        }
    ]
};
