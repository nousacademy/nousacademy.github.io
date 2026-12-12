import type { BodymapDataset } from '../types';

// Only cranial/postural nodes grounded in Hekhalot literature
// (Hekhalot Rabbati / Hekhalot Zutarti: placing the head between the knees
// during descent/ascent praxis and lifting the crown toward the Merkavah
// throne-chariot) are defined, and every `contains` entry matches a defined node.
export const hekhalotBackDataset: BodymapDataset = {
    id: 'hekhalot',
    label: 'Hekhalot — Merkavah Ascent Posture, Crown Orientation & Cranial Vault',
    entities: [
        {
            type: 'region',
            id: 'posterior_head',
            tags: ['tradition:hekhalot', 'source:hekhalot-rabbati', 'motif:merkavah-posture'],
            title: 'Posterior Skull & Crown — Cranial Vault & Throneward Orientation',
            description:
                'Covers the upper crown and rear cranium associated with the physical praxis of the Yordei Merkavah (descenders to the chariot)—bowing the head between the knees during adjuration and orienting the crown toward the celestial palaces.',
            contains: ['crown_vertex', 'occiput']
        },
        {
            type: 'node',
            id: 'crown_vertex',
            tags: ['tradition:hekhalot', 'source:hekhalot-rabbati', 'motif:throne-orientation'],
            title: 'Crown Vertex — Summit Oriented Toward the Merkavah',
            description:
                'Marks the apex of the skull as the upper point of contemplative orientation when ascending through the seven heavenly halls (hekhalot) toward the Throne of Glory.'
        },
        {
            type: 'node',
            id: 'occiput',
            tags: ['tradition:hekhalot', 'source:hekhalot-zutarti', 'motif:bowed-head-praxis'],
            title: 'Occipital Base — Bowed Cranial Posture of Adjuration',
            description:
                'Marks the posterior base of the skull prominent in the traditional Hekhalot posture of lowering the head between the knees while reciting divine names and hymns.'
        }
    ]
};