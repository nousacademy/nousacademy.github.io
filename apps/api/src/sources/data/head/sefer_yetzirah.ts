import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'sefer_yetzirah',
    label: 'Sefer Yetzirah — Seven Doubles & Seven Gates of the Head',
    entities: [
        // 7 doubles
        {
            type: 'node',
            id: 'right_ear',
            tags: ['value:20', 'glyph:palm of hand', 'planet:saturn', 'seven:doubles'],
            title: 'Kaph — Right Ear',
            description:
                'Kaph signifies the palm, the act of grasping and shaping. Associated with the right ear, it governs how sound is received and held. Hearing is not passive; through Kaph, auditory impressions are molded into form, allowing meaning to be contained rather than merely passing through.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['value:3', 'glyph:leg', 'planet:jupiter', 'seven:doubles'],
            title: 'Gimel — Right Eye',
            description:
                'Gimel represents movement and conveyance, symbolized by the leg. In the right eye, it governs directed vision — the forward motion of sight toward an object. Vision here is active pursuit, extending awareness outward to bridge distance.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['value:200', 'glyph:head', 'planet:sun', 'seven:doubles'],
            title: 'Resh — Right Nostril',
            description:
                'Resh signifies the head, origin, and initiation. Through the right nostril, it governs the intake of breath as a primary life impulse. Respiration here marks the continual renewal of presence, drawing vitality inward from its source.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['value:2', 'glyph:house', 'planet:mercury', 'seven:doubles'],
            title: 'Bet — Mouth',
            description:
                'Bet symbolizes the house, the interior space that receives and gives form. As the mouth, it is the primary vessel of articulation — where breath, thought, and substance enter structured expression. Speech and nourishment alike are housed and ordered through Bet.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['value:80', 'glyph:mouth', 'planet:venus', 'seven:doubles'],
            title: 'Pe — Left Ear',
            description:
                'Pe signifies the mouth, expression, and utterance. In the left ear, it governs receptive hearing that prepares for response. What is heard here is oriented toward reply, interpretation, and eventual articulation.'
        },
        {
            type: 'node',
            id: 'left_eye',
            tags: ['value:4', 'glyph:door', 'planet:mars', 'seven:doubles'],
            title: 'Dalet — Left Eye',
            description:
                'Dalet represents the door, the threshold between inside and outside. Through the left eye, it governs selective vision — the ability to open or close perception. Sight here is discernment, regulating what is admitted into awareness.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['value:400', 'glyph:mark', 'planet:moon', 'seven:doubles'],
            title: 'Taw — Left Nostril',
            description:
                'Taw signifies the mark, seal, and completion. Associated with the left nostril, it governs the termination and release of breath. Respiration here marks closure and return, sealing the cycle of intake with completion.'
        }
    ]
};
