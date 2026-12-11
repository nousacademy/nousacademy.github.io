import type { BodymapDataset } from '../types';

export const orphic: BodymapDataset = {
    id: 'orphic',
    label: 'Orphic Tradition',
    font: 'Greek Polytonic',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['greek:kephale', 'vision:mirror', 'cosmos:phanes'],
            title: 'Kephalē — Mirror of Appearance & Cosmic Sight',
            description:
                'In Orphic myth, the infant Dionysus is entranced by his reflection in a mirror just before the Titans strike—marking the threshold where unified awareness enters multiplicity and illusion, yet retains the spark of Phanes (Primordial Light).',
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
            tags: ['greek:kardia', 'rebirth:seed', 'breath:pneuma'],
            title: 'Kardia & Phrenes — The Preserved Heart',
            description:
                'The indestructible axis of Orphic regeneration. When the Titans dismembered Dionysus, Athena rescued his still-beating heart (kardia) and bore it to Zeus—making the chest the seat of divine continuity within mortal flesh.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:soma', 'dismemberment:sevenfold', 'nature:titanic'],
            title: 'Sōma & Melē — The Sevenfold Division',
            description:
                'Represents the seven dismembered limbs and organs boiled and tasted by the Titans before Zeus struck them with his thunderbolt. In Orphic anthropogony, the body is the Titanic enclosure (sōma-sēma) from which the Dionysian spark seeks purification and reintegration.',
            contains: [
                'stomach',
                'liver',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        },

        // Diaphragm / chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['greek:kardia', 'myth:zagreus', 'rebirth:continuity'],
            title: 'Kardia — Seed of Reconstitution',
            description:
                'The lone organ spared from Titanic consumption; from this intact core the new Dionysus is reborn, symbolizing the unfragmented divine essence preserved within humanity.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:pneuma', 'breath:ether', 'song:hymn'],
            title: 'Pneuma — Breath of Cosmic Ether',
            description:
                'Draws in the surrounding air (aēr) and fiery ether celebrated in the Orphic Hymns, sustaining the voice that chants sacred verses of purification.'
        },

        // Head sensory nodes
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
        },

        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'purity:diet', 'nature:titanic'],
            title: 'Gastēr — Crucible of Abstinence',
            description:
                'Directly linked to the Titanic devouring of the bull-calf god; Orphic initiates purify this center through vegetarian abstinence (apochē empsychōn).'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'passion:heat', 'cosmos:earth'],
            title: 'Hēpar — Seat of Earthly Fervor',
            description:
                'Holds the dense, blood-heavy Titanic inheritance that must be tempered rather than indulged.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'ritual:libation', 'cosmos:heaven'],
            title: 'Right Cheir — Hand of Celestial Invocation',
            description:
                'Raised toward starry Ouranos in prayer and libation, affirming the soul’s heavenly lineage.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'ritual:tablet', 'underworld:guide'],
            title: 'Left Cheir — Bearer of the Gold Lamella',
            description:
                'Holds the inscribed funerary gold leaf buried with the initiate to guide the soul through the underworld.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:pous', 'ascent:release', 'cycle:liberation'],
            title: 'Right Pous — Step Out of the Wheel',
            description:
                'Represents stepping off the sorrowful cycle of rebirth onto the sacred path toward Persephone’s realm of the blessed.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:pous', 'descent:threshold', 'underworld:path'],
            title: 'Left Pous — Step Across the Threshold',
            description:
                'Marks the soul’s deliberate passage past the guardians of Hades toward the right-hand spring of Memory.'
        }
    ]
};