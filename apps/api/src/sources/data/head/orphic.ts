import type { BodymapDataset } from '../types';

export const headDataset: BodymapDataset = {
    id: 'orphic',
    label: 'Orphic Tradition — Head',
    entities: [
        {
            type: 'node',
            id: 'left_eye',
            tags: ['greek:ophthalmos', 'vision:reflection', 'myth:mirror'],
            title: 'Left Ophthalmos — Gaze of the Mirror',
            description:
                'Captivated by the polished mirror and toys of the Titans—representing perception drawn outward into fragmented material appearances.'
        },
        {
            type: 'node',
            id: 'right_eye',
            tags: ['greek:ophthalmos', 'vision:light', 'cosmos:sun'],
            title: 'Right Ophthalmos — Eye of Helios & Phanes',
            description:
                'In Orphic cosmology, the sun and moon are the eyes of the cosmic body; the right eye looks past reflection toward primordial radiance.'
        },
        {
            type: 'node',
            id: 'left_ear',
            tags: ['greek:ouas', 'memory:lethe', 'underworld:spring'],
            title: 'Left Ouas — Ear to the Cypress of Forgetfulness',
            description:
                'Recalls the Orphic gold lamellae warning the soul not to drink from the left-hand spring of Forgetfulness (Lēthē) beside the white cypress in Hades.'
        },
        {
            type: 'node',
            id: 'right_ear',
            tags: ['greek:ouas', 'memory:mnemosyne', 'underworld:password'],
            title: 'Right Ouas — Ear to the Lake of Memory',
            description:
                'Attuned to the right-hand waters of Mnēmosynē (Memory) and the sacred watchwords ("I am a child of Earth and starry Heaven") preserved on Orphic gold tablets.'
        },
        {
            type: 'node',
            id: 'left_nostril',
            tags: ['greek:rhines', 'breath:descent', 'cycle:generation'],
            title: 'Left Rhis — Breath of Descent into Flesh',
            description:
                'Marks the inhalation of soul into the wheel of birth and becoming (kyklos geneseōs).'
        },
        {
            type: 'node',
            id: 'right_nostril',
            tags: ['greek:rhines', 'ritual:incense', 'ascent:purification'],
            title: 'Right Rhis — Portal of Aromatic Offering',
            description:
                'Receives the specific ritual fumigations (frankincense, myrrh, storax, manna) prescribed at the head of each Orphic Hymn.'
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['greek:stoma', 'speech:hieros-logos', 'purity:abstinence'],
            title: 'Stoma — Gate of the Sacred Word & Purity',
            description:
                'Utters the Orphic Hieros Logos and gold-tablet passwords while guarding the Orphic life (bios Orphikos) through ritual abstinence from bloodshed.'
        }
    ]
};
