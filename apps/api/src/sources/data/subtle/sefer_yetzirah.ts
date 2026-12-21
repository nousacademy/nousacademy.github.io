import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'sefer_yetzirah',
    label: 'Sefer Yetzirah — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['letter:shin', 'value:300', 'glyph:tooth', 'mother:fire'],
            title: 'Shin — Crown of Differentiation',
            description:
                'Shin signifies fire, ignition, and differentiation. Associated with the head, it governs activation, perception, and the emergence of distinction. Like fire, Shin separates and clarifies, transforming latent potential into articulated form. It is the force through which awareness ignites and expression begins.',
            contains: [
                'left_ear',
                'right_ear',
                'left_eye',
                'right_eye',
                'left_nostril',
                'right_nostril',
                'mouth'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['letter:aleph', 'value:1', 'glyph:ox', 'mother:air'],
            title: 'Aleph — Axis of Breath',
            description:
                'Aleph signifies balance, mediation, and breath. As the axis of the body, it governs equilibrium between opposing forces. Neither active nor passive, Aleph sustains life by maintaining proportion and rhythm. Through breath, it harmonizes fire and water, motion and stillness, ensuring that all action remains centered.',
            contains: []
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['letter:mem', 'value:40', 'glyph:water', 'mother:water'],
            title: 'Mem — Depth of the Body',
            description: 'Mem signifies enclosure, depth, and the primordial waters. Associated with the torso and interior of the body, it governs containment and gestation. Mem holds substance in potential, allowing form to mature within protected depth. It is the field in which processes unfold before they are expressed.',
            contains: [
                'liver',
                'stomach',
                'left_kidney',
                'right_kidney',
                'gall_bladder',
                'spleen',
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
