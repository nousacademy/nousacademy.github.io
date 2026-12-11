import type { BodymapDataset } from '../types';

export const dionysian: BodymapDataset = {
    id: 'dionysian',
    label: 'Dionysian Tradition',
    font: 'Greek Polytonic',
    entities: [
        // 3 primary regions
        {
            type: 'region',
            id: 'head',
            tags: ['greek:prosopon', 'mask:persona', 'madness:mania'],
            title: 'Prosōpon & Kephalē — The Mask & Divine Mania',
            description:
                'In Dionysian ritual and Attic tragedy, the head is the site of the mask (prosōpon) and sacred madness (mania)—loosening the fixed civic identity so the god can look through human eyes and speak through human breath.',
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
            tags: ['greek:enthousiasmos', 'breath:pneuma', 'song:dithyramb'],
            title: 'Phrenes & Kardia — Seat of Enthousiasmos',
            description:
                'The chest and midriff where divine possession (enthousiasmos — "having the god within") takes hold, transforming ordinary breath into the ritual cry (euoi) and dithyrambic chorus.',
            contains: [
                'heart',
                'lungs'
            ]
        },
        {
            type: 'region',
            id: 'torso',
            tags: ['greek:choreia', 'libation:oinos', 'release:lysios'],
            title: 'Sōma & Choreia — The Loosened Body in Dance',
            description:
                'Under Dionysus Lysios ("the Loosener"), the torso and limbs shed social constraint through wine, mountain-roaming (oreibasia), and percussive dance that reunites the body with wild vitality.',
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
            tags: ['greek:kardia', 'rhythm:tympanon', 'passion:ecstasy'],
            title: 'Kardia — Pulse of the Tympanon',
            description:
                'Entrains to the heavy frame-drum (tympanon) and castanets (krotala), driving the somatic pulse from guarded stillness into communal fervor.'
        },
        {
            type: 'node',
            id: 'lungs',
            tags: ['greek:pneuma', 'speech:euoi', 'song:chorus'],
            title: 'Pneuma — Breath of the Bacchic Cry',
            description:
                'Channels rhythmic inhalation and vocal release—from the ecstatic ritual shout (euoi) to the tragic and comic chorus.'
        },

        // Head sensory nodes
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
        },

        // Torso & limb nodes
        {
            type: 'node',
            id: 'stomach',
            tags: ['greek:gaster', 'libation:symposium', 'measure:temperance'],
            title: 'Gastēr — Vessel of the Mixed Krater',
            description:
                'Governs the threshold between sacred festivity and excess—honoring the Greek symposium custom of mixing wine with water to elevate rather than destroy reason.'
        },
        {
            type: 'node',
            id: 'liver',
            tags: ['greek:hepar', 'passion:vitality', 'release:inhibition'],
            title: 'Hēpar — Seat of Warmth & Unbound Life',
            description:
                'Kindled by wine and dance, softening rigid fear and melancholy into bold, generous vitality.'
        },
        {
            type: 'node',
            id: 'right_hand',
            tags: ['greek:cheir', 'ritual:thyrsus', 'nature:spring'],
            title: 'Right Cheir — Wielder of the Thyrsus',
            description:
                'Carries the fennel-wand tipped with ivy and pine-cone—striking rock to bring forth water or wine and marking sacred space.'
        },
        {
            type: 'node',
            id: 'left_hand',
            tags: ['greek:cheir', 'ritual:kantharos', 'libation:offering'],
            title: 'Left Cheir — Bearer of the Kantharos',
            description:
                'Holds the two-handled drinking cup (kantharos) raised in toast and poured onto the earth for the god.'
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['greek:pous', 'motion:choreia', 'rhythm:step'],
            title: 'Right Pous — Step of the Dithyrambic Circle',
            description:
                'Leads the circular choral dance around the altar (thymelē), binding individual motion into collective rhythm.'
        },
        {
            type: 'node',
            id: 'left_foot',
            tags: ['greek:pous', 'motion:oreibasia', 'release:ekstasis'],
            title: 'Left Pous — Stride of the Mountain-Roamers',
            description:
                'Carries the barefoot initiate up rugged slopes during nocturnal winter festivals (oreibasia), stepping outside domestic walls into ekstasis.'
        }
    ]
};