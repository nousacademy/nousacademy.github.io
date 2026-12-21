import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'tibetan_book_of_the_dead',
    label: 'Tibetan Book of the Dead (Bardo Thödol) — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tibetan:dung-khang', 'bardo:chonyid', 'deities:wrathful'],
            title: 'Dung-Khang — Conch-Shell House of Wrathful Luminosity',
            description:
                'In the Bardo Thödol, the brain cavity (dung-khang) is the seat of the 58 Wrathful Deities (Herukas)—fierce, luminous expressions of compassion that appear during the Chönyid Bardo alongside the crown exit (tsang-buk) of consciousness.',
            contains: [
                'left_eye',
                'right_eye',
                'left_eyebrow',
                'right_eyebrow',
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
            tags: ['tibetan:snying-ga', 'bardo:chikhai', 'deities:peaceful'],
            title: 'Snying-Ga — Heart Mandala of the Peaceful Deities',
            description:
                'The central nexus of the subtle channels (rtsa) and the seat of the 42 Peaceful Deities of the five Buddha families. At death, the outer elements dissolve inward here, unveiling the Ground Clear Light (Ösel).',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tibetan:byung-ba', 'bardo:sidpa', 'dissolution:elements'],
            title: 'Byung-Ba — Elemental Vessel & Karmic Winds',
            description:
                'Governs the four material elements (Earth, Water, Fire, Wind) whose sequential collapse marks the stages of dying, as well as the karmic winds (las-rlung) that propel consciousness toward rebirth in the Sidpa Bardo.',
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
