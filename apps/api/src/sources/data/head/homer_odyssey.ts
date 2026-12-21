import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'homer_odyssey',
    label: 'Homer — The Odyssey — Head',
    entities: [
        {
            type: 'node',
            id: 'mouth',
            tags: ['greek:stoma', 'speech:restraint', 'breath:exit'],
            title: 'Stoma — Barrier of the Teeth (Herkos Odontōn)',
            description:
                'Framed by the "barrier of the teeth," the mouth is the threshold where winged words escape or are held back through cunning self-control, as well as the portal through which psychē departs at death.'
        },
        {
            type: 'node',
            id: 'left_eye',
            tags: ['greek:ophthalmos', 'faculty:concealment', 'grief:tears'],
            title: 'Left Ophthalmos — Eye of Concealment & Tears',
            description:
                'Governs tears of grief and recognition; Odysseus famously holds his eyes steady like horn or iron to conceal his identity before Penelope.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['greek:ophthalmos', 'faculty:vigilance', 'sight:recognition'],
            title: 'Right Ophthalmos — Eye of Vigilance',
            description:
                'Associated with wakeful watchfulness, surveying horizons, and discerning disguise from true form.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['greek:ouas', 'faculty:counsel', 'song:enchantment'],
            title: 'Left Ouas — Ear of Persuasion & Song',
            description:
                'Receives bardic song, divine whispers, and the perilous enchantment of the Sirens—which must be sealed with wax to preserve the crew.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['greek:ouas', 'faculty:omen', 'speech:kleos'],
            title: 'Right Ouas — Ear of Omens & Kleos',
            description:
                'Attuned to prophetic utterances (phēmē), bird-omens, and reports of renown (kleos) across the wine-dark sea.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['greek:rhines', 'breath:release', 'vitality:mortal'],
            title: 'Left Rhis — Portal of Mortal Exhalation',
            description:
                'Marks the outward passage of breath and physical exhaustion after enduring sea-storm and combat.'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['greek:rhines', 'breath:intake', 'scent:omen'],
            title: 'Right Rhis — Portal of Sacrificial Savour',
            description:
                'Draws in vital air and discerns the rising smoke of burnt offerings (knisē) and coastal winds.'
        }
    ]
};
