import type { BodymapDataset } from '../types';

// Back-view dataset. Converted to the shared BodymapDataset contract:
// regions and nodes live in one `entities` array, no coords (hit shapes live
// in apps/web/static/svg/human-body-back.svg as classed <circle>/<rect>s).
// The source id is `qigong_back` because `qigong` is already the front source.
// Removed contains-references to nodes this dataset does not define
// (cervical_nape, left/right dorsal hands).
export const qigongBackDataset: BodymapDataset = {
    id: 'qigong_back',
    label: 'Qigong — Governing Vessel (Du Mai), Three Gates & Grounding',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:qigong', 'channel:du-mai', 'motif:upper-gate'],
            title: 'Posterior Skull & Occiput — Jade Pillow & Crown',
            description:
                'Covers the cranium and occipital base where ascending Yang qi crosses the upper cranial gate (Yu Zhen) to reach the vertex (Baihui) before descending down the front midline.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'region',
            id: 'spinal_axis',
            tags: ['tradition:qigong', 'channel:du-mai', 'motif:microcosmic-orbit'],
            title: 'Spinal Column & Sacrum — Governing Vessel (Du Mai)',
            description:
                'Covers the entire dorsal vertebral column from sacrum to cervical nape—the primary Yang conduit in the Microcosmic Orbit (Xiao Zhou Tian) responsible for lifting qi upward through three physiological passes.',
            contains: ['thoracic_spine', 'lumbar_spine', 'sacrum_coccyx']
        },
        {
            type: 'region',
            id: 'posterior_trunk_limbs',
            tags: ['tradition:qigong', 'motif:rooting-song'],
            title: 'Scapulae, Dorsal Hands & Soles — Rooting & Release',
            description:
                'Covers the upper back blades, backs of the arms/hands, and plantar heels—where muscular tension releases downward (Song) so weight and qi sink into the soles.',
            contains: ['left_scapula', 'right_scapula', 'left_heel_sole', 'right_heel_sole']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:qigong', 'point:baihui-gv20'],
            title: 'Crown Vertex (Baihui / GV-20) — Hundred Meetings',
            description:
                'Located at the apex of the skull along the sagittal suture, acting as the upper suspension point of upright posture and the meeting of all Yang meridians.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:qigong', 'gate:yu-zhen'],
            title: 'Occipital Base (Yu Zhen) — Jade Pillow Gate',
            description:
                'Located at the base of the skull above the first cervical junction, representing the third and highest pass where qi enters the cranial cavity.'
        },
        {
            type: 'node',
            id: 'thoracic_spine',
            tags: ['tradition:qigong', 'gate:jia-ji'],
            title: 'Mid-Thoracic Spine (Jia Ji) — Spinal Handle Gate',
            description:
                'Located between the shoulder blades along the mid-dorsal vertebrae, forming the middle pass where chest tension must soften for ascending qi to cross.'
        },
        {
            type: 'node',
            id: 'lumbar_spine',
            tags: ['tradition:qigong', 'point:mingmen-gv4'],
            title: 'Lumbar Axis (Mingmen / GV-4) — Gate of Vitality',
            description:
                'Located at the lower lumbar curve opposite the navel, serving as the dorsal anchor of the lower dantian and the storage center of constitutional kidney qi.'
        },
        {
            type: 'node',
            id: 'sacrum_coccyx',
            tags: ['tradition:qigong', 'gate:wei-lu'],
            title: 'Sacrum & Coccyx (Wei Lü) — Tailbone Gate',
            description:
                'Located at the triangular sacral base, acting as the first pass (Wei Lü) where stored energy from the pelvic floor turns upward into the spinal channel.'
        },
        {
            type: 'node',
            id: 'left_scapula',
            tags: ['tradition:qigong', 'motif:han-xiong-ba-bei'],
            title: 'Left Scapula — Rounding & Sinking the Upper Back',
            description:
                'Covers the left shoulder blade, which widens and sinks downward during standing practice (Zhan Zhuang) to keep the upper back relaxed rather than locked.'
        },
        {
            type: 'node',
            id: 'right_scapula',
            tags: ['tradition:qigong', 'motif:han-xiong-ba-bei'],
            title: 'Right Scapula — Rounding & Sinking the Upper Back',
            description:
                'Covers the right shoulder blade, pairing with the left scapula to open the interscapular space around the middle spinal gate.'
        },
        {
            type: 'node',
            id: 'left_heel_sole',
            tags: ['tradition:qigong', 'point:yongquan-ki1'],
            title: 'Left Sole & Heel — Earth Rooting',
            description:
                'Located at the base of the left foot, anchoring downward release of stagnant tension into the ground.'
        },
        {
            type: 'node',
            id: 'right_heel_sole',
            tags: ['tradition:qigong', 'point:yongquan-ki1'],
            title: 'Right Sole & Heel — Earth Rooting',
            description:
                'Located at the base of the right foot, balancing bilateral stance and downward grounding.'
        }
    ]
};
