import type { BodymapDataset } from '../types';

// Grounded in Vedic/Upanishadic subtle-breath and vital-force
// motifs (e.g., Prasna Upanishad 3.5-7 on prana, apana, vyana, udana, and
// samana; Chandogya Upanishad 8.6.6 heart-originated nadi distribution),
// without ungrounded anatomical filler or chakra conflation.
export const vedicFrontDataset: BodymapDataset = {
    id: 'vedic',
    label: 'Vedic & Upanishadic — Pranic Winds (Vayus), Heart Seat & Anterior Distribution',
    entities: [
        {
            type: 'region',
            id: 'anterior_head_throat',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:udana'],
            title: 'Head & Throat — Upward Pranic Movement (Udana)',
            description:
                'Covers the head and throat associated in Upanishadic breath taxonomy with udana, the upward-moving vital wind linked to speech, conscious exertion, and upward passage at death.',
            contains: ['crown_head', 'throat_neck']
        },
        {
            type: 'region',
            id: 'anterior_thorax',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'seat:hridaya-heart'],
            title: 'Chest & Heart Center — Prana Seat & Nadi Convergence',
            description:
                'Covers the central chest and heart region (hridaya) where prana operates prominently and from which subtle channels (nadis) radiate outward across the body in Upanishadic accounts.',
            contains: ['heart_center', 'lungs_thorax']
        },
        {
            type: 'region',
            id: 'anterior_abdomen_pelvis',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana-apana'],
            title: 'Abdomen & Lower Pelvis — Samana & Apana Functions',
            description:
                'Covers the mid-abdomen and lower pelvic region associated with samana (balancing/assimilation around the midsection) and apana (downward-moving vital wind governing elimination and lower bodily grounding).',
            contains: ['navel_abdomen', 'lower_pelvis']
        },
        {
            type: 'region',
            id: 'anterior_limbs',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana'],
            title: 'Limbs & Hands — Pervasive Circulation (Vyana)',
            description:
                'Covers the arms, forward-facing palms, and legs associated with vyana, the pervasive vital wind circulating throughout the whole frame and active in bodily movement and exertion.',
            contains: ['left_palm', 'right_palm', 'lower_limbs']
        },
        {
            type: 'node',
            id: 'crown_head',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'motif:upper-path'],
            title: 'Crown of the Head — Upper Path Terminus',
            description:
                'Marks the summit of the head along the upward path described in Chandogya Upanishad 8.6.6, contrasted with paths leading into the world or lower realms.'
        },
        {
            type: 'node',
            id: 'throat_neck',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:udana'],
            title: 'Throat & Neck — Udana Passage',
            description:
                'Marks the throat/neck zone along the upward airway and vocal path governed by udana.'
        },
        {
            type: 'node',
            id: 'heart_center',
            tags: ['tradition:vedic', 'source:chandogya-upanishad', 'seat:hridaya'],
            title: 'Heart Center (Hridaya) — Hub of Vital Channels',
            description:
                'Marks the central chest/heart seat where vital awareness and radiating channels converge in Upanishadic cosmology.'
        },
        {
            type: 'node',
            id: 'lungs_thorax',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:prana'],
            title: 'Thorax & Lungs — Prana Breath & Eye/Ear Seat',
            description:
                'Covers the chest cavity where prana exercises its primary breath-sustaining role in Prasna Upanishad 3.5.'
        },
        {
            type: 'node',
            id: 'navel_abdomen',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:samana'],
            title: 'Mid-Abdomen — Samana Equilibrating Center',
            description:
                'Marks the central abdominal zone associated with samana equalizing and distributing vital warmth/nourishment across the trunk.'
        },
        {
            type: 'node',
            id: 'lower_pelvis',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:apana'],
            title: 'Lower Pelvis — Apana Downward Wind',
            description:
                'Marks the lower pelvic/perineal region associated with apana’s downward movement and lower-body regulation.'
        },
        {
            type: 'node',
            id: 'left_palm',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana'],
            title: 'Left Palm — Vyana Pervasive Limb Reach',
            description:
                'Marks the forward-facing left palm as an outer extremity point reached by vyana’s all-pervading circulation.'
        },
        {
            type: 'node',
            id: 'right_palm',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana'],
            title: 'Right Palm — Vyana Pervasive Limb Reach',
            description:
                'Marks the forward-facing right palm as an outer extremity point reached by vyana’s all-pervading circulation.'
        },
        {
            type: 'node',
            id: 'lower_limbs',
            tags: ['tradition:vedic', 'source:prasna-upanishad', 'vayu:vyana-apana'],
            title: 'Anterior Legs — Lower Somatic Conduit',
            description:
                'Covers the anterior legs mediating posture, locomotion, and lower-body circulation between trunk and feet.'
        }
    ]
};