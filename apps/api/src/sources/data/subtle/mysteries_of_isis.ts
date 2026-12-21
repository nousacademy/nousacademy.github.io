import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'mysteries_of_isis',
    label: 'Mysteries of Isis — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:initiation-renewal'],
            title: 'Head — Brow Radiance, Lustral Cleansing & Rebirth',
            description:
                'Captures the initiatory imagery of Book XI of Apuleius’s Metamorphoses, from sea-cleansing and the moon-disc/serpent brow imagery of Isis to the palm-rayed crown of the newly initiated.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:devotion-revelation'],
            title: 'Thoracic / Vital Center — Secret Vow, Breath & Inner Awakening',
            description:
                'Represents the inward pledge, awe, and emotional shift from fear and confinement to quiet joy and devotion during temple initiation.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['source:apuleius', 'tradition:mysteries-of-isis', 'motif:posture-threshold'],
            title: 'Torso, Hands & Feet — Upright Restoration & Ritual Threshold',
            description:
                'Ties bodily form, hands, and feet to shedding animal/appetitive bondage, assuming upright human posture, and crossing the sacred threshold into initiation.',
            contains: ['left_hand', 'right_hand', 'left_foot', 'right_foot']
        }
    ]
};
