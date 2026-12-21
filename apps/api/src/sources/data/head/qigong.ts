import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'qigong',
    label: 'Classical Chinese Qigong & Yangsheng — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eye',
            tags: ['pinyin:mu', 'zang:gan', 'element:wood'],
            title: 'Left Mu — Sensory Opening of the Liver (Gan)',
            description:
                'In the Huangdi Neijing, the eyes are the external sensory opening (qiao) of the Liver and reflect the clarity of essence and spirit.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['pinyin:mu', 'vision:inner-sight', 'source:huangting-jing'],
            title: 'Right Mu — Contemplative & Inner Vision',
            description:
                'Aligns visual perception with interior contemplation and luminous imagery cultivated in Huangting Jing meditation.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['pinyin:er', 'zang:shen', 'element:water'],
            title: 'Left Er — Sensory Opening of the Kidneys (Shen)',
            description:
                'In classical Zang-Fu doctrine, the ears open into the Kidneys, which store essence (jing) and govern water and marrow.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['pinyin:er', 'orifice:qi-qiao', 'source:huangdi-neijing'],
            title: 'Right Er — Auditory Gate of Qi Circulation',
            description:
                'Depends on unobstructed passage of qi through the sensory orifices so hearing remains acute and balanced.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['pinyin:bi', 'zang:fei', 'breath:xingqi'],
            title: 'Left Bi — Nasal Gate of Breath & Qi',
            description:
                'Serves as a primary nasal passage for drawing breath toward the dantian and circulating qi in early Yangsheng and Huangting Jing practice.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['pinyin:bi', 'element:metal', 'source:huangdi-neijing'],
            title: 'Right Bi — Lung Orifice & Scent Discrimination',
            description:
                'Linked to the Lungs in the Huangdi Neijing as the sensory opening of respiration and distinguishing fragrance from foulness.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['pinyin:kou', 'zang:pi-wei', 'practice:saliva'],
            title: 'Kou — Mouth of Nourishment & Swallowing Saliva',
            description:
                'Opens into the Spleen/Stomach in the Huangdi Neijing while serving in early Daoist Yangsheng texts as the gate for gathering and swallowing saliva.'
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['pinyin:mei', 'orifice:qi-qiao', 'source:huangting-jing'],
            title: 'Left Mei — Upper Brow Gate & Inner Illumination',
            description:
                'Positioned above the eye along the upper sensory field in Huangting Jing contemplation, linking outward sight with inward visual focus.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['pinyin:mei', 'zang:gan', 'element:wood'],
            title: 'Right Mei — Paired Brow & Wood/Visual Clarity',
            description:
                'Complements the left brow above the eyes, associated with clear vision and unobstructed movement of qi in the upper head.'
        }
    ]
};
