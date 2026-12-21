import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'neoplatonism',
    label: 'Neoplatonism — Microcosm — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:neoplatonism', 'tradition:platonism', 'layer:intellective-luminous'],
            title: 'Head — Intellect (Nous), Vision & Luminous Vehicle',
            description:
                'Represents the upper microcosmic sphere associated with rational contemplation, sight, and the luminous vehicle (augoeides okhema) oriented toward intelligible forms and the Good.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:neoplatonism', 'layer:psychic-pneumatic'],
            title: 'Thoracic / Vital Center — Soul (Psyche) & Pneumatic Vehicle',
            description:
                'Mediates between upper intellect and lower bodily process through vital breath (pneuma), animating motion, and soul-activity across the living microcosm.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:neoplatonism', 'layer:corporeal-logoi'],
            title: 'Torso & Limbs — Corporeal Order, Logoi & Appetitive Matter',
            description:
                'Reflects the lower, formative, and material domain where seminal principles (logoi spermatikoi) shape bodily organs and limbs subject to motion, appetite, and external contact.',
            contains: ['stomach', 'liver', 'left_foot', 'right_foot']
        }
    ]
};
