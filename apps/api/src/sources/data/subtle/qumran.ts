import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'qumran_zodiac',
    label: 'Qumran Physiognomy & Zodiac Man — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:qumran', 'motif:vernal-threshold', 'ratio:5:4', 'status:reconstruction'],
            title: 'Head — 5 Light : 4 Darkness',
            description:
                'The head register, Aries alone (5:4 Fire, brow and cranial gaze), anchoring sensory orientation. Region total 5 Light : 4 Darkness, near balance at the vernal threshold.',
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:qumran', 'motif:solar-apex', 'ratio:28:8', 'status:reconstruction'],
            title: 'Thorax — 28 Light : 8 Darkness',
            description:
                'The central register gathering the high-light signs, Taurus (6:3 Earth, throat), Gemini (7:2 Air), Cancer (8:1 Water), and Leo (7:2 Fire), where voice, breath, and cardiac rhythm meet. Region total 28 Light : 8 Darkness. Taurus 6:3 is the one attested anchor in 4Q186; the seasonal curve and placements are reconstruction.',
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:qumran', 'motif:winter-nadir', 'ratio:25:38', 'status:reconstruction'],
            title: 'Lower Body — 29 Light : 38 Darkness',
            description:
                'The lower register moving from Virgo (6:3 Earth) and Libra (5:4 Air) across the darkness threshold through Scorpio (4:5 Water), Sagittarius (3:6 Fire), Capricorn (1:8 Earth), Aquarius (2:7 Air), and Pisces (4:5 Water). Region total 25 Light : 38 Darkness, darkness in the majority below the diaphragm.',
        }
    ]
};
