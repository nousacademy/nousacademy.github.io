import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'qumran_zodiac',
    label: 'Qumran Physiognomy & Zodiac Man — Head',
    entities: [
        {
            type: 'node',
            id: 'brain',
            tags: ['tradition:qumran', 'zodiac:aries', 'element:fire', 'ratio:5:4', 'motif:vernal-threshold'],
            title: 'Aries (5:4 Fire) — Brow, Cranium & Eyes',
            description:
                'Early spring vernal threshold (5 Light : 4 Darkness). Governs the head, cranium, face, and eyes; lean, taut frame with brisk stride and alert brow, tempered against impulsive exertion and cranial tension.'
        },
        {
            type: 'node',
            id: 'throat',
            tags: ['tradition:qumran', 'source:4q186', 'zodiac:taurus', 'element:earth', 'ratio:6:3'],
            title: 'Taurus (6:3 Earth) — Neck, Throat & 4Q186 Anchor',
            description:
                'Mid-spring waxing earth (6 Light : 3 Darkness) and the sole sign explicitly named in 4Q186 ("in the foot of the Bull"). Governs the neck, throat, and vocal cords; calm, measured voice and long, slender thighs and toes, offset by inertia and modest means.'
        }
    ]
};
