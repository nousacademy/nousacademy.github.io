import type { BodymapDataset } from '../types';

export const subtleDataset: BodymapDataset = {
    id: 'eleusinian',
    label: 'Eleusinian Mysteries — Subtle',
    entities: [
        {
            type: 'region',
            id: 'head',
            tags: ['greek:epopteia', 'vision:revelation', 'silence:arrheton'],
            title: 'Kephalē & Epopteia — Crown of Vision & Sacred Silence',
            description:
                'The culmination of the Greater Mysteries in the Telesterion: moving from blindfolded wandering in darkness (myēsis) to sudden, luminous beholding (epopteia), sealed by the vow of unspeakable secrecy (arrhēton).',
            contains: [
                'left_eye',
                'right_eye',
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
            tags: ['greek:phrenes', 'emotion:awe', 'rite:dromena'],
            title: 'Phrenes & Kardia — Seat of Terror, Awe & Wonder',
            description:
                'As Plutarch describes the soul at initiation, the chest and midriff endure trembling, disorientation, and sacred dread (phrikē) before opening into calm, illuminated wonder.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:nesteia', 'libation:kykeon', 'earth:seed'],
            title: 'Gastēr & Sōma — Fasting, Kykeōn & Earthly Renewal',
            description:
                'Embodies Demeter’s mourning and renewal: ritual fasting (nēsteia), breaking the fast with the barley-and-pennyroyal kykeōn, and walking the Sacred Way from Athens to Eleusis.',
            contains: [
                'stomach',
                'liver',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        }
    ]
};
