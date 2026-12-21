import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'vedic',
    label: 'Vedic & Upanishadic — Pranic Winds (Vayus) & Heart Seat (Hridaya) — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:udana'],
            title: 'Head & Upper Senses — Udana Ascent & Speech',
            description:
                'Covers the head and upper sense seats associated in Upanishadic breath taxonomy with udana, the upward-moving vital wind linked to speech, conscious exertion, and upward passage.',
            contains: ['left_brain', 'right_brain', 'mouth']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'seat:hridaya'],
            title: 'Thorax & Heart Seat — Prana & Hridaya Hub',
            description:
                'Covers the upper-chest/diaphragmatic zone where prana acts as primary breath and where the heart seat (hridaya) anchors radiating vital channels (nadis) in Upanishadic accounts.',
            contains: ['heart', 'left_lung', 'right_lung']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana-apana-vyana'],
            title: 'Torso & Limbs — Samana, Apana & Vyana Distribution',
            description:
                'Covers the torso and extremities across samana (mid-trunk balance/assimilation), apana (lower/downward movement), and vyana (pervasive circulation through limbs and hands/feet).',
            contains: [
                'stomach',
                'liver',
                'small_intestine',
                'large_intestine',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        }
    ]
};
