import type { BodymapDataset } from '../types';

export const homerOdyssey: BodymapDataset = {
    id: 'homer_odyssey',
    label: 'Homer — The Odyssey',
    font: 'Archaic Greek',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['greek:kephale', 'oath:identity', 'gate:perception'],
            title: 'Kephalē — Crown of Identity & Sensory Gates',
            description:
                'In the Odyssey, the head (kephalē) represents the totality of a person’s life and sacred honor rather than the seat of intellect. Oaths are sworn upon it, and its sensory portals regulate perception and guarded speech.',
            contains: [
                'left_ear',
                'right_ear',
                'left_eye',
                'right_eye',
                'left_nostril',
                'right_nostril',
                'mouth'
            ]
        },
        {
            type: 'region',
            id: 'diaphragm',
            tags: ['greek:phrenes', 'faculty:deliberation', 'breath:thumos'],
            title: 'Phrenes — Midriff of Wit & Command',
            description:
                'Enclosing the diaphragm, lungs, and chest cavity (stēthos), the phrenes serve as the primary psychosomatic command center of practical intelligence, foresight, and inner counsel—clouded by wine or grief, and retained in Hades only by the seer Tiresias.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:gaster', 'appetite:necessity', 'vitality:limbs'],
            title: 'Gastēr & Guia — Seat of Necessity & Mortal Strength',
            description:
                'The lower torso and articulated limbs anchor human vulnerability and physical endurance. Governed by the relentless demands of the belly (gastēr) and the vitality held in the knees (gounata), this region binds heroic will to mortal limits.',
            contains: [
                'stomach',
                'liver',
                'left_hand',
                'right_hand',
                'left_foot',
                'right_foot'
            ]
        },

        // Diaphragm / Chest nodes
        {
            type: 'node',
            id: 'heart',
            tags: ['greek:kradie', 'thumos:endurance', 'passion:restraint'],
            title: 'Kradiē / Ētor — Heart of Endurance',
            description:
                'Kradiē governs steadfast courage and fierce restraint—famously addressed aloud by Odysseus as his heart "barks" within him against the suitors. Ētor marks the vital core that melts under grief or exhaustion.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:psyche', 'breath:vital-force', 'thumos:counsel'],
            title: 'Thumos & Psychē — Breath-Spirit & Shade',
            description:
                'Houses the warm, turbulent breath-soul (thumos) of emotion and inner dialogue, alongside psychē—the animating breath that exits through the mouth or a wound at death to become a strengthless phantom in Hades.'
        },

        // Head sensory nodes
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
        },

        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'appetite:hunger', 'necessity:wandering'],
            title: 'Gastēr — The Tyrannical Belly',
            description:
                'Personified by Odysseus as an unrelenting master that drives mortals to toil, sail, and endure humiliation regardless of grief.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'passion:desire', 'torment:hubris'],
            title: 'Hēpar — Seat of Deep Desire & Torment',
            description:
                'Viewed as a vital seat of raw passion and life-blood; in the Underworld (Book 11), vultures endlessly tear at the liver of Tityos as punishment for hubris.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'faculty:craft', 'strength:bow'],
            title: 'Right Cheir — Hand of Mastery & the Bow',
            description:
                'Executes skilled craftsmanship (building the raft and marriage bed) and strings the great bow of Eurytus with effortless precision.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'faculty:defense', 'ritual:supplication'],
            title: 'Left Cheir — Hand of Defense & Supplication',
            description:
                'Steadies the shield in battle and reaches out in ritual supplication to touch the chin or knees of a host.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:gounata', 'vitality:strength', 'motion:advance'],
            title: 'Right Gony & Pous — Hinge of Mortal Strength',
            description:
                'In Homeric physiology, the knees and legs hold a person’s vital force; terror or shock immediately "loosens the knees" (lyto gounata).'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:gounata', 'ritual:supplication', 'vitality:endurance'],
            title: 'Left Gony & Pous — Altar of Supplication',
            description:
                'Clasped by suppliants (such as Odysseus before Arete and Nausicaa) to invoke sacred protection and guest-friendship (xenia).'
        }
    ]
};