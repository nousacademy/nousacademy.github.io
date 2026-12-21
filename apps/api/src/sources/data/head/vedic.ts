import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'vedic',
    label: 'Vedic & Upanishadic — Pranic Winds (Vayus) & Heart Seat (Hridaya) — Head',
    entities: [
        {
            type: 'node',
            id: 'left_brain',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'motif:upper-path'],
            title: 'Left Upper Cranium — Upward Path Axis',
            description:
                'Marks the left upper cranial point along the upward path described in Chandogya Upanishad 8.6.6.'
        },
        {
            type: 'node',
            id: 'right_brain',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'motif:upper-path'],
            title: 'Right Upper Cranium — Upward Path Axis',
            description:
                'Marks the right upper cranial point along the upward path described in Chandogya Upanishad 8.6.6.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:udana'],
            title: 'Mouth & Vocal Gate — Udana Expression',
            description:
                'Marks the mouth along the upward airway/speech path governed by udana.'
        }
    ]
};
