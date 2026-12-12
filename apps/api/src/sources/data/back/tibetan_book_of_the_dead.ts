import type { BodymapDataset } from '../types';

export const tibetanBookOfTheDead: BodymapDataset = {
    id: 'tibetan_book_of_the_dead',
    label: 'Tibetan Book of the Dead — Central Axis (Avadhuti), Crown Aperture & Bardo Transitions',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:phowa-crown'],
            title: 'Posterior Skull & Crown — Aperture of Liberation (Brahmarandhra)',
            description:
                'Covers the upper crown and occipital vault associated with conscious transfer of awareness (phowa) at death and the dissolution of sensory/cognitive obscurations during the Bardo of Dying (Chikhai Bardo).',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'channel:avadhuti-uma'],
            title: 'Spinal & Axial Line — Central Subtle Channel (Uma / Avadhuti)',
            description:
                'Tracks the vertical axis along the back and spine corresponding to the central subtle channel (uma/avadhuti) flanked by the right (roma) and left (kyangma) channels as winds (rlung) withdraw toward the center during dissolution.',
            contains: ['thoracic_spine', 'lumbar_spine', 'sacrum_coccyx']
        },
        {
            type: 'region',
            id: 'posterior_trunk_limbs',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:wind-dissolution'],
            title: 'Scapulae & Soles — Withdrawal of Somatic Winds (Rlung)',
            description:
                'Covers the upper back blades and soles of the feet as vitality and subtle winds (rlung) recede from outer limbs and lower grounding toward the central axis during the dissolution stages of death.',
            contains: ['left_scapula', 'right_scapula', 'left_heel_sole', 'right_heel_sole']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:phowa-exit'],
            title: 'Crown Vertex — Phowa Passage & Clear Light',
            description:
                'Marks the apex of the skull—the traditional exit point for consciousness in phowa practice to bypass lower rebirth trajectories and align with the Clear Light of the ground luminosity.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:dissolution-stages'],
            title: 'Occipital Base — Upper Axial Junction & Dissolution',
            description:
                'Marks the posterior cranial junction along the upper vertical axis where gross awareness yields to subtler appearances (white/red/black/clear light signs) in the dying process.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:central-channel'],
            title: 'Mid-Axial Column — Heart-Center Subtle Axis',
            description:
                'Represents the mid-dorsal segment along the vertical subtle axis where inner winds gather inward prior to entering the central channel.'
        },
        {
            type: 'node',
            id: 'lumbar_spine',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:lower-axis'],
            title: 'Lower Axial Column — Lower Subtle Conduit Segment',
            description:
                'Represents the lower dorsal/lumbar segment along the vertical axis as subtle winds draw upward from the lower body during dissolution.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:base-of-axis'],
            title: 'Sacral Base — Root of the Subtle Axis',
            description:
                'Marks the lower axial termination at the sacrum/coccyx where downward/lower-body winds release and gather inward along the central line.'
        },
        {
            type: 'node',
            id: 'left_scapula',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:wind-recession'],
            title: 'Left Scapula — Upper-Left Receding Wind',
            description:
                'Covers the left shoulder blade as peripheral bodily heat and subtle wind (rlung) withdraw toward the central axis.'
        },
        {
            type: 'node',
            id: 'right_scapula',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:wind-recession'],
            title: 'Right Scapula — Upper-Right Receding Wind',
            description:
                'Covers the right shoulder blade as peripheral bodily heat and subtle wind (rlung) withdraw toward the central axis.'
        },
        {
            type: 'node',
            id: 'left_heel_sole',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:earth-dissolution'],
            title: 'Left Sole & Heel — Earth Element Dissolution',
            description:
                'Covers the left plantar/heel contact point where earth-element solidity and physical support dissolve into water/fluidity during the outer stages of dying.'
        },
        {
            type: 'node',
            id: 'right_heel_sole',
            tags: ['tradition:tibetan-buddhism', 'source:bardo-thodol', 'motif:earth-dissolution'],
            title: 'Right Sole & Heel — Earth Element Dissolution',
            description:
                'Covers the right plantar/heel contact point alongside the left sole as lower somatic grounding recedes.'
        }
    ]
};