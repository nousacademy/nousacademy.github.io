import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'vedic',
    label: 'Vedic & Upanishadic — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:vedic', 'motif:udana'],
            title: 'Head — Udana, Upward Breath & Crown Exit',
            description:
                'Udana, the upward breath, governs speech and rises at death through the crown, sushumna exit. Above the five vayus, the koshas sheath inward, annamaya food, pranamaya breath, manomaya mind, vijnanamaya discernment, anandamaya bliss, atman within. Sushumna and the central axis are later tantric systematisation layered onto Upanishadic breath teaching.'
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:vedic', 'motif:prana'],
            title: 'Thoracic — Prana & Samana, Heart & Navel',
            description:
                'Prana in chest and heart, breath taken in. Samana at the navel, equalizing breath, digestion and assimilation, belongs middle, not lower. Pranamaya kosha, the breath sheath, is this whole gradient figure, dense below, refined above.'
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:vedic', 'motif:apana'],
            title: 'Lower Body — Apana, Downward Breath; Vyana Pervading',
            description:
                'Apana in the pelvis, downward breath, elimination and reproduction. Vyana pervades the whole body, circulation and movement, not lower alone, named here as the densest reach. Source for the five vayus, Praśna Upanishad.'
        }
    ]
};
