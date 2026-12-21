import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'mithraism_mysteries',
    label: 'Mithraism — Seven Grades & Tauroctony — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tradition:mithraism', 'grade:perses', 'planet:moon', 'motif:luna-nocturnal'],
            title: 'Left Brow — Perses (Moon) & Nocturnal Sight',
            description:
                'Tied to the fifth grade, Perses (governed by the Moon, symbolized by the crescent and curved blade at Ostia), and the lunar pole watching the Tauroctony from the upper right of the cave relief.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tradition:mithraism', 'grade:heliodromus', 'planet:sun', 'source:tertullian'],
            title: 'Right Brow — Heliodromus (Sun) & Forehead Seal',
            description:
                'Tied to the sixth grade, Heliodromus ("Sun-Runner", symbolized by the radiate solar crown and whip), alongside Tertullian’s testimony that Mithras marks initiates upon the forehead.'
        }
    ]
};
