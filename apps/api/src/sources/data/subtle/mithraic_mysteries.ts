import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'mithraism_mysteries',
    label: 'Mithraism — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:mithraism', 'motif:grades'],
            title: 'Head — Crown Refused, Solar Apex',
            description:
                'The Miles, soldier grade, refuses a crown offered on a sword point, Mithras is my crown. Heliodromus, sun runner, and Pater, father, highest grades. The seven grades are an initiatory sequence, Corax to Pater, placed on the figure by altitude as this atlas\'s mapping, not Mithraic anatomy.'
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:mithraism', 'motif:tauroctony'],
            title: 'Thoracic — Tauroctony, Fire & Honey',
            description:
                'Mithras slays the bull in the cave, blood and seed becoming grain, vine, and life, Sol and Luna above, Cautes and Cautopates with torches raised and lowered. Leo grade, fire purification, hands cleansed with honey, oath in the chest.'
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:mithraism', 'motif:ladder'],
            title: 'Lower Body — Seven-Rung Ladder, Ascent & Descent',
            description:
                'Celsus, quoted by Origen, describes a ladder of seven gates, planets in order, soul descending acquiring qualities, ascending shedding them. Feet on the first rung, Corax raven, Mercury. Phrygian cap is Mithras generally, not Pater specifically.'
        }
    ]
};
