import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'qigong',
    label: 'Classical Chinese Qigong & Yangsheng — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['pinyin:shang-dantian', 'orifice:qi-qiao', 'source:huangting-jing'],
            title: 'Shang Dantian & Qi Qiao — Upper Field & Sensory Orifices',
            description:
                'In the Huangting Jing and early Yangsheng literature, the head houses the upper cinnabar field (dantian) and the seven upper sensory orifices (qi qiao) through which perception, breath, and inner illumination move.',
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['pinyin:zhong-dantian', 'zang:xin-fei', 'source:huangdi-neijing'],
            title: 'Zhong Dantian & Chest Zang — Heart and Lung Domain',
            description:
                'The chest and diaphragm zone joins the middle dantian with the Heart (xin, ruler/shenming) and Lungs (fei, governing qi and respiration) as described in the Huangdi Neijing.',
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['pinyin:xia-dantian', 'practice:xingqi', 'limbs:si-zhi'],
            title: 'Xia Dantian, Zang-Fu & Four Limbs — Core & Circulation',
            description:
                'Anchors the lower field and visceral core (zang-fu) where grain essence and fluids transform, paired in the Huangdi Neijing with the four limbs (si zhi) through which qi and blood circulate.',
        }
    ]
};
