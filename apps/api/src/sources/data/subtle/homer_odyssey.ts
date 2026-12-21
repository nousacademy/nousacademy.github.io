import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'homer_odyssey',
    label: 'Homer — The Odyssey — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['greek:kephale', 'oath:identity', 'gate:perception'],
            title: 'Kephalē — Crown of Identity & Sensory Gates',
            description:
                'In the Odyssey, the head (kephalē) represents the totality of a person’s life and sacred honor rather than the seat of intellect. Oaths are sworn upon it, and its sensory portals regulate perception and guarded speech.',
            contains: [
                'left_ear',
                'right_ear',
                'left_eye',
                'right_eye',
                'left_nostril',
                'right_nostril',
                'mouth'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['greek:phrenes', 'faculty:deliberation', 'breath:thumos'],
            title: 'Phrenes — Midriff of Wit & Command',
            description:
                'Enclosing the diaphragm, lungs, and chest cavity (stēthos), the phrenes serve as the primary psychosomatic command center of practical intelligence, foresight, and inner counsel—clouded by wine or grief, and retained in Hades only by the seer Tiresias.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:gaster', 'appetite:necessity', 'vitality:limbs'],
            title: 'Gastēr & Guia — Seat of Necessity & Mortal Strength',
            description:
                'The lower torso and articulated limbs anchor human vulnerability and physical endurance. Governed by the relentless demands of the belly (gastēr) and the vitality held in the knees (gounata), this region binds heroic will to mortal limits.',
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
