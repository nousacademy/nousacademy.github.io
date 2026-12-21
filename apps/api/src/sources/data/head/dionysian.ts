import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'dionysian',
    label: 'Dionysian Tradition — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eye',
            tags: ['greek:ophthalmos', 'vision:illusion', 'theater:mimesis'],
            title: 'Left Ophthalmos — Gaze Behind the Mask',
            description:
                'Perceives the fluid boundary between actor and role, appearance and reality, dissolving rigid literalism.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['greek:ophthalmos', 'vision:epiphany', 'nature:wild'],
            title: 'Right Ophthalmos — Sight of Divine Epiphany',
            description:
                'Beholds the sudden manifestation of the god in nature—ivy, vine, panther, and bull—or the miraculous springs of wine and milk on Mount Cithaeron.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['greek:ouas', 'sound:aulos', 'trance:awakening'],
            title: 'Left Ouas — Ear to the Phrygian Aulos',
            description:
                'Receives the piercing, breath-driven double reed pipe (aulos) that stirs emotional catharsis and ecstatic surrender.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['greek:ouas', 'sound:bromios', 'song:dithyramb'],
            title: 'Right Ouas — Ear to Bromios (The Roarer)',
            description:
                'Attuned to thunderous choral song, bull-roarers, and the call of Bromios summoning initiates out of the city to the mountain.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['greek:rhines', 'scent:fermentation', 'earth:vine'],
            title: 'Left Rhis — Scent of Crushed Grape & Earth',
            description:
                'Draws in the wild, earthy aroma of fermenting must, damp ivy, and pine resin.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['greek:rhines', 'ritual:incense', 'libation:krater'],
            title: 'Right Rhis — Fragrance of the Symposium Krater',
            description:
                'Discerns the bouquet of mixed wine and burnt offerings that consecrate shared hospitality and poetic inspiration.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['greek:stoma', 'libation:oinos', 'speech:catharsis'],
            title: 'Stoma — Portal of Wine & Tragic Speech',
            description:
                'Tastes the unmixed and tempered wine of Dionysus while giving voice to truth-telling candor (in vino veritas) and dramatic catharsis.'
        }
    ]
};
