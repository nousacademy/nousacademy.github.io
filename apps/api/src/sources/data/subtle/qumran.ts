import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'qumran_zodiac',
    label: 'Qumran Physiognomy & Zodiac Man (Front) — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:qumran', 'source:4q186', 'motif:vernal-threshold'],
            title: 'Head & Throat — Cranial Impulse & Vocal Ground',
            description:
                'The upper front register spanning Aries (5:4 Fire, brow and cranial gaze) through Taurus (6:3 Earth, throat and vocal ground), anchoring sensory orientation and measured speech.',
            contains: [
                'brain',
                'throat'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:qumran', 'source:4q186', 'motif:solar-apex'],
            title: 'Diaphragm & Thorax — High-Light Respiratory & Visceral Core',
            description:
                'The central front register gathering the high-light signs—Gemini (7:2 Air), Cancer (8:1 Water), Leo (7:2 Fire), and Virgo (6:3 Earth)—where breath, cardiac rhythm, and upper-GI assimilation meet.',
            contains: [
                'lungs',
                'stomach',
                'heart',
                'liver'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:qumran', 'source:4q186', 'motif:winter-nadir'],
            title: 'Torso & Extremities — Equilibrium, Descent & Locomotor Base',
            description:
                'The lower front trunk and limbs moving from Libra (5:4 Air) across the darkness threshold through Scorpio (4:5 Water), Sagittarius (3:6 Fire), Capricorn (1:8 Earth), Aquarius (2:7 Air), and Pisces (4:5 Water).',
            contains: [
                'left_kidney',
                'bladder',
                'thighs',
                'knees',
                'calves',
                'left_foot'
            ]
        }
    ]
};
