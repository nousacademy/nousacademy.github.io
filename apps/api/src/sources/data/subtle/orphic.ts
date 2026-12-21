import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'orphic',
    label: 'Orphic Tradition — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['greek:kephale', 'vision:mirror', 'cosmos:phanes'],
            title: 'Kephalē — Mirror of Appearance & Cosmic Sight',
            description:
                'In Orphic myth, the infant Dionysus is entranced by his reflection in a mirror just before the Titans strike—marking the threshold where unified awareness enters multiplicity and illusion, yet retains the spark of Phanes (Primordial Light).',
            contains: [
                'left_eye',
                'right_eye',
                'left_ear',
                'right_ear',
                'left_nostril',
                'right_nostril',
                'mouth'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['greek:kardia', 'rebirth:seed', 'breath:pneuma'],
            title: 'Kardia & Phrenes — The Preserved Heart',
            description:
                'The indestructible axis of Orphic regeneration. When the Titans dismembered Dionysus, Athena rescued his still-beating heart (kardia) and bore it to Zeus—making the chest the seat of divine continuity within mortal flesh.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:soma', 'dismemberment:sevenfold', 'nature:titanic'],
            title: 'Sōma & Melē — The Sevenfold Division',
            description:
                'Represents the seven dismembered limbs and organs boiled and tasted by the Titans before Zeus struck them with his thunderbolt. In Orphic anthropogony, the body is the Titanic enclosure (sōma-sēma) from which the Dionysian spark seeks purification and reintegration.',
            contains: [
                'stomach',
                'liver',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        }
    ]
};
