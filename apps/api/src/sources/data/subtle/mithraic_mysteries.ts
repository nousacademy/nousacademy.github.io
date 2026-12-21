import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'mithraism_mysteries',
    label: 'Mithraism — Seven Grades & Tauroctony — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:mithraism', 'source:tertullian', 'source:ostia-felicissimus', 'grade:heliodromus-pater'],
            title: 'Head — Brow Branding, Crown Refusal & Solar/Saturnian Apex',
            description:
                'Covers the forehead, brow, and crown where Mithraic initiation marks allegiance and rank—specifically the forehead mark noted by Tertullian, the Miles casting aside a sword-offered crown ("Mithras is my crown"), and the radiate solar crown of the Heliodromus and Phrygian cap of the Pater.',
            contains: ['left_eyebrow', 'right_eyebrow']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:mithraism', 'source:santa-prisca', 'source:porphyry-de-antro', 'grade:leo-perses'],
            title: 'Thoracic / Vital Center — Fire Purification, Honey & Oath',
            description:
                'Covers the chest and breath center associated with the middle-to-upper grades (Leo under Jupiter and Perses under the Moon), ritual acclamations, honey purification (used in place of water for Leo initiates per Porphyry), and binding cultic oaths.',
            contains: ['heart', 'lungs']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:mithraism', 'source:jerome-ep-107', 'source:ostia-felicissimus', 'motif:tauroctony-dadophoroi'],
            title: 'Torso, Hands & Feet — Seven-Rung Ladder & Ascending/Descending Poles',
            description:
                'Covers the trunk and extremities across the seven-grade planetary ascent (Corax/Mercury, Nymphus/Venus, Miles/Mars, Leo/Jupiter, Perses/Moon, Heliodromus/Sun, Pater/Saturn), the dagger-and-nostril grip of the Tauroctony, and the torchbearer polarity of Cautes (raised torch) and Cautopates (lowered torch).',
            contains: ['stomach', 'left_hand', 'right_hand', 'left_foot', 'right_foot']
        }
    ]
};
