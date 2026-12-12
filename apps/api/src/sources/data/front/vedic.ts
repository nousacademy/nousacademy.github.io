import type { BodymapDataset } from '../types';

// Grounded in Vedic/Upanishadic subtle-breath and vital-force
// motifs (e.g., Prasna Upanishad 3.5-7 on prana, apana, vyana, udana, and
// samana; Chandogya Upanishad 8.6.6 heart-originated nadi distribution),
// without ungrounded anatomical filler or chakra conflation.
export const vedic: BodymapDataset = {
    id: 'vedic',
    label: 'Vedic & Upanishadic — Pranic Winds (Vayus) & Heart Seat (Hridaya)',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:udana'],
            title: 'Head & Upper Senses — Udana Ascent & Speech',
            description:
                'Covers the head and upper sense seats associated in Upanishadic breath taxonomy with udana, the upward-moving vital wind linked to speech, conscious exertion, and upward passage.',
            contains: ['left_brain', 'right_brain', 'mouth']
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'seat:hridaya'],
            title: 'Thorax & Heart Seat — Prana & Hridaya Hub',
            description:
                'Covers the upper-chest/diaphragmatic zone where prana acts as primary breath and where the heart seat (hridaya) anchors radiating vital channels (nadis) in Upanishadic accounts.',
            contains: ['heart', 'left_lung', 'right_lung']
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana-apana-vyana'],
            title: 'Torso & Limbs — Samana, Apana & Vyana Distribution',
            description:
                'Covers the torso and extremities across samana (mid-trunk balance/assimilation), apana (lower/downward movement), and vyana (pervasive circulation through limbs and hands/feet).',
            contains: [
                'stomach',
                'liver',
                'small_intestine',
                'large_intestine',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        },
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
        },
        {
            type: 'node',
            id: 'heart',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'seat:hridaya'],
            title: 'Heart (Hridaya) — Central Seat of Vital Channels',
            description:
                'Marks the heart seat where subtle channels converge and distribute in Upanishadic cosmology.'
        },
        {
            type: 'node',
            id: 'left_lung',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:prana'],
            title: 'Left Lung — Prana Breath Seat',
            description:
                'Covers the left lung where prana exercises its primary breath-sustaining role in Prasna Upanishad 3.5.'
        },
        {
            type: 'node',
            id: 'right_lung',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:prana'],
            title: 'Right Lung — Prana Breath Seat',
            description:
                'Covers the right lung where prana exercises its primary breath-sustaining role in Prasna Upanishad 3.5.'
        },
        {
            type: 'node',
            id: 'stomach',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana'],
            title: 'Stomach — Samana Midsection Balance',
            description:
                'Marks the upper-mid digestive center associated with samana equalizing nourishment and warmth.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana-vyana'],
            title: 'Liver — Visceral Metabolic & Pranic Link',
            description:
                'Marks the visceral zone within the samana/vyana pranic distribution.'
        },
        {
            type: 'node',
            id: 'small_intestine',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana-apana'],
            title: 'Small Intestine — Assimilation & Lower Transition',
            description:
                'Marks the mid-to-lower digestive zone bridging samana assimilation and apana downward flow.'
        },
        {
            type: 'node',
            id: 'large_intestine',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:apana'],
            title: 'Large Intestine — Apana Downward Movement',
            description:
                'Marks the lower visceral/eliminative zone associated with apana’s downward function.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana'],
            title: 'Left Hand — Vyana Pervasive Limb Reach',
            description:
                'Marks the left hand as an extremity reached by vyana’s pervasive circulation and action.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana'],
            title: 'Right Hand — Vyana Pervasive Limb Reach',
            description:
                'Marks the right hand as an extremity reached by vyana’s pervasive circulation and action.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana-apana'],
            title: 'Left Foot — Lower Extremity Grounding',
            description:
                'Marks the left foot at the lower reach of vyana circulation and apana grounding.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana-apana'],
            title: 'Right Foot — Lower Extremity Grounding',
            description:
                'Marks the right foot at the lower reach of vyana circulation and apana grounding.'
        }
    ]
};