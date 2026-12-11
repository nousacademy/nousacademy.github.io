import { BodymapDataset } from "../types";

export const hekhalot: BodymapDataset = {
    id: 'hekhalot',
    label: 'Hekhalot',
    entities: [
        {
            type: 'node',
            id: 'left_ear',
            tags: ['value:80', 'glyph:mouth', 'letter:peh', 'planet:venus', 'merkabah:lion'],
            title: 'Left Ear - Mercy',
            description: "The left ear functions as the receptive gate through which sound, command, and the Divine Name are received prior to judgment. It corresponds to the flow of Chesed, allowing mercy to temper severity before perception hardens into accusation. In Hekhalot logic, this node prevents immediate rejection at the gates by ensuring openness without distortion."
        },
        {
            type: 'node',
            id: 'left_eye',
            tags: ['value:4', 'glyph:door', 'letter:dalet', 'planet:mars', 'merkabah:eagle'],
            title: 'Left Eye - Judgment',
            description:
                "The left eye governs visual discrimination and boundary-setting. Associated with Gevurah, it defines form and limit without excess severity. Balanced vision prevents burning fixation or condemnation, allowing forms to be seen clearly and lawfully during approach to the Merkabah."
        },
        {
            type: 'node',
            id: 'mouth',
            tags: ['value:2', 'glyph:house', 'letter:bet', 'planet:mercury', 'merkabah:human'],
            title: 'Mouth - Articulation',
            description: "The mouth mediates between mercy and judgment through lawful articulation. Governed by the letter Bet, it is the house of formation where tension becomes order. Correct speech, naming, or restraint opens gates in the Hekhalot ascent, while improper utterance results in sealing or expulsion."
        },
        {
            type: 'node',
            id: 'right_foot',
            tags: ['value:5', 'glyph:window', 'letter:he', 'zodiac:aries', 'merkabah:ox'],
            title: 'Right Foot - Manifestation',
            description: "The right foot represents grounding and embodied presence. Associated with the final Heh and Malkut, it is where all prior balance is tested. In Merkabah logic, the ability to stand confirms readiness to endure vision; collapse or falling signifies rejection."
        }

    ]
}