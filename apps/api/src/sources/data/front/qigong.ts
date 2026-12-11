import type { BodymapDataset } from '../types';

export const qigong: BodymapDataset = {
    id: 'qigong',
    label: 'Classical Chinese Qigong & Yangsheng',
    font: 'Noto Sans SC',
    entities: [
        // 3 primary regions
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
        },

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['pinyin:xin', 'element:fire', 'source:suwen'],
            title: 'Xin — Sovereign Organ & Seat of Shenming',
            description:
                'Described in the Huangdi Neijing Suwen as the official functioning as ruler from which spirit brilliance (shenming) originates, opening into the tongue.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['pinyin:fei', 'element:metal', 'breath:qi'],
            title: 'Fei — Canopy Organ Governing Qi & Breath',
            description:
                'Positioned highest among the viscera in the chest, governing qi, respiration, and the regulation of water passages in the Huangdi Neijing.'
        },

        // Head sensory nodes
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
        },

        // Torso visceral & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['pinyin:wei', 'element:earth', 'source:huangdi-neijing'],
            title: 'Wei — Stomach & Transformation of Grain Essence',
            description:
                'Works with the Spleen in the central Earth phase to receive, ripen, and transform food and drink into qi, blood, and body fluids.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['pinyin:gan', 'element:wood', 'function:course-qi'],
            title: 'Gan — Liver of Smooth Qi Flow & Sinews',
            description:
                'Characterized in the Huangdi Neijing as governing the sinews, storing blood, and maintaining smooth, uninhibited flow of qi.'
        },
        {
            type: 'node',
            id: 'gall_bladder',
            tags: ['pinyin:dan', 'element:wood', 'function:decision'],
            title: 'Dan — Gallbladder & Upright Resolution',
            description:
                'Paired with the Liver in Wood in the Huangdi Neijing Suwen, associated with clear judgment, decisiveness, and bile discharge.'
        },
        {
            type: 'node',
            id: 'spleen',
            tags: ['pinyin:pi', 'element:earth', 'function:transport-qi'],
            title: 'Pi — Spleen Governing Transport & Flesh',
            description:
                'Central Earth zang organ in the Huangdi Neijing that transports nutrient essence (gu qi) and fluids upward and governs the flesh.'
        },
        {
            type: 'node',
            id: 'small_intestine',
            tags: ['pinyin:xiao-chang', 'element:fire', 'function:separate-pure-impure'],
            title: 'Xiao Chang — Small Intestine & Sorting Essence from Waste',
            description:
                'Paired with the Heart in Fire in classical Zang-Fu theory, receiving digested matter from the Stomach and separating clear essence from turbid dregs.'
        },
        {
            type: 'node',
            id: 'large_intestine',
            tags: ['pinyin:da-chang', 'element:metal', 'function:convey-waste'],
            title: 'Da Chang — Large Intestine & Conveying Dregs',
            description:
                'Paired with the Lungs in Metal in the Huangdi Neijing, receiving waste from the Small Intestine and guiding downward movement and elimination.'
        },
        {
            type: 'node',
            id: 'bladder',
            tags: ['pinyin:pang-guang', 'element:water', 'function:store-discharge-fluid'],
            title: 'Pang Guang — Bladder & Qi Transformation of Fluids',
            description:
                'Paired with the Kidneys in Water in the Huangdi Neijing, serving as the reservoir of bodily fluids transformed and discharged through qi.'
        },
        {
            type: 'node',
            id: 'left_kidney',
            tags: ['pinyin:shen', 'element:water', 'essence:jing'],
            title: 'Left Shen — Kidney Root of Water & Essence',
            description:
                'Anchors the Water phase and stores ancestral and acquired essence (jing), marrow, and bone strength in the Huangdi Neijing.'
        },
        {
            type: 'node',
            id: 'right_kidney',
            tags: ['pinyin:shen', 'element:water', 'source:huangting-jing'],
            title: 'Right Shen — Paired Kidney & Inner Contemplation',
            description:
                'Completes the paired kidney seat of water, essence, and inner vitality across Huangdi Neijing and Huangting Jing traditions.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['pinyin:shou', 'limbs:si-zhi', 'source:huangdi-neijing'],
            title: 'Right Shou — Upper Limb & Qi-Blood Flow',
            description:
                'Part of the four limbs (si zhi) that correspond to the four seasons and receive circulating qi and blood from the viscera.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['pinyin:shou', 'practice:xingqi', 'limbs:si-zhi'],
            title: 'Left Shou — Upper Limb in Circulating Breath',
            description:
                'Represents the paired upper extremity along which qi circulation (xingqi) and bodily movement are coordinated in classical texts.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['pinyin:zu', 'limbs:si-zhi', 'source:huangdi-neijing'],
            title: 'Right Zu — Lower Limb & Grounded Circulation',
            description:
                'Forms one of the four extremities linked to elemental/seasonal correspondences and channel circulation in the Huangdi Neijing.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['pinyin:zu', 'practice:xingqi', 'limbs:si-zhi'],
            title: 'Left Zu — Lower Limb & Bipedal Balance',
            description:
                'Completes the four-limb pairing alongside the right foot, grounding the body in standing posture and breath-circulation practice.'
        }
    ]
};