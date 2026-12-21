import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'eleusinian',
    label: 'Eleusinian Mysteries — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eye',
            tags: ['greek:ophthalmos', 'vision:darkness', 'descent:underworld'],
            title: 'Left Ophthalmos — Eye of Veiled Wandering',
            description:
                'Governs the initial stage of myēsis ("closing the eyes"): groping through shadow and grieving alongside Demeter’s torch-lit search.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['greek:ophthalmos', 'vision:deiknymena', 'symbol:wheat-ear'],
            title: 'Right Ophthalmos — Eye of the Revealed Ear of Grain',
            description:
                'Beholds the deiknymena ("things shown") in sudden firelight—culminating in the silent display of a harvested ear of wheat as emblem of life rising from death.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['greek:ouas', 'speech:legomena', 'rite:password'],
            title: 'Left Ouas — Ear to the Legomena',
            description:
                'Receives the sacred formulas and liturgical utterances (legomena) spoken by the Hierophant ("one who reveals sacred things").'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['greek:ouas', 'sound:gong', 'myth:kore'],
            title: 'Right Ouas — Ear to the Bronze Gong & Persephone’s Call',
            description:
                'Hears the resonant bronze gong (ēcheion) struck by the Hierophant at the moment Kore is summoned back from the underworld.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['greek:rhines', 'purification:sea', 'scent:smoke'],
            title: 'Left Rhis — Scent of Salt Sea & Torch Smoke',
            description:
                'Marks ritual cleansing in the sea ("Halade mystai!" — "To the sea, initiates!") and the resinous smoke of nocturnal torches.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['greek:rhines', 'earth:pennyroyal', 'nature:harvest'],
            title: 'Right Rhis — Aroma of Glechōn & Threshing Floor',
            description:
                'Draws in the sharp fragrance of pennyroyal (glēchōn), barley, and Demeter’s ripened harvest on the Rarian plain.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['greek:stoma', 'silence:key', 'speech:synthema'],
            title: 'Stoma — Sealed by the Golden Key of Silence',
            description:
                'Recites the initiation synthema ("I fasted, I drank the kykeōn...") and then remains sealed under the proverbial "golden key on the tongue" of the Eumolpidae.'
        }
    ]
};
