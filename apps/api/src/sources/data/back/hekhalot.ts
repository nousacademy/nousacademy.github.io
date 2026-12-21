import type { BodymapDataset } from '../types';

// Only cranial/postural nodes grounded in Hekhalot literature
// (Hekhalot Rabbati / Hekhalot Zutarti: placing the head between the knees
// during descent/ascent praxis and lifting the crown toward the Merkavah
// throne-chariot) are defined, and every `contains` entry matches a defined node.
export const hekhalotBackDataset: BodymapDataset = {
    id: 'hekhalot',
    label: 'Hekhalot — Merkavah Posture & Ascent [reconstruction]',
    entities: [
        {
            "id": "posterior_head",
            "tags": ["tradition:hekhalot", "motif:merkavah-posture", "source:hekhalot-zutarti"],
            "title": "Posterior Skull & Crown — Head Bowed Between the Knees",
            "description": "The back of the head is what the posture shows: the descender to the Merkavah bows his head between his knees during adjuration and hymn-recitation (Hekhalot Zutarti; Hagigah tradition), crown lowered toward the earth while the vision ascends through the seven palaces. The skull's rear is the map's honest centre — this tradition's body is known by its folding, not its facing.",
            "view": "back",
            "type": "region",
            "contains": ["crown_vertex", "occiput"]
        },
        {
            "id": "back_torso",
            "tags": ["tradition:hekhalot", "motif:ladder", "motif:wings", "source:hekhalot-rabbati-16"],
            "title": "Back & Spine — The Ladder and the Wings [reconstruction]",
            "description": "No Hekhalot text maps the spine. Two attested images are placed here as atlas overlay: the heavenly ladder whose one end is on earth and whose other end is at the right foot of the Throne of Glory (Hekhalot Rabbati 16), and the wings that fill the palaces — Metatron spreading his wings to rescue Ishmael (3 Enoch 1), the hayyot and seraphim who cover their faces and feet with wings before the Throne (Isaiah 6:2, as the corpus reads it). [Reconstruction: placement on the back is the atlas's, not the texts'.]",
            "view": "back",
            "type": "region",
            "contains": ["spine", "shoulder_blades"]
        },
        {
            "id": "posterior_legs",
            "tags": ["tradition:hekhalot", "motif:standing", "motif:trembling", "source:hekhalot-rabbati"],
            "title": "Calves & Heels — Trembling That Ends in Standing",
            "description": "The legs report the journey's two states: trembling and falling before the hayyot's 512 lightning eyes, then being supported and set standing to enter and see the King in His beauty (Hekhalot Rabbati). The heel is also where Shiur Qomah begins its measure of the divine body — the soles of His feet fill the entire world (Isaiah 66:1, as cited there) — a measure of God, not of the adept, whose own heels only have to hold him up.",
            "view": "back",
            "type": "region",
            "contains": ["calves", "heels"]
        },
        {
            "id": "crown_vertex",
            "tags": ["tradition:hekhalot", "motif:crown", "source:3-enoch-12"],
            "title": "Crown Vertex — Where a Crown Is Placed on Another",
            "description": "The apex of the skull, marked by contrast: in this corpus the crown is placed on Metatron, Prince of the Presence, and the hosts of heaven tremble before him (3 Enoch 12). The adept's crown stays bare and bowed. [Atlas overlay: node placement.]",
            "view": "back",
            "type": "node"
        },
        {
            "id": "occiput",
            "tags": ["tradition:hekhalot", "motif:bowed-head-praxis", "source:hekhalot-zutarti"],
            "title": "Occipital Base — Bowed Cranial Posture of Adjuration",
            "description": "The posterior base of the skull, prominent in the traditional posture of lowering the head between the knees while reciting divine names and hymns (Hekhalot Zutarti). The neck folds so the mouth can speak the names and the fingers count them, 112 times, neither more nor fewer (Hekhalot Rabbati 16).",
            "view": "back",
            "type": "node"
        },
        {
            "id": "spine",
            "tags": ["tradition:hekhalot", "motif:ladder", "source:hekhalot-rabbati-16"],
            "title": "Spine — The Heavenly Ladder [reconstruction]",
            "description": "Knowing the secret of the Merkavah is like having a ladder in one's house, to go up and down at will — for one purged of idolatry, sexual offense, bloodshed, and slander (Hekhalot Rabbati 15–16). The ladder's upper end rests at the right foot of the Throne of Glory. [Reconstruction: the ladder is attested; its placement along the spine is the atlas's overlay.]",
            "view": "back",
            "type": "node"
        },
        {
            "id": "shoulder_blades",
            "tags": ["tradition:hekhalot", "motif:wings", "source:3-enoch-1"],
            "title": "Shoulder Blades — Wings of the Rescuers [reconstruction]",
            "description": "The adept has no wings; the beings who save him do. Metatron spreads his wings and comes with great joy to rescue Ishmael from the fiery princes (3 Enoch 1); the seraphim cover face and feet with wings before the Throne (Isaiah 6:2). [Reconstruction: wing placement on the human back is the atlas's overlay, marking what the descender lacks and is carried by.]",
            "view": "back",
            "type": "node"
        },
        {
            "id": "calves",
            "tags": ["tradition:hekhalot", "motif:trembling", "source:hekhalot-rabbati"],
            "title": "Calves — Trembling Before the Hayyot",
            "description": "When Anafiel opens the gates of the seventh palace and the Holy Creatures lift their 512 eyes like lightning against him, the descender trembles and shakes, is awestruck and terrified, faints and falls (Hekhalot Rabbati). The calves are where that shaking is felt and where the guards' support is proven. [Atlas overlay: node placement.]",
            "view": "back",
            "type": "node"
        },
        {
            "id": "heels",
            "tags": ["tradition:hekhalot", "motif:shiur-qomah", "motif:standing", "source:shiur-qomah"],
            "title": "Heels & Soles — Standing, and the Measure That Is Not Yours",
            "description": "Metatron restores Ishmael's spirit and sets him on his feet (3 Enoch 1); to stand and depart in peace is the journey's verdict (Hagigah 14b). Shiur Qomah begins its measure at the other end of scale: the soles of God's feet fill the entire world, their height 3 myriad times 1,000 parasangs, right foot and left foot bearing secret names. The adept's soles measure nothing; they only hold him upright before the measure.",
            "view": "back",
            "type": "node"
        }
    ]
}