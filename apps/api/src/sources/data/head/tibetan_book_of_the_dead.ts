import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'tibetan_book_of_the_dead',
    label: 'Tibetan Book of the Dead (Bardo Thödol) — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eye',
            tags: ['tibetan:mig', 'element:earth', 'vision:mirage'],
            title: 'Left Mig — Dissolution of Earth & Mirage Vision',
            description:
                'As the Earth element sinks into Water, sight dims and the dying perceive the shimmering inner sign of a desert mirage.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['tibetan:mig', 'luminosity:five-lights', 'buddha:amitabha'],
            title: 'Right Mig — Beholding the Five Wisdom Lights',
            description:
                'Governs recognition of the dazzling five-colored wisdom rays (ye-shes lnga) as projections of one’s own Buddha-nature rather than external threats.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['tibetan:rna-ba', 'element:water', 'sound:thunder'],
            title: 'Left Rna-Ba — Hearing the Roar of Dharmata',
            description:
                'Endures the overwhelming natural sound of Reality (chos-nyid kyi rang-sgra)—described in the text as roaring like a thousand simultaneous thunderclaps.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['tibetan:rna-ba', 'liberation:hearing', 'instruction:thodol'],
            title: 'Right Rna-Ba — Portal of Liberation Through Hearing',
            description:
                'The primary ritual gateway of the Bardo Thödol: a teacher or friend speaks the text clearly near the ear to remind the consciousness of its true nature.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['tibetan:sna', 'channel:rkang-ma', 'energy:lunar'],
            title: 'Left Sna — Lunar Channel (Rkyang-Ma)',
            description:
                'Terminus of the left white channel (rkyang-ma / ida), governing cooling, lunar, and receptive subtle currents.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['tibetan:sna', 'channel:ro-ma', 'energy:solar'],
            title: 'Right Sna — Solar Channel (Ro-Ma)',
            description:
                'Terminus of the right red channel (ro-ma / pingala), governing warming, solar, and active subtle currents.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['tibetan:kha', 'speech:mantra', 'dissolution:dryness'],
            title: 'Kha — Seat of Mantra & Drying of Fluids',
            description:
                'Marks the dissolution of the Water element into Fire as tongue and lips dry, while serving as the vehicle for refuge prayers and seed-syllables.'
        },
        {
            type: 'node',
            id: 'left_eyebrow',
            tags: ['tibetan:smin-ma', 'bardo:chonyid', 'luminosity:five-lights'],
            title: 'Left Smin-Ma — Brow Arch & Emerging Luminosity',
            description:
                'Frames the upper visual field during the Chönyid Bardo as luminous rays and mandala forms manifest.'
        },
        {
            type: 'node',
            id: 'right_eyebrow',
            tags: ['tibetan:smin-ma', 'deities:wrathful', 'bardo:chonyid'],
            title: 'Right Smin-Ma — Brow Arch & Wrathful Vision',
            description:
                'Paired with the left brow above the eyes as fierce, radiant bardo visions arise from inner awareness.'
        }
    ]
};
