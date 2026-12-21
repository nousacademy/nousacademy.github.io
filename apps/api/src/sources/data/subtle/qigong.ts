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
            tags: ['pinyin:zhong-dantian', 'zang:xin-fei', 'source:huangdi-neijing'],
            title: 'Zhong Dantian & Chest Zang — Heart and Lung Domain',
            description:
                'The chest and diaphragm zone joins the middle dantian with the Heart (xin, ruler/shenming) and Lungs (fei, governing qi and respiration) as described in the Huangdi Neijing.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['pinyin:xia-dantian', 'practice:xingqi', 'limbs:si-zhi'],
            title: 'Xia Dantian, Zang-Fu & Four Limbs — Core & Circulation',
            description:
                'Anchors the lower field and visceral core (zang-fu) where grain essence and fluids transform, paired in the Huangdi Neijing with the four limbs (si zhi) through which qi and blood circulate.',
            contains: [
                'stomach',
                'liver',
                'gall_bladder',
                'spleen',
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
