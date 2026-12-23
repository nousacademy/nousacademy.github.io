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
        }
    ]
};
