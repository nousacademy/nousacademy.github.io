import type { BodymapDataset } from '../types';

export const qumranZodiac: BodymapDataset = {
    id: 'qumran_zodiac',
    label: 'Qumran Physiognomy & Zodiac Man (Front)',
    font: 'Hebrew & Greek',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:qumran', 'source:4q186', 'motif:vernal-threshold'],
            title: 'Head & Throat — Cranial Impulse & Vocal Ground',
            description:
                'The upper front register spanning Aries (5:4 Fire, brow and cranial gaze) through Taurus (6:3 Earth, throat and vocal ground), anchoring sensory orientation and measured speech.',
            contains: [
                'brain',
                'throat'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:qumran', 'source:4q186', 'motif:solar-apex'],
            title: 'Diaphragm & Thorax — High-Light Respiratory & Visceral Core',
            description:
                'The central front register gathering the high-light signs—Gemini (7:2 Air), Cancer (8:1 Water), Leo (7:2 Fire), and Virgo (6:3 Earth)—where breath, cardiac rhythm, and upper-GI assimilation meet.',
            contains: [
                'lungs',
                'stomach',
                'heart',
                'liver'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:qumran', 'source:4q186', 'motif:winter-nadir'],
            title: 'Torso & Extremities — Equilibrium, Descent & Locomotor Base',
            description:
                'The lower front trunk and limbs moving from Libra (5:4 Air) across the darkness threshold through Scorpio (4:5 Water), Sagittarius (3:6 Fire), Capricorn (1:8 Earth), Aquarius (2:7 Air), and Pisces (4:5 Water).',
            contains: [
                'left_kidney',
                'bladder',
                'thighs',
                'knees',
                'calves',
                'left_foot'
            ]
        },

        // 12 individual zodiac nodes (1-to-1)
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
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['tradition:qumran', 'zodiac:gemini', 'element:air', 'ratio:7:2', 'motif:heptad-dyad'],
            title: 'Gemini (7:2 Air) — Lungs, Shoulders & Arms',
            description:
                'Late spring ascent (7 Light : 2 Darkness). Governs the shoulders, arms, hands, and lungs; agile, elongated limbs and quick speech, offset by nervous overstimulation and upper-chest restlessness.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: ['tradition:qumran', 'zodiac:cancer', 'element:water', 'ratio:8:1', 'motif:summer-solstice'],
            title: 'Cancer (8:1 Water) — Chest, Stomach & Upper GI',
            description:
                'Early summer solstice peak (8 Light : 1 Darkness). Governs the chest, breasts, and stomach; soft-contoured torso and high visceral responsiveness, vulnerable to emotional absorption and gastric sensitivity.'
        },
        {
            type: 'node',
            id: 'heart',
            tags: ['tradition:qumran', 'zodiac:leo', 'element:fire', 'ratio:7:2', 'motif:high-solar-arc'],
            title: 'Leo (7:2 Fire) — Heart & Thoracic Carriage',
            description:
                'Mid-summer solar arc (7 Light : 2 Darkness). Governs the heart, upper/mid back, and spine; broad, upright carriage and radiant bearing, with friction around pride rigidity and cardiac/thoracic depletion.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['tradition:qumran', 'zodiac:virgo', 'element:earth', 'ratio:6:3', 'motif:harvest-transition'],
            title: 'Virgo (6:3 Earth) — Abdomen & Digestive Assimilation',
            description:
                'Late summer harvest transition (6 Light : 3 Darkness). Governs the abdomen, intestines, and digestive tract; fine-boned proportions and deliberate hands, prone to over-analysis and gut tension.'
        },
        {
            type: 'node',
            id: 'left_kidney',
            tags: ['tradition:qumran', 'zodiac:libra', 'element:air', 'ratio:5:4', 'motif:autumn-equinox'],
            title: 'Libra (5:4 Air) — Kidneys & Lumbar Equilibrium',
            description:
                'Early autumn equinox threshold (5 Light : 4 Darkness). Governs the lumbar lower back and kidneys; symmetrical proportions and poised gait, balanced against indecision and lower-back strain.'
        },
        {
            type: 'node',
            id: 'bladder',
            tags: ['tradition:qumran', 'zodiac:scorpio', 'element:water', 'ratio:4:5', 'motif:shade-descent'],
            title: 'Scorpio (4:5 Water) — Pelvis, Groin & Lower Basin',
            description:
                'Mid-autumn descent into shade (4 Light : 5 Darkness). Governs the pelvis, groin, and lower colon/reproductive organs; piercing gaze and dense resilience, tempered against fixation and pelvic intensity.'
        },
        {
            type: 'node',
            id: 'thighs',
            tags: ['tradition:qumran', 'zodiac:sagittarius', 'element:fire', 'ratio:3:6', 'motif:pre-solstice'],
            title: 'Sagittarius (3:6 Fire) — Hips, Thighs & Femoral Hinge',
            description:
                'Late autumn contraction (3 Light : 6 Darkness). Governs the hips, thighs, and femur; long legs built for stride and forward-leaning posture, offset by restless overreach and hip/thigh strain.'
        },
        {
            type: 'node',
            id: 'knees',
            tags: ['tradition:qumran', 'zodiac:capricorn', 'element:earth', 'ratio:1:8', 'motif:winter-nadir'],
            title: 'Capricorn (1:8 Earth) — Knees, Joints & Skeletal Frame',
            description:
                'Early winter solstice nadir (1 Light : 8 Darkness). Governs the knees, joints, and skeletal frame; angular, durable skeleton and economical phrasing, prone to melancholic heaviness, cold circulation, and skeletal rigidity.'
        },
        {
            type: 'node',
            id: 'calves',
            tags: ['tradition:qumran', 'zodiac:aquarius', 'element:air', 'ratio:2:7', 'motif:light-return'],
            title: 'Aquarius (2:7 Air) — Lower Legs, Calves & Distal Nerves',
            description:
                'Mid-winter return of light (2 Light : 7 Darkness). Governs the lower legs, shins/calves, and peripheral nerves; tall or wiry proportions and detached gaze, vulnerable to erratic nervous charge and ankle/calf tension.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tradition:qumran', 'zodiac:pisces', 'element:water', 'ratio:4:5', 'motif:vernal-approach'],
            title: 'Pisces (4:5 Water) — Feet, Ankles & Soles',
            description:
                'Late winter threshold to spring (4 Light : 5 Darkness). Governs the feet, ankles, toes, and soles; pliant, fluid posture and gentle voice, balanced against porous boundaries and foot/arch fatigue.'
        }
    ]
};