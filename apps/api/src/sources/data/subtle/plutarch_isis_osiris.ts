import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'plutarch_isis_osiris',
    label: 'Plutarch — Isis & Osiris — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:plutarch', 'myth:isis-osiris', 'figure:horus-set'],
            title: 'Head — Perception, Sight & Lunar Waning/Waxing',
            description:
                'Centers on the conflict over the Eye of Horus, which Plutarch interprets allegorically through the waxing, waning, and eclipse of the moon as well as the clash between order and destructive excess.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:plutarch', 'myth:isis-osiris', 'figure:osiris-isis'],
            title: 'Thoracic / Vital Center — Breath, Devotion & Renewal',
            description:
                'Covers the upper chest and vital core where grief, loyalty, and restorative breath converge as Isis searches for Osiris and reassembles his scattered remains.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:plutarch', 'myth:isis-osiris', 'figure:harpocrates-set'],
            title: 'Torso & Lower Limbs — Premature Birth & Bodily Vulnerability',
            description:
                'Captures motifs of bodily frailty, dismemberment, and partial or incomplete form in Plutarch’s account—most notably Harpocrates born weak in his lower limbs—mapped onto existing core and limb nodes.',
            contains: ['left_foot', 'right_foot']
        }
    ]
};
