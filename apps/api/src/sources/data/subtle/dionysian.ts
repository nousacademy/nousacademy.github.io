import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'dionysian',
    label: 'Dionysian Tradition — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['greek:prosopon', 'mask:persona', 'madness:mania'],
            title: 'Prosōpon & Kephalē — The Mask & Divine Mania',
            description:
                'In Dionysian ritual and Attic tragedy, the head is the site of the mask (prosōpon) and sacred madness (mania)—loosening the fixed civic identity so the god can look through human eyes and speak through human breath.',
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
            tags: ['greek:enthousiasmos', 'breath:pneuma', 'song:dithyramb'],
            title: 'Phrenes & Kardia — Seat of Enthousiasmos',
            description:
                'The chest and midriff where divine possession (enthousiasmos — "having the god within") takes hold, transforming ordinary breath into the ritual cry (euoi) and dithyrambic chorus.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:choreia', 'libation:oinos', 'release:lysios'],
            title: 'Sōma & Choreia — The Loosened Body in Dance',
            description:
                'Under Dionysus Lysios ("the Loosener"), the torso and limbs shed social constraint through wine, mountain-roaming (oreibasia), and percussive dance that reunites the body with wild vitality.',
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
