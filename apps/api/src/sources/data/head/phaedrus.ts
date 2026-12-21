import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'phaedrus',
    label: 'Phaedrus & Timaeus — Head',
    entities: [
        {
            id: 'eyes',
            type: 'node',
            tags: ['faculty:vision', 'eros:awakening', 'source:plato-phaedrus'],
            title: 'Vision — The Gate of Recollection',
            description:
                'In the Phaedrus, vision is the most privileged sense. Through beauty perceived by the eyes, the soul is reminded of the Forms it once beheld. Sight awakens eros and initiates the upward movement of recollection.'
        },
        {
            id: 'brain',
            type: 'node',
            tags: ['logos:judgment', 'psyche:intellect', 'source:plato-timaeus', 'source:plato-phaedrus'],
            title: 'Logistikon — Rational Part of the Soul',
            description:
                'In the Timaeus (69c–72d), the rational part of the soul is seated in the head. The Phaedrus describes recollection of the Forms: knowledge is not learned but remembered, and this remembering restores the wings of the soul.'
        }
    ]
};
