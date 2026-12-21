import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'egyptian_book_of_the_dead',
    label: 'Egyptian Book of the Dead — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['egyptian:tp', 'hieroglyph:d1', 'deity:atum', 'afterlife:akhet'],
            title: 'Tp — Crown of Light, Sight & True Speech',
            description:
                'In Book of the Dead Spell 42 and funerary tradition, the head and its senses are consecrated to deities of light, wisdom, and opening—enabling the deceased to behold the horizon (akhet), hear invocations, and speak words of power.',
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
            tags: ['egyptian:ib', 'hieroglyph:f34', 'judgment:maat', 'soul:ba'],
            title: 'Ib & Haty — Seat of Heart, Memory & Judgment',
            description:
                'The inner chest holds the heart (ib / haty), seat of memory, will, and moral conscience—weighed against the feather of Ma’at in Spell 125 and joined with the mobile ba and vital ka.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['egyptian:khet', 'hieroglyph:f32', 'deity:osiris', 'rebirth:maa-kheru'],
            title: 'Khet & Iawt — Glorified Body & Stride in the Duat',
            description:
                'Encompasses the torso, internal organs, hands, and feet—preserved and divinized so the justified spirit (maa-kheru) can receive offerings, avoid decay, and walk freely through the underworld.',
            contains: [
                'stomach',
                'liver',
                'small_intestine',
                'large_intestine',
                'bladder',
                'left_kidney',
                'right_kidney',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        }
    ]
};
