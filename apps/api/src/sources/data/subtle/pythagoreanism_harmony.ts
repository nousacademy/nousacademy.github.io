import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'pythagoreanism_harmony',
    label: 'Pythagoreanism — Harmonia & Ratio — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:pythagoreanism', 'source:aristotle-metaphysics-1-5', 'source:nicomachus'],
            title: 'Head — Numerical Ratio & Discernible Measure',
            description:
                'Treats the upper zone through the Pythagorean claim that things are known through number and ratio, contrasting bounded proportion against raw, unmeasured sensory plurality.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:pythagoreanism', 'source:philolaus', 'source:iamblichus-vp'],
            title: 'Thoracic / Vital Center — Harmonic Fitting (Harmonia)',
            description:
                'Models Philolaus’s harmonia—fitting limiters and unlimiteds together via numerical proportion—across the chest where continuous breath and pulse meet rhythmic interval.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: [
                'tradition:pythagoreanism',
                'source:aristotle-metaphysics-1-5',
                'source:philolaus',
                'source:iamblichus-vp'
            ],
            title: 'Torso & Limbs — Limiters, Unlimiteds & Systoichia Pairs',
            description:
                'Maps the interplay of bounded structure and continuous bodily flux alongside the ten-column Pythagorean systoichia (limit/unlimited, odd/even, right/left, rest/motion, straight/crooked).',
            contains: ['stomach', 'liver', 'left_hand', 'right_hand', 'left_foot', 'right_foot']
        }
    ]
};
