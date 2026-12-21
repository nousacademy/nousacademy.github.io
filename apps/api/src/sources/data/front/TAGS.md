# Dataset tag vocabulary

Datasets live in `data/front/` (front nodes), `data/back/` (back view, e.g.
`qigong_back`), `data/head/` (head-only nodes from each source's front `head` region),
and `data/subtle/` (region entities moved out of front: `head`, `diaphragm`, `torso`).
Every entity in a dataset carries a `tags: string[]` array. This file documents every
tag currently used, what each namespace means, and the conventions to follow when
adding more.

Tags are **free-form strings** — the schema only enforces `z.array(z.string()).default([])`
(see `schema/bodymap.zod.ts`). Nothing validates the `key:value` format, and nothing in
the API branches on tag values. They are returned verbatim and rendered as pills in the
entity modal. This means a typo will never fail validation, so consistency is on us.

## Format

- Written as `key:value`, all lowercase.
- The **key (namespace) is dataset-scoped**: the same value under different keys does not
  imply the same thing (`force:motion` vs `breath:motion`,
  `descent:gravity` vs `pleasure:gravity`).
- Existing multi-word values use spaces and even a slash (`glyph:palm of hand`,
  `glyph:hand / point`, `glyph:wheel with mark`). New values should prefer
  kebab-case (`glyph:ox-goad`) if you don't need to match an existing transliteration.
- Tag order is conventional but not enforced. Current order:
  - Sefer Yetzirah mothers: `letter, value, glyph, mother`
  - Sefer Yetzirah doubles: `value, glyph, planet, seven`
  - Sefer Yetzirah elementals: `value, glyph, zodiac, twelve`
  - Hekhalot: `hebrew, motif, source` (front/head) or `tradition, motif, source` (back)
  - Phaedrus & Timaeus: two concept tags per entity, plus `source:` citation tags
  - Homer — The Odyssey: `greek, concept, concept`
  - Orphic Tradition: `greek, concept, concept`
  - Dionysian Tradition: `greek, concept, concept`
  - Eleusinian Mysteries: `greek, concept, concept`
  - Egyptian Book of the Dead: `egyptian, hieroglyph, concept, concept`
  - Tibetan Book of the Dead: `tibetan, concept, concept`
  - Qigong & Yangsheng: `pinyin, concept, concept`

## Inventory at a glance

683 distinct tags, 1201 instances, across 366 entities in 63 dataset files (18 front, 8 back, 18 head, 19 subtle; combined into 19 sources).

| Namespace | Meaning | Datasets | # values |
|---|---|---|---|
| `afterlife:` | Afterlife topography / sustenance | egyptian_book_of_the_dead | 5 |
| `alignment:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `appetite:` | Appetitive drive | homer_odyssey, phaedrus | 3 |
| `ascent:` | Upward movement / purification | eleusinian, orphic, phaedrus, tibetan_book_of_the_dead | 5 |
| `bardo:` | Bardo stage | tibetan_book_of_the_dead | 3 |
| `breath:` | Breath / vital force | dionysian, egyptian_book_of_the_dead, eleusinian, homer_odyssey, orphic, phaedrus, qigong | 14 |
| `buddha:` | Buddha family | tibetan_book_of_the_dead | 2 |
| `canopic:` | Canopic guardianship | egyptian_book_of_the_dead | 1 |
| `channel:` | Subtle channel / meridian | qigong, tibetan_book_of_the_dead, vedic | 5 |
| `compassion:` | Compassion aspect | tibetan_book_of_the_dead | 1 |
| `concept:` | Philosophical concept | pythagoreanism_harmony | 2 |
| `cosmos:` | Cosmic order | orphic | 4 |
| `cycle:` | Cycle of generation | eleusinian, orphic | 3 |
| `deities:` | Deity class | tibetan_book_of_the_dead | 2 |
| `deity:` | Named Egyptian deity | egyptian_book_of_the_dead | 11 |
| `descent:` | Downward movement / threshold | eleusinian, orphic, phaedrus, tibetan_book_of_the_dead | 4 |
| `desire:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `dismemberment:` | Titanic dismemberment | orphic | 1 |
| `dissolution:` | Elemental dissolution | tibetan_book_of_the_dead | 4 |
| `earth:` | Earth / vine / harvest | dionysian, eleusinian | 4 |
| `egyptian:` | Transliterated Egyptian anatomical/funerary term | egyptian_book_of_the_dead | 14 |
| `element:` | Material element | qigong, qumran_zodiac, tibetan_book_of_the_dead | 7 |
| `emblem:` | Ritual emblem | mysteries_of_isis | 2 |
| `emotion:` | Sacred affect | eleusinian, tibetan_book_of_the_dead | 3 |
| `energy:` | Lunar / solar energy | tibetan_book_of_the_dead | 2 |
| `eros:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `essence:` | Essence (jing) | qigong | 1 |
| `faculty:` | Cognitive/sensory faculty | homer_odyssey, phaedrus | 8 |
| `figure:` | Mythic figure | neoplatonism, plutarch_isis_osiris | 4 |
| `force:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `function:` | Physiological function | qigong | 6 |
| `gate:` | Gate / passage | homer_odyssey, qigong | 4 |
| `glyph:` | Proto-Canaanite pictograph / letter meaning | sefer_yetzirah | 21 |
| `grade:` | Mithraic grade | mithraism_mysteries | 6 |
| `greek:` | Archaic Greek anatomical/psychic term | dionysian, eleusinian, homer_odyssey, orphic | 21 |
| `grief:` | Odyssey-only concept keywords | homer_odyssey | 1 |
| `group:` | — | sefer_yetzirah | 2 |
| `hebrew:` | Transliterated Hebrew anatomical/doctrinal term | hekhalot | 12 |
| `hieroglyph:` | Lowercase Gardiner sign code (`d1`, `f34`, `d10`, …) | egyptian_book_of_the_dead | 15 |
| `instruction:` | Instructional text | tibetan_book_of_the_dead | 1 |
| `judgment:` | Weighing / judgment | egyptian_book_of_the_dead | 3 |
| `karma:` | Karmic propulsion | tibetan_book_of_the_dead | 1 |
| `layer:` | Microcosmic stratum | gnosticism_pleroma_kenoma, neoplatonism | 5 |
| `letter:` | Hebrew letter (lowercase transliteration) | sefer_yetzirah | 3 |
| `libation:` | Wine / pouring ritual | dionysian, eleusinian | 5 |
| `liberation:` | Liberation | tibetan_book_of_the_dead | 1 |
| `limbs:` | Limbs | qigong | 1 |
| `logos:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `luminosity:` | Clear light / lights | tibetan_book_of_the_dead | 2 |
| `madness:` | Divine madness | dionysian | 1 |
| `mask:` | Mask / persona | dionysian | 1 |
| `measure:` | Measure / temperance | dionysian | 1 |
| `memory:` | Memory / recollection | egyptian_book_of_the_dead, orphic | 3 |
| `mirror:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `mother:` | Element of a mother letter | sefer_yetzirah | 3 |
| `motif:` | Mythic motif keyword | gnosticism_pleroma_kenoma, hekhalot, mithraism_mysteries, mysteries_of_isis, neoplatonism, phaedrus, plato_republic, plutarch_isis_osiris, pythagoreanism_harmony, qigong, qumran_zodiac, sefer_yetzirah, tibetan_book_of_the_dead, vedic | 141 |
| `motion:` | Movement / dance | dionysian, egyptian_book_of_the_dead, homer_odyssey | 4 |
| `myth:` | Mythic motif | eleusinian, orphic | 3 |
| `nature:` | Wild / elemental nature | dionysian, eleusinian, orphic | 4 |
| `necessity:` | Odyssey-only concept keywords | homer_odyssey | 1 |
| `oath:` | Odyssey-only concept keywords | homer_odyssey | 1 |
| `orifice:` | Sensory orifice (qi qiao) | qigong | 1 |
| `passion:` | Passion / desire | dionysian, homer_odyssey, orphic | 5 |
| `pinyin:` | Hanyu Pinyin term (organ, dantian, orifice) | qigong | 20 |
| `planet:` | Classical planet | mithraic_mysteries, sefer_yetzirah | 7 |
| `pleasure:` | Phaedrus-only concept keywords (one value each) | phaedrus | 1 |
| `point:` | Acupuncture point | qigong | 3 |
| `practice:` | Qigong practice | qigong | 2 |
| `procession:` | Pilgrim route | eleusinian | 1 |
| `protection:` | Protective spell / ward | egyptian_book_of_the_dead | 1 |
| `psyche:` | Tripartite soul (Plato) | phaedrus | 3 |
| `purification:` | Purification | egyptian_book_of_the_dead, eleusinian | 4 |
| `purity:` | Ritual purity | orphic | 2 |
| `ratio:` | Light/darkness ratio | qumran_zodiac | 10 |
| `rebirth:` | Rebirth / reconstitution | egyptian_book_of_the_dead, eleusinian, orphic | 4 |
| `release:` | Release / loosening | dionysian | 3 |
| `rhythm:` | Rhythm / percussion | dionysian | 2 |
| `rite:` | Ritual stage / action | eleusinian, mysteries_of_isis | 7 |
| `ritual:` | Ritual action | dionysian, egyptian_book_of_the_dead, eleusinian, homer_odyssey, orphic, tibetan_book_of_the_dead | 15 |
| `scent:` | Scent / olfaction | dionysian, eleusinian, homer_odyssey | 3 |
| `seat:` | Seat / locus | vedic | 1 |
| `seven:` | Membership in the seven doubles | sefer_yetzirah | 1 |
| `sight:` | Odyssey-only concept keywords | homer_odyssey | 1 |
| `silence:` | Secrecy / silence | eleusinian | 2 |
| `song:` | Song / hymn | dionysian, homer_odyssey, orphic | 4 |
| `soul:` | Egyptian soul components | egyptian_book_of_the_dead | 1 |
| `sound:` | Sound / music | dionysian, eleusinian, tibetan_book_of_the_dead | 4 |
| `source:` | Classical text cited | egyptian_book_of_the_dead, gnosticism_pleroma_kenoma, hekhalot, mithraism_mysteries, mysteries_of_isis, neoplatonism, phaedrus, plato_republic, plutarch_isis_osiris, pythagoreanism_harmony, qigong, qumran_zodiac, sefer_yetzirah, tibetan_book_of_the_dead, vedic | 48 |
| `speech:` | Speech / renown | dionysian, egyptian_book_of_the_dead, eleusinian, homer_odyssey, orphic, phaedrus, tibetan_book_of_the_dead | 11 |
| `spell:` | Spell / incantation | egyptian_book_of_the_dead | 3 |
| `status:` | Editorial/reconstruction status | qumran_zodiac | 1 |
| `strength:` | Odyssey-only concept keywords | homer_odyssey | 1 |
| `symbol:` | Cult symbol | egyptian_book_of_the_dead, eleusinian, mysteries_of_isis, plutarch_isis_osiris | 4 |
| `systoichia:` | Pythagorean column pair | pythagoreanism_harmony | 6 |
| `theater:` | Theater / mimesis | dionysian | 1 |
| `threshold:` | Gate / passage | egyptian_book_of_the_dead | 1 |
| `thumos:` | Spiritedness | homer_odyssey, phaedrus | 3 |
| `tibetan:` | Transliterated Tibetan anatomical/doctrinal term | tibetan_book_of_the_dead | 14 |
| `torment:` | Odyssey-only concept keywords | homer_odyssey | 1 |
| `tradition:` | Philosophical tradition | egyptian_book_of_the_dead, gnosticism_pleroma_kenoma, hekhalot, mithraism_mysteries, mysteries_of_isis, neoplatonism, phaedrus, plato_republic, plutarch_isis_osiris, pythagoreanism_harmony, qigong, qumran_zodiac, sefer_yetzirah, tibetan_book_of_the_dead, vedic | 15 |
| `trance:` | Trance / awakening | dionysian | 1 |
| `transference:` | Transference (phowa) | tibetan_book_of_the_dead | 1 |
| `twelve:` | Membership in the twelve elementals | sefer_yetzirah | 1 |
| `underworld:` | Underworld topography | orphic | 4 |
| `value:` | Gematria value of the letter | sefer_yetzirah | 22 |
| `vayu:` | Vital wind (vāyu) | vedic | 8 |
| `vehicle:` | Subtle vehicle | neoplatonism | 2 |
| `vision:` | Vision / appearance | dionysian, egyptian_book_of_the_dead, eleusinian, orphic, qigong, tibetan_book_of_the_dead | 10 |
| `vitality:` | Odyssey-only concept keywords | homer_odyssey | 4 |
| `wisdom:` | Wisdom aspect | tibetan_book_of_the_dead | 2 |
| `zang:` | Zang / Fu organ pairing | qigong | 5 |
| `zodiac:` | Zodiac sign | qumran_zodiac, sefer_yetzirah | 12 |

Values per namespace:

- `afterlife:` akhet, gates, reed-fields, sustenance, wholeness
- `alignment:` obedience
- `appetite:` hunger, necessity, weight
- `ascent:` divine, pure-land, purification, release, telesterion
- `bardo:` chikhai, chonyid, sidpa
- `breath:` calm, descent, ether, exit, intake, life, motion, north-wind, pneuma, qi, release,
  thumos, vital-force, xingqi
- `buddha:` amitabha, vairocana
- `canopic:` guardian
- `channel:` avadhuti-uma, du-mai, rkang-ma, ro-ma, sushumna-axis
- `compassion:` skillful-means
- `concept:` harmonia-ratio, rhythmic-attunement
- `cosmos:` earth, heaven, phanes, sun
- `cycle:` generation, liberation, seed
- `deities:` peaceful, wrathful
- `deity:` atum, duamutef, hapy, horus, imsety, isis, osiris, ptah, qebehsenuef, ra, thoth
- `descent:` gravity, samsara, threshold, underworld
- `desire:` image
- `dismemberment:` sevenfold
- `dissolution:` breath, dryness, elements, warmth
- `earth:` pennyroyal, seed, vine, womb
- `egyptian:` drt, fnd, ggt, ib, inh, irt, khet, mht, mist, msdr, r, rd, taw, tp
- `element:` air, earth, fire, metal, water, wind, wood
- `emblem:` libation-vessel, sistrum
- `emotion:` anger, awe, phrike
- `energy:` lunar, solar
- `eros:` awakening
- `essence:` jing
- `faculty:` concealment, counsel, craft, defense, deliberation, omen, vigilance, vision
- `figure:` harpocrates, isis, osiris, psyche
- `force:` motion
- `function:` convey-waste, course-qi, decision, separate-pure-impure, store-discharge-fluid,
  transport-qi
- `gate:` jia-ji, perception, wei-lu, yu-zhen
- `glyph:` blade, door, enclosure, eye, fish, hand / point, head, hook, house, leg, mark, monkey,
  mouth, ox, ox-goad, palm of hand, support, tooth, water, wheel with mark, window
- `grade:` corax, heliodromus, leo, miles, pater, perses
- `greek:` cheir, choreia, enthousiasmos, epopteia, gaster, gounata, hepar, kardia, kephale,
  kradie, nesteia, ophthalmos, ouas, phrenes, pneuma, pous, prosopon, psyche, rhines, soma,
  stoma
- `grief:` tears
- `group:` paired-correspondences, three-mothers
- `hebrew:` birkaim, einayim, guf, keter, lev, oznayim, peh, raglayim, rosh, ruach, shiur-qomah,
  yadayim
- `hieroglyph:` d1, d10, d13, d19, d21, d4, d46, d52, d58, f21, f32, f34, f44, f51, p5
- `instruction:` thodol
- `judgment:` hearing, maat, scale
- `karma:` wandering
- `layer:` corporeal, corporeal-logoi, hylic-archontic, pneumatic-nous, psychic-anima
- `letter:` aleph, mem, shin
- `libation:` krater, kykeon, offering, oinos, symposium
- `liberation:` hearing
- `limbs:` si-zhi
- `logos:` judgment
- `luminosity:` clear-light, five-lights
- `madness:` mania
- `mask:` persona
- `measure:` temperance
- `memory:` lethe, mnemosyne, truth
- `mirror:` illusion
- `mother:` air, fire, water
- `motif:` adjuration, allegory-disorder, allegory-logos, allegory-receptacle, apana,
  archontic-melothesia, aristocracy, ascent-past-archons, autumn-equinox, base-of-axis, base-pole,
  bowed-head-praxis, breath, breath-revival, bridal-chamber-seal, brow-disc-serpent, cautes-ascent,
  cautopates-descent, central-axis, central-channel, central-pole, charioteer-nous,
  charioteer-reins, contemplation, corporeal-boundary, counting, cranial-junction, crown,
  crown-ascent, cult-banquet, democracy, descent, descent-into-hyle, devotion-revelation,
  dexiosis-dagger, dexiosis-pact, dissolution-stages, divine-body, divine-names, earth-dissolution,
  embodied-contact, epinoia-illumination, epistrophe-one, eye-of-horus, fear, formative-heat,
  gatekeepers, grades, guarded-secret, han-xiong-ba-bei, harvest-transition, head-between-knees,
  heptad-dyad, high-solar-arc, hylic-appetite, hymns, hyperuranian-ascent, immortality-path,
  inbreathed-pneuma, initiation-renewal, inner-spark, katharsis, katharsis-regimen, kenoma-action,
  ladder, left-limb-pole, left-pole, left-wing-growth, light-return, limit-unlimited,
  lower-animation, lower-axial-conduit, lower-axis, lower-midline, luna-nocturnal, mediation,
  merkavah-posture, metatron, microcosmic-orbit, mid-axis, noetic-clarity, nous-soul-hinge,
  nutritive-process, oligarchy, palm-slippers, parasangs, pardes, phowa-crown, phowa-exit,
  pneuma-breath, posture, posture-threshold, prana, prayer-invocation, pre-solstice, qedushah,
  right-limb-pole, right-pole, right-wing-growth, ritual-emblem, root-of-axis, rooting-song, seals,
  seventh-palace, shade-descent, shiur-qomah, sleep-oblivion, solar-apex, solar-crown-initiate,
  song, sovereignty-memory, spherical-nous, standing, summer-solstice, tauroctony, tauroctony-grip,
  tetraktys, timocracy, transmigration, trembling, tyranny, udana, unbroken-series,
  upper-axial-gate, upper-axis, upper-gate, upper-path, upright-posture, vehicle, vernal-approach,
  vernal-threshold, vertical-procession, vision, vision-ascent, vital-center, weak-lower-limbs,
  wind-dissolution, wind-recession, wing-sprouting, wings, winter-nadir
- `motion:` advance, choreia, oreibasia, stride
- `myth:` kore, mirror, zagreus
- `nature:` harvest, spring, titanic, wild
- `necessity:` wandering
- `oath:` identity
- `orifice:` qi-qiao
- `passion:` desire, ecstasy, heat, restraint, vitality
- `pinyin:` bi, da-chang, dan, er, fei, gan, kou, mei, mu, pang-guang, pi, shang-dantian, shen,
  shou, wei, xia-dantian, xiao-chang, xin, zhong-dantian, zu
- `planet:` jupiter, mars, mercury, moon, saturn, sun, venus
- `pleasure:` gravity
- `point:` baihui-gv20, mingmen-gv4, yongquan-ki1
- `practice:` saliva, xingqi
- `procession:` hiera-hodos
- `protection:` spell-42
- `psyche:` epithumia, intellect, thumos
- `purification:` libation, natron, sea, water
- `purity:` abstinence, diet
- `ratio:` 1:8, 2:7, 3:6, 4:5, 5:4, 6:3, 7:2, 8:1, 25:38, 28:8
- `rebirth:` continuity, hope, maa-kheru, seed
- `release:` ekstasis, inhibition, lysios
- `rhythm:` step, tympanon
- `rite:` dromena, nesteia, password, purification, synthema, threshold, voluntary-death
- `ritual:` amulet, bell, gephyrismos, incense, invocation, kantharos, kernos, libation, mudra,
  offering, opening-mouth, supplication, tablet, thyrsus, torch
- `scent:` fermentation, omen, smoke
- `seat:` hridaya
- `seven:` doubles
- `sight:` recognition
- `silence:` arrheton, key
- `song:` chorus, dithyramb, enchantment, hymn
- `soul:` ba
- `sound:` aulos, bromios, gong, thunder
- `source:` 3-enoch-1, 3-enoch-12, 3-enoch-35-40, 3-enoch-48c, 4q186, apocryphon-of-john, apuleius,
  aristotle-metaphysics-1-5, aristoxenus, bardo-thodol, book-of-the-dead, chandogya-upanishad,
  gospel-of-philip, gospel-of-thomas, gospel-of-truth, hagigah-14b, hekhalot-rabbati,
  hekhalot-rabbati-16, hekhalot-rabbati-16-17, hekhalot-rabbati-17, hekhalot-zutarti,
  hippolytus-refutatio, huangdi-neijing, huangting-jing, iamblichus-vp, kshurika-upanishad,
  maaseh-merkavah, merkavah-rabbah, ostia-felicissimus, philolaus, pistis-sophia, plato,
  plato-phaedrus, plato-timaeus, plotinus, plotinus-enneads, plutarch, porphyry-de-antro,
  prasna-upanishad, proclus, proclus-elements, santa-prisca, sefer-yetzirah, shiur-qomah, suwen,
  tertullian, tripartite-tractate, upanishads
- `speech:` catharsis, euoi, heka, hieros-logos, iacchus, kleos, legomena, mantra, restraint,
  rhythm, synthema
- `spell:` 155-djed, 42, 42-backbone
- `status:` reconstruction
- `strength:` bow
- `symbol:` lunar, renewal, wedjat, wheat-ear
- `systoichia:` left-crooked-even, limit-unity, motion, rest, right-straight-odd,
  unlimited-plurality
- `theater:` mimesis
- `threshold:` passage
- `thumos:` counsel, courage, endurance
- `tibetan:` byung-ba, dung-khang, kha, mchin-pa, mig, pho-ba, phyag, rlung, rna-ba, smin-ma,
  sna, snying-ga, thig-le, zhabs
- `torment:` hubris
- `tradition:` egyptian, gnosticism, hekhalot, kabbalah, mithraism, mysteries-of-isis, neoplatonism,
  plato, platonism, plutarch-isis-osiris, pythagoreanism, qigong, qumran, tibetan-buddhism, vedic
- `trance:` awakening
- `transference:` phowa
- `twelve:` elementals
- `underworld:` guide, password, path, spring
- `value:` 1, 10, 100, 2, 20, 200, 3, 30, 300, 4, 40, 400, 5, 50, 6, 60, 7, 70, 8, 80, 9, 90
- `vayu:` apana, prana, samana, samana-apana, samana-vyana, udana, vyana, vyana-apana
- `vehicle:` augoeides, pneumatikon
- `vision:` darkness, deiknymena, epiphany, illusion, inner-sight, light, mirage, mirror,
  reflection, revelation
- `vitality:` endurance, limbs, mortal, strength
- `wisdom:` emptiness, mirror-like
- `zang:` fei, gan, pi-wei, shen, xin-fei
- `zodiac:` aquarius, aries, cancer, capricorn, gemini, leo, libra, pisces, sagittarius,
  scorpio, taurus, virgo

## Sefer Yetzirah (`sefer_yetzirah.ts`)

The Sefer Yetzirah source spans `front/sefer_yetzirah.ts` (3 mothers + 12 elementals),
`back/sefer_yetzirah.ts` (back-view structural regions), and `head/sefer_yetzirah.ts`
(the 7 doubles, head view only). Together: 34 entities (6 regions + 28 nodes), 124 tag
instances. Tags encode the Sefer Yetzirah letter system: 3 mothers, 7 doubles, 12
elementals.

### 3 mothers — regions

| Entity | `letter:` | `value:` | `glyph:` | `mother:` |
|---|---|---|---|---|
| `head` | shin | 300 | tooth | fire |
| `diaphragm` | aleph | 1 | ox | air |
| `torso` | mem | 40 | water | water |

### 7 doubles — nodes in `head/sefer_yetzirah.ts` (all carry `seven:doubles`)

Head view only. The letter is **not** tagged here; it appears only in the human-readable title
(e.g. "Kaph — Right Ear"). Add a `letter:` tag if you need it machine-readable.

| Entity | Letter (from title) | `value:` | `glyph:` | `planet:` |
|---|---|---|---|---|
| `right_ear` | Kaph | 20 | palm of hand | saturn |
| `right_eye` | Gimel | 3 | leg | jupiter |
| `right_nostril` | Resh | 200 | head | sun |
| `mouth` | Bet | 2 | house | mercury |
| `left_ear` | Pe | 80 | mouth | venus |
| `left_eye` | Dalet | 4 | door | mars |
| `left_nostril` | Taw | 400 | mark | moon |

### 12 elementals — nodes (all carry `twelve:elementals`)

The letter is again only in the title.

| Entity | Letter (from title) | `value:` | `glyph:` | `zodiac:` |
|---|---|---|---|---|
| `liver` | Ayin | 70 | eye | capricorn |
| `gall_bladder` | Lamed | 30 | ox-goad | libra |
| `right_kidney` | Vav | 6 | hook | taurus |
| `right_hand` | Chet | 8 | enclosure | cancer |
| `small_intestine` | Nun | 50 | fish | scorpio |
| `right_foot` | He | 5 | window | aries |
| `stomach` | Samekh | 60 | support | sagittarius |
| `spleen` | Qof | 100 | monkey | pisces |
| `left_kidney` | Tet | 9 | wheel with mark | leo |
| `large_intestine` | Tsadi | 90 | hook | aquarius |
| `left_hand` | Yod | 10 | hand / point | virgo |
| `left_foot` | Zayin | 7 | blade | gemini |

Note `glyph:hook` is shared by `right_kidney` and `left_kidney`/`large_intestine`;
glyph values are letter meanings, not unique ids.

## Hekhalot (`front/hekhalot.ts`, `head/hekhalot.ts`)

13 entities across front + head (3 regions + 10 nodes), 65 tag instances, 49 distinct tags.
Front/head entities use `hebrew:` transliterations plus `motif:` and `source:` tags. The
front `head` region's nodes (`crown`, `eyes`, `ears`, `mouth`) live in `head/hekhalot.ts`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `hebrew:rosh`, `motif:seventh-palace`, `motif:crown`, `source:hekhalot-rabbati-17` | Rosh — Head Before the Seventh Palace |
| `diaphragm` | region | `hebrew:lev`, `hebrew:ruach`, `motif:trembling`, `motif:hymns`, `source:hekhalot-rabbati`, `source:maaseh-merkavah` | Lev & Ruach — Heart and Breath in Trembling and Song |
| `torso` | region | `hebrew:guf`, `motif:descent`, `motif:gatekeepers`, `motif:shiur-qomah`, `source:hekhalot-rabbati-16-17` | Guf — The Body That Descends to the Chariot |
| `heart` | node | `hebrew:lev`, `motif:trembling`, `motif:fear`, `source:hekhalot-rabbati`, `source:3-enoch-1` | Lev — Heart That Trembles, Falls, and Is Held Up |
| `lungs` | node | `hebrew:ruach`, `motif:song`, `motif:breath`, `source:3-enoch-1`, `source:maaseh-merkavah` | Ruach — Breath That Returns as Song |
| `hands` | node | `hebrew:yadayim`, `motif:seals`, `motif:counting`, `source:hekhalot-rabbati-16`, `source:3-enoch-1` | Yadayim — Hands That Count, Present Seals, and Are Taken |
| `knees` | node | `hebrew:birkaim`, `motif:posture`, `motif:head-between-knees`, `source:hekhalot-zutarti`, `source:hagigah-14b` | Birkaim — Knees of the Bowed Posture |
| `feet` | node | `hebrew:raglayim`, `motif:standing`, `motif:ladder`, `source:hekhalot-rabbati-16`, `source:3-enoch-1` | Raglayim — Feet Set Standing Before the Throne |
| `shiur_qomah` | node | `hebrew:shiur-qomah`, `motif:divine-body`, `motif:parasangs`, `source:shiur-qomah`, `source:merkavah-rabbah` | Shiur Qomah — The Measure of the Divine Stature (Not the Human Body) |
| `crown` | node | `hebrew:keter`, `motif:crown`, `motif:metatron`, `source:3-enoch-12`, `source:3-enoch-48c` | Keter — The Crown (Literal, Not a Sefirah) |
| `eyes` | node | `hebrew:einayim`, `motif:pardes`, `motif:vision`, `source:hagigah-14b`, `source:hekhalot-rabbati` | Einayim — Eyes That Must Not Misname What They See |
| `ears` | node | `hebrew:oznayim`, `motif:hymns`, `motif:qedushah`, `source:hekhalot-rabbati-16`, `source:3-enoch-35-40` | Oznayim — Ears That Hear the Warning and the Song |
| `mouth` | node | `hebrew:peh`, `motif:divine-names`, `motif:seals`, `motif:adjuration`, `source:hekhalot-rabbati-16-17` | Peh — Mouth of Names, Seals, and Adjuration |

## Phaedrus & Timaeus (`front/phaedrus.ts`, `head/phaedrus.ts`)

9 entities (3 regions + 6 nodes), 33 tag instances, 19 distinct tags. Front entities
carry two concept keyword pairs plus `source:` tags; the anatomical localization of
head/chest/belly/liver is credited to Plato's Timaeus (69c–72d), while Phaedrus
imagery (charioteer, horses, recollection, rhetoric) carries `source:plato-phaedrus`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `psyche:intellect`, `ascent:divine`, `source:plato-timaeus`, `source:plato-phaedrus` | Nous — The Charioteer |
| `diaphragm` | region | `psyche:thumos`, `force:motion`, `source:plato-timaeus`, `source:plato-phaedrus` | Thumos — The Noble Horse |
| `torso` | region | `psyche:epithumia`, `descent:gravity`, `source:plato-timaeus`, `source:plato-phaedrus` | Epithumia — The Wayward Horse |
| `eyes` | node | `faculty:vision`, `eros:awakening`, `source:plato-phaedrus` | Vision — The Gate of Recollection |
| `brain` | node | `logos:judgment`, `psyche:intellect`, `source:plato-timaeus`, `source:plato-phaedrus` | Logistikon — Rational Part of the Soul |
| `heart` | node | `thumos:courage`, `alignment:obedience`, `source:plato-timaeus` | Courage — The Ally of Reason |
| `lungs` | node | `breath:motion`, `speech:rhythm`, `source:plato-timaeus`, `source:plato-phaedrus` | Breath — Vehicle of Logos |
| `liver` | node | `desire:image`, `mirror:illusion`, `source:plato-timaeus` | Imagination — The Mirror of Appetite |
| `stomach` | node | `appetite:weight`, `pleasure:gravity`, `source:plato-timaeus`, `source:plato-phaedrus` | Appetite — The Pull of the Earth |

## Plato — Republic, Ship & City (`subtle/plato_republic.ts`)

3 region entities, 11 tag instances, 7 distinct tags. Subtle-only knowledge set.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `source:plato`, `tradition:plato`, `motif:aristocracy` | Head — Aristocracy, The True Navigator |
| `diaphragm` | region | `source:plato`, `tradition:plato`, `motif:timocracy` | Thoracic — Timocracy, Rule of Honor |
| `torso` | region | `source:plato`, `tradition:plato`, `motif:oligarchy`, `motif:democracy`, `motif:tyranny` | Lower Body — Oligarchy, Democracy, Tyranny |

## Homer — The Odyssey (`homer_odyssey.ts`)

18 entities (3 regions + 15 nodes), 54 tag instances, 47 distinct tags. Every entity
carries three tags: one `greek:` transliteration plus two concept keywords (mirroring
the `phaedrus.ts` keyword convention). Several `greek:` terms recur across bilateral
pairs (`gaster`, `ophthalmos`, `ouas`, `rhines`, `cheir`, `gounata`), so 18 `greek:`
instances use only 12 distinct values.

Breakdown: `greek:` 12 distinct; reused concept namespaces 18 new values
(`faculty:` 7, `breath:` 5, `thumos:` 2, `speech:` 2, `appetite:` 2); Odyssey-specific
namespaces 17 values. 12 + 18 + 17 = 47.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `greek:kephale`, `oath:identity`, `gate:perception` | Kephalē — Crown of Identity & Sensory Gates |
| `diaphragm` | region | `greek:phrenes`, `faculty:deliberation`, `breath:thumos` | Phrenes — Midriff of Wit & Command |
| `torso` | region | `greek:gaster`, `appetite:necessity`, `vitality:limbs` | Gastēr & Guia — Seat of Necessity & Mortal Strength |
| `heart` | node | `greek:kradie`, `thumos:endurance`, `passion:restraint` | Kradiē / Ētor — Heart of Endurance |
| `lungs` | node | `greek:psyche`, `breath:vital-force`, `thumos:counsel` | Thumos & Psychē — Breath-Spirit & Shade |
| `mouth` | node | `greek:stoma`, `speech:restraint`, `breath:exit` | Stoma — Barrier of the Teeth |
| `left_eye` | node | `greek:ophthalmos`, `faculty:concealment`, `grief:tears` | Left Ophthalmos — Eye of Concealment & Tears |
| `right_eye` | node | `greek:ophthalmos`, `faculty:vigilance`, `sight:recognition` | Right Ophthalmos — Eye of Vigilance |
| `left_ear` | node | `greek:ouas`, `faculty:counsel`, `song:enchantment` | Left Ouas — Ear of Persuasion & Song |
| `right_ear` | node | `greek:ouas`, `faculty:omen`, `speech:kleos` | Right Ouas — Ear of Omens & Kleos |
| `left_nostril` | node | `greek:rhines`, `breath:release`, `vitality:mortal` | Left Rhis — Portal of Mortal Exhalation |
| `right_nostril` | node | `greek:rhines`, `breath:intake`, `scent:omen` | Right Rhis — Portal of Sacrificial Savour |
| `stomach` | node | `greek:gaster`, `appetite:hunger`, `necessity:wandering` | Gastēr — The Tyrannical Belly |
| `liver` | node | `greek:hepar`, `passion:desire`, `torment:hubris` | Hēpar — Seat of Deep Desire & Torment |
| `right_hand` | node | `greek:cheir`, `faculty:craft`, `strength:bow` | Right Cheir — Hand of Mastery & the Bow |
| `left_hand` | node | `greek:cheir`, `faculty:defense`, `ritual:supplication` | Left Cheir — Hand of Defense & Supplication |
| `right_foot` | node | `greek:gounata`, `vitality:strength`, `motion:advance` | Right Gony & Pous — Hinge of Mortal Strength |
| `left_foot` | node | `greek:gounata`, `ritual:supplication`, `vitality:endurance` | Left Gony & Pous — Altar of Supplication |

## Orphic Tradition (`orphic.ts`)

18 entities (3 regions + 15 nodes), 54 tag instances, 47 distinct tags. Every entity
carries one `greek:` transliteration plus two concept tags encoding the dismemberment
myth, gold-tablet underworld topography, and ritual purity. Bilateral terms repeat
(`kardia`, `ophthalmos`, `ouas`, `rhines`, `cheir`, `pous`), so 18 `greek:` instances use
only 12 distinct values.

Breakdown: `greek:` 12 distinct; reused concept namespaces 14 new values (`breath:` 3,
`ritual:` 3, `ascent:` 2, `memory:` 2, `speech:` 1, `passion:` 1, `descent:` 1,
`song:` 1); Orphic-specific namespaces 21 (`cosmos:` 4, `underworld:` 4, `vision:` 3,
`rebirth:` 2, `myth:` 2, `cycle:` 2, `purity:` 2, `dismemberment:` 1, `nature:` 1).
12 + 14 + 21 = 47.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `greek:kephale`, `vision:mirror`, `cosmos:phanes` | Kephalē — Mirror of Appearance & Cosmic Sight |
| `diaphragm` | region | `greek:kardia`, `rebirth:seed`, `breath:pneuma` | Kardia & Phrenes — The Preserved Heart |
| `torso` | region | `greek:soma`, `dismemberment:sevenfold`, `nature:titanic` | Sōma & Melē — The Sevenfold Division |
| `heart` | node | `greek:kardia`, `myth:zagreus`, `rebirth:continuity` | Kardia — Seed of Reconstitution |
| `lungs` | node | `greek:pneuma`, `breath:ether`, `song:hymn` | Pneuma — Breath of Cosmic Ether |
| `left_eye` | node | `greek:ophthalmos`, `vision:reflection`, `myth:mirror` | Left Ophthalmos — Gaze of the Mirror |
| `right_eye` | node | `greek:ophthalmos`, `vision:light`, `cosmos:sun` | Right Ophthalmos — Eye of Helios & Phanes |
| `left_ear` | node | `greek:ouas`, `memory:lethe`, `underworld:spring` | Left Ouas — Ear to the Cypress of Forgetfulness |
| `right_ear` | node | `greek:ouas`, `memory:mnemosyne`, `underworld:password` | Right Ouas — Ear to the Lake of Memory |
| `left_nostril` | node | `greek:rhines`, `breath:descent`, `cycle:generation` | Left Rhis — Breath of Descent into Flesh |
| `right_nostril` | node | `greek:rhines`, `ritual:incense`, `ascent:purification` | Right Rhis — Portal of Aromatic Offering |
| `mouth` | node | `greek:stoma`, `speech:hieros-logos`, `purity:abstinence` | Stoma — Gate of the Sacred Word & Purity |
| `stomach` | node | `greek:gaster`, `purity:diet`, `nature:titanic` | Gastēr — Crucible of Abstinence |
| `liver` | node | `greek:hepar`, `passion:heat`, `cosmos:earth` | Hēpar — Seat of Earthly Fervor |
| `right_hand` | node | `greek:cheir`, `ritual:libation`, `cosmos:heaven` | Right Cheir — Hand of Celestial Invocation |
| `left_hand` | node | `greek:cheir`, `ritual:tablet`, `underworld:guide` | Left Cheir — Bearer of the Gold Lamella |
| `right_foot` | node | `greek:pous`, `ascent:release`, `cycle:liberation` | Right Pous — Step Out of the Wheel |
| `left_foot` | node | `greek:pous`, `descent:threshold`, `underworld:path` | Left Pous — Step Across the Threshold |

## Dionysian Tradition (`dionysian.ts`)

18 entities (3 regions + 15 nodes), 54 tag instances, 47 distinct tags. Every entity
carries one `greek:` transliteration plus two concept tags covering the mask/persona,
divine mania, enthousiasmos, dithyrambic song, wine ritual, and the loosened dancing body.
Bilateral terms repeat (`kardia`, `ophthalmos`, `ouas`, `rhines`, `cheir`, `pous`), so 18
`greek:` instances use 13 distinct values.

Breakdown: `greek:` 13 distinct; reused concept namespaces 17 values (`ritual:` 3,
`speech:` 2, `song:` 2, `passion:` 2, `vision:` 2, `motion:` 2, `nature:` 2,
`breath:` 1, `scent:` 1); new namespaces 17 (`libation:` 4, `release:` 3, `rhythm:` 2,
`sound:` 2, plus `earth:`, `madness:`, `mask:`, `measure:`, `theater:`, `trance:`
with one each). 13 + 17 + 17 = 47.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `greek:prosopon`, `mask:persona`, `madness:mania` | Prosōpon & Kephalē — The Mask & Divine Mania |
| `diaphragm` | region | `greek:enthousiasmos`, `breath:pneuma`, `song:dithyramb` | Phrenes & Kardia — Seat of Enthousiasmos |
| `torso` | region | `greek:choreia`, `libation:oinos`, `release:lysios` | Sōma & Choreia — The Loosened Body in Dance |
| `heart` | node | `greek:kardia`, `rhythm:tympanon`, `passion:ecstasy` | Kardia — Pulse of the Tympanon |
| `lungs` | node | `greek:pneuma`, `speech:euoi`, `song:chorus` | Pneuma — Breath of the Bacchic Cry |
| `left_eye` | node | `greek:ophthalmos`, `vision:illusion`, `theater:mimesis` | Left Ophthalmos — Gaze Behind the Mask |
| `right_eye` | node | `greek:ophthalmos`, `vision:epiphany`, `nature:wild` | Right Ophthalmos — Sight of Divine Epiphany |
| `left_ear` | node | `greek:ouas`, `sound:aulos`, `trance:awakening` | Left Ouas — Ear to the Phrygian Aulos |
| `right_ear` | node | `greek:ouas`, `sound:bromios`, `song:dithyramb` | Right Ouas — Ear to Bromios (The Roarer) |
| `left_nostril` | node | `greek:rhines`, `scent:fermentation`, `earth:vine` | Left Rhis — Scent of Crushed Grape & Earth |
| `right_nostril` | node | `greek:rhines`, `ritual:incense`, `libation:krater` | Right Rhis — Fragrance of the Symposium Krater |
| `mouth` | node | `greek:stoma`, `libation:oinos`, `speech:catharsis` | Stoma — Portal of Wine & Tragic Speech |
| `stomach` | node | `greek:gaster`, `libation:symposium`, `measure:temperance` | Gastēr — Vessel of the Mixed Krater |
| `liver` | node | `greek:hepar`, `passion:vitality`, `release:inhibition` | Hēpar — Seat of Warmth & Unbound Life |
| `right_hand` | node | `greek:cheir`, `ritual:thyrsus`, `nature:spring` | Right Cheir — Wielder of the Thyrsus |
| `left_hand` | node | `greek:cheir`, `ritual:kantharos`, `libation:offering` | Left Cheir — Bearer of the Kantharos |
| `right_foot` | node | `greek:pous`, `motion:choreia`, `rhythm:step` | Right Pous — Step of the Dithyrambic Circle |
| `left_foot` | node | `greek:pous`, `motion:oreibasia`, `release:ekstasis` | Left Pous — Stride of the Mountain-Roamers |

## Eleusinian Mysteries (`eleusinian.ts`)

18 entities (3 regions + 15 nodes), 54 tag instances, 48 distinct tags. Every entity
carries one `greek:` transliteration plus two concept tags covering purification,
fasting and the kykeōn, the Sacred Way procession, the synthema ritual actions, and
visionary revelation (epopteia). Bilateral terms repeat (`ophthalmos`, `ouas`, `rhines`,
`cheir`, `pous`), so 18 `greek:` instances use 13 distinct values, 11 of which already
appear in the Homeric/Orphic/Dionysian datasets.

Breakdown: `greek:` 13; reused concept namespaces 23 values (`vision:` 3, `speech:` 3,
`ritual:` 3, `earth:` 3, `descent:` 2, `breath:` 1, `ascent:` 1, `scent:` 1, `nature:` 1,
`cycle:` 1, `libation:` 1, `rebirth:` 1, `myth:` 1, `sound:` 1); new namespaces 12
(`rite:` 4, `silence:` 2, `emotion:` 2, `purification:` 2, `symbol:` 1, `procession:` 1).
13 + 23 + 12 = 48.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `greek:epopteia`, `vision:revelation`, `silence:arrheton` | Kephalē & Epopteia — Crown of Vision & Sacred Silence |
| `diaphragm` | region | `greek:phrenes`, `emotion:awe`, `rite:dromena` | Phrenes & Kardia — Seat of Terror, Awe & Wonder |
| `torso` | region | `greek:nesteia`, `libation:kykeon`, `earth:seed` | Gastēr & Sōma — Fasting, Kykeōn & Earthly Renewal |
| `heart` | node | `greek:kardia`, `emotion:phrike`, `rebirth:hope` | Kardia — Heart of Sacred Dread & Consolation |
| `lungs` | node | `greek:pneuma`, `speech:iacchus`, `breath:calm` | Pneuma — Breath of the Iacchus Chant |
| `left_eye` | node | `greek:ophthalmos`, `vision:darkness`, `descent:underworld` | Left Ophthalmos — Eye of Veiled Wandering |
| `right_eye` | node | `greek:ophthalmos`, `vision:deiknymena`, `symbol:wheat-ear` | Right Ophthalmos — Eye of the Revealed Ear of Grain |
| `left_ear` | node | `greek:ouas`, `speech:legomena`, `rite:password` | Left Ouas — Ear to the Legomena |
| `right_ear` | node | `greek:ouas`, `sound:gong`, `myth:kore` | Right Ouas — Ear to the Bronze Gong & Persephone’s Call |
| `left_nostril` | node | `greek:rhines`, `purification:sea`, `scent:smoke` | Left Rhis — Scent of Salt Sea & Torch Smoke |
| `right_nostril` | node | `greek:rhines`, `earth:pennyroyal`, `nature:harvest` | Right Rhis — Aroma of Glechōn & Threshing Floor |
| `mouth` | node | `greek:stoma`, `silence:key`, `speech:synthema` | Stoma — Sealed by the Golden Key of Silence |
| `stomach` | node | `greek:gaster`, `rite:nesteia`, `libation:kykeon` | Gastēr — Crucible of Fast & Kykeōn |
| `liver` | node | `greek:hepar`, `earth:womb`, `cycle:seed` | Hēpar — Seat of Chthonic Kinship |
| `right_hand` | node | `greek:cheir`, `ritual:kernos`, `rite:synthema` | Right Cheir — Hand of the Sacred Basket (Kistē) |
| `left_hand` | node | `greek:cheir`, `ritual:torch`, `purification:water` | Left Cheir — Bearer of the Mystēs Torch & Staff |
| `right_foot` | node | `greek:pous`, `procession:hiera-hodos`, `ascent:telesterion` | Right Pous — Step Along the Sacred Way |
| `left_foot` | node | `greek:pous`, `ritual:gephyrismos`, `descent:threshold` | Left Pous — Crossing the Bridge of Gephyrismos |

## Egyptian Book of the Dead (`front/egyptian_book_of_the_dead.ts`, `head/egyptian_book_of_the_dead.ts`)

25 entities (3 regions + 22 nodes), 101 tag instances, 67 distinct tags. Labels: `Egyptian Book of the Dead`, font `Noto Sans Egyptian Hieroglyphs`. Canopic guardianship is limited to the four canopic organs: Imsety guards the liver, Hapy the lungs, Duamutef the stomach, and Qebehsenuef the intestines.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `egyptian:tp`, `hieroglyph:d1`, `deity:atum`, `afterlife:akhet` | Tp — Crown of Light, Sight & True Speech |
| `diaphragm` | region | `egyptian:ib`, `hieroglyph:f34`, `judgment:maat`, `soul:ba` | Ib & Haty — Seat of Heart, Memory & Judgment |
| `torso` | region | `egyptian:khet`, `hieroglyph:f32`, `deity:osiris`, `rebirth:maa-kheru` | Khet & Iawt — Glorified Body & Stride in the Duat |
| `heart` | node | `egyptian:ib`, `hieroglyph:f34`, `judgment:scale`, `memory:truth` | Ib — Heart Weighed Against Ma’at |
| `lungs` | node | `egyptian:taw`, `hieroglyph:p5`, `deity:hapy`, `canopic:guardian`, `breath:life` | Taw — Lungs Under Hapy’s Guard & Breath of Life |
| `left_eye` | node | `egyptian:irt`, `hieroglyph:d10`, `deity:horus`, `symbol:wedjat` | Left Irt — Eye of Horus & Wholeness |
| `right_eye` | node | `egyptian:irt`, `hieroglyph:d4`, `deity:ra`, `vision:light` | Right Irt — Solar Gaze of Ra |
| `left_ear` | node | `egyptian:msdr`, `hieroglyph:f21`, `deity:isis`, `ritual:invocation` | Left Msdr — Ear of Lament & Protection |
| `right_ear` | node | `egyptian:msdr`, `hieroglyph:f21`, `deity:thoth`, `judgment:hearing` | Right Msdr — Ear Attuned to Wisdom & Ma’at |
| `left_nostril` | node | `egyptian:fnd`, `hieroglyph:d19`, `breath:north-wind`, `afterlife:sustenance` | Left Fnd — Portal of the Sweet North Wind |
| `right_nostril` | node | `egyptian:fnd`, `hieroglyph:d19`, `ritual:incense`, `purification:natron` | Right Fnd — Scent of Incense & Sacred Resin |
| `mouth` | node | `egyptian:r`, `hieroglyph:d21`, `ritual:opening-mouth`, `speech:heka` | R — Mouth of Heka & Offering |
| `left_eyebrow` | node | `egyptian:inh`, `hieroglyph:d13`, `vision:light`, `protection:spell-42` | Left Inh — Brow Over the Eye of Horus |
| `right_eyebrow` | node | `egyptian:inh`, `hieroglyph:d13`, `deity:ra`, `afterlife:akhet` | Right Inh — Brow & Solar Gaze Toward the Horizon |
| `stomach` | node | `egyptian:khet`, `hieroglyph:f32`, `deity:duamutef`, `canopic:guardian` | Khet — Vessel of Sustenance & Canopic Care |
| `liver` | node | `egyptian:mist`, `hieroglyph:f44`, `deity:imsety`, `canopic:guardian` | Mist — Liver Under Imsety’s Guard |
| `small_intestine` | node | `egyptian:mht`, `hieroglyph:f51`, `deity:qebehsenuef`, `canopic:guardian` | Mht — Small Intestine Under Qebehsenuef’s Guard |
| `large_intestine` | node | `egyptian:mht`, `hieroglyph:f51`, `deity:qebehsenuef`, `canopic:guardian` | Mht — Large Intestine Under Qebehsenuef’s Guard |
| `bladder` | node | `egyptian:khet`, `hieroglyph:d52`, `purification:libation`, `protection:spell-42` | Inner Viscera — Bladder & Fluid Purification |
| `left_kidney` | node | `egyptian:ggt`, `hieroglyph:f51`, `protection:spell-42`, `afterlife:wholeness` | Left Ggt — Left Kidney & Vital Preservation |
| `right_kidney` | node | `egyptian:ggt`, `hieroglyph:f51`, `protection:spell-42`, `rebirth:maa-kheru` | Right Ggt — Right Kidney & Bodily Completeness |
| `right_hand` | node | `egyptian:drt`, `hieroglyph:d46`, `ritual:offering`, `deity:ptah` | Right Drt — Hand of Craft & Presentation |
| `left_hand` | node | `egyptian:drt`, `hieroglyph:d46`, `ritual:amulet`, `protection:spell-42` | Left Drt — Hand of Amulet & Ward |
| `right_foot` | node | `egyptian:rd`, `hieroglyph:d58`, `afterlife:reed-fields`, `motion:stride` | Right Rd — Step into the Field of Reeds |
| `left_foot` | node | `egyptian:rd`, `hieroglyph:d58`, `afterlife:gates`, `threshold:passage` | Left Rd — Crossing the Gates of the Duat |

## Tibetan Book of the Dead (`tibetan_book_of_the_dead.ts`)

20 entities (3 regions + 17 nodes), 60 tag instances, 50 distinct tags. Labels: `Tibetan Book of the Dead (Bardo Thödol)`, font `Noto Sans Tibetan`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tibetan:dung-khang`, `bardo:chonyid`, `deities:wrathful` | Dung-Khang — Conch-Shell House of Wrathful Luminosity |
| `diaphragm` | region | `tibetan:snying-ga`, `bardo:chikhai`, `deities:peaceful` | Snying-Ga — Heart Mandala of the Peaceful Deities |
| `torso` | region | `tibetan:byung-ba`, `bardo:sidpa`, `dissolution:elements` | Byung-Ba — Elemental Vessel & Karmic Winds |
| `heart` | node | `tibetan:thig-le`, `luminosity:clear-light`, `buddha:vairocana` | Thig-Le — Indestructible Drop & Ground Clear Light |
| `lungs` | node | `tibetan:rlung`, `element:wind`, `dissolution:breath` | Rlung — Subtle Winds & Cessation of Outer Breath |
| `left_eye` | node | `tibetan:mig`, `element:earth`, `vision:mirage` | Left Mig — Dissolution of Earth & Mirage Vision |
| `right_eye` | node | `tibetan:mig`, `luminosity:five-lights`, `buddha:amitabha` | Right Mig — Beholding the Five Wisdom Lights |
| `left_ear` | node | `tibetan:rna-ba`, `element:water`, `sound:thunder` | Left Rna-Ba — Hearing the Roar of Dharmata |
| `right_ear` | node | `tibetan:rna-ba`, `liberation:hearing`, `instruction:thodol` | Right Rna-Ba — Portal of Liberation Through Hearing |
| `left_nostril` | node | `tibetan:sna`, `channel:rkang-ma`, `energy:lunar` | Left Sna — Lunar Channel (Rkyang-Ma) |
| `right_nostril` | node | `tibetan:sna`, `channel:ro-ma`, `energy:solar` | Right Sna — Solar Channel (Ro-Ma) |
| `mouth` | node | `tibetan:kha`, `speech:mantra`, `dissolution:dryness` | Kha — Seat of Mantra & Drying of Fluids |
| `left_eyebrow` | node | `tibetan:smin-ma`, `bardo:chonyid`, `luminosity:five-lights` | Left Smin-Ma — Brow Arch & Emerging Luminosity |
| `right_eyebrow` | node | `tibetan:smin-ma`, `deities:wrathful`, `bardo:chonyid` | Right Smin-Ma — Brow Arch & Wrathful Vision |
| `stomach` | node | `tibetan:pho-ba`, `element:fire`, `dissolution:warmth` | Pho-Ba — Digestive Fire & Withdrawal of Heat |
| `liver` | node | `tibetan:mchin-pa`, `emotion:anger`, `wisdom:mirror-like` | Mchin-Pa — Transmutation of Anger into Mirror-Like Wisdom |
| `right_hand` | node | `tibetan:phyag`, `ritual:mudra`, `compassion:skillful-means` | Right Phyag — Gesture of Fearlessness & Skillful Means |
| `left_hand` | node | `tibetan:phyag`, `ritual:bell`, `wisdom:emptiness` | Left Phyag — Bearer of the Wisdom Bell (Dril-Bu) |
| `right_foot` | node | `tibetan:zhabs`, `ascent:pure-land`, `transference:phowa` | Right Zhabs — Step Toward Pure Realm Liberation |
| `left_foot` | node | `tibetan:zhabs`, `descent:samsara`, `karma:wandering` | Left Zhabs — Step Driven by Karmic Winds |

## Classical Chinese Qigong & Yangsheng (`qigong.ts`)

27 entities (3 regions + 24 nodes), 81 tag instances, 47 distinct tags. Most entities
carry three tags (`pinyin:` term + two concept tags); the three regions carry four tags.
Bilateral terms repeat (`mu`, `er`, `bi`, `mei`, `shou`, `zu`, `shen`), so 27 `pinyin:`
instances use 20 distinct values. Namespaces used here and nowhere else: `pinyin`,
`zang`, `source`, `practice`, `function`, `essence`, `limbs`, `orifice`.

Breakdown of 47: new namespaces 39 (`pinyin:` 20, `function:` 6, `zang:` 5, `source:` 3,
`practice:` 2, `essence:`/`limbs:`/`orifice:` 1 each); new values in existing
namespaces 5 (`breath:` 2, `element:` 2, `vision:` 1); 3 values already existed verbatim
(`element:earth`, `element:fire`, `element:water`). 39 + 5 + 3 = 47.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `pinyin:shang-dantian`, `orifice:qi-qiao`, `source:huangting-jing` | Shang Dantian & Qi Qiao — Upper Field & Sensory Orifices |
| `diaphragm` | region | `pinyin:zhong-dantian`, `zang:xin-fei`, `source:huangdi-neijing` | Zhong Dantian & Chest Zang — Heart and Lung Domain |
| `torso` | region | `pinyin:xia-dantian`, `practice:xingqi`, `limbs:si-zhi` | Xia Dantian, Zang-Fu & Four Limbs — Core & Circulation |
| `heart` | node | `pinyin:xin`, `element:fire`, `source:suwen` | Xin — Sovereign Organ & Seat of Shenming |
| `lungs` | node | `pinyin:fei`, `element:metal`, `breath:qi` | Fei — Canopy Organ Governing Qi & Breath |
| `left_eye` | node | `pinyin:mu`, `zang:gan`, `element:wood` | Left Mu — Sensory Opening of the Liver (Gan) |
| `right_eye` | node | `pinyin:mu`, `vision:inner-sight`, `source:huangting-jing` | Right Mu — Contemplative & Inner Vision |
| `left_ear` | node | `pinyin:er`, `zang:shen`, `element:water` | Left Er — Sensory Opening of the Kidneys (Shen) |
| `right_ear` | node | `pinyin:er`, `orifice:qi-qiao`, `source:huangdi-neijing` | Right Er — Auditory Gate of Qi Circulation |
| `left_nostril` | node | `pinyin:bi`, `zang:fei`, `breath:xingqi` | Left Bi — Nasal Gate of Breath & Qi |
| `right_nostril` | node | `pinyin:bi`, `element:metal`, `source:huangdi-neijing` | Right Bi — Lung Orifice & Scent Discrimination |
| `mouth` | node | `pinyin:kou`, `zang:pi-wei`, `practice:saliva` | Kou — Mouth of Nourishment & Swallowing Saliva |
| `left_eyebrow` | node | `pinyin:mei`, `orifice:qi-qiao`, `source:huangting-jing` | Left Mei — Upper Brow Gate & Inner Illumination |
| `right_eyebrow` | node | `pinyin:mei`, `zang:gan`, `element:wood` | Right Mei — Paired Brow & Wood/Visual Clarity |
| `stomach` | node | `pinyin:wei`, `element:earth`, `source:huangdi-neijing` | Wei — Stomach & Transformation of Grain Essence |
| `liver` | node | `pinyin:gan`, `element:wood`, `function:course-qi` | Gan — Liver of Smooth Qi Flow & Sinews |
| `gall_bladder` | node | `pinyin:dan`, `element:wood`, `function:decision` | Dan — Gallbladder & Upright Resolution |
| `spleen` | node | `pinyin:pi`, `element:earth`, `function:transport-qi` | Pi — Spleen Governing Transport & Flesh |
| `small_intestine` | node | `pinyin:xiao-chang`, `element:fire`, `function:separate-pure-impure` | Xiao Chang — Small Intestine & Sorting Essence from Waste |
| `large_intestine` | node | `pinyin:da-chang`, `element:metal`, `function:convey-waste` | Da Chang — Large Intestine & Conveying Dregs |
| `bladder` | node | `pinyin:pang-guang`, `element:water`, `function:store-discharge-fluid` | Pang Guang — Bladder & Qi Transformation of Fluids |
| `left_kidney` | node | `pinyin:shen`, `element:water`, `essence:jing` | Left Shen — Kidney Root of Water & Essence |
| `right_kidney` | node | `pinyin:shen`, `element:water`, `source:huangting-jing` | Right Shen — Paired Kidney & Inner Contemplation |
| `right_hand` | node | `pinyin:shou`, `limbs:si-zhi`, `source:huangdi-neijing` | Right Shou — Upper Limb & Qi-Blood Flow |
| `left_hand` | node | `pinyin:shou`, `practice:xingqi`, `limbs:si-zhi` | Left Shou — Upper Limb in Circulating Breath |
| `right_foot` | node | `pinyin:zu`, `limbs:si-zhi`, `source:huangdi-neijing` | Right Zu — Lower Limb & Grounded Circulation |
| `left_foot` | node | `pinyin:zu`, `practice:xingqi`, `limbs:si-zhi` | Left Zu — Lower Limb & Bipedal Balance |

## Plutarch — Isis & Osiris (`plutarch_isis_osiris.ts`)

9 entities (3 regions + 6 nodes), 27 tag instances, 13 distinct tags, all on the front
view. Tags pair a `source:` reference with one `figure:` or `motif:` (plus a `symbol:` /
`myth:` keyword). Namespaces new here: `figure`, `motif`. Note the source id is
`plutarch_isis_osiris` while the export is `plutarchIsisOsiris`.

Breakdown of 13: new namespaces 10 (`figure:` 6, `motif:` 4); new values in existing
namespaces 3 (`myth:isis-osiris`, `source:plutarch`, `symbol:lunar`).

The dataset only defines lower-body nodes for the torso; its original draft referenced
extra organs (stomach, liver, gall bladder, spleen, intestines, bladder, kidneys, hands)
that are not defined, so those `contains` entries were removed to satisfy makeSource.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `source:plutarch`, `myth:isis-osiris`, `figure:horus-set` | Head — Perception, Sight & Lunar Waning/Waxing |
| `diaphragm` | region | `source:plutarch`, `myth:isis-osiris`, `figure:osiris-isis` | Thoracic / Vital Center — Breath, Devotion & Renewal |
| `torso` | region | `source:plutarch`, `myth:isis-osiris`, `figure:harpocrates-set` | Torso & Lower Limbs — Premature Birth & Bodily Vulnerability |
| `left_eyebrow` | node | `source:plutarch`, `motif:eye-of-horus`, `symbol:lunar` | Left Brow / Upper Eye Arch — Lunar & Sight Motif |
| `right_eyebrow` | node | `source:plutarch`, `motif:eye-of-horus`, `symbol:lunar` | Right Brow / Upper Eye Arch — Restoration & Vigilance |
| `heart` | node | `source:plutarch`, `figure:osiris`, `motif:sovereignty-memory` | Heart — Enduring Principle & Memory of Osiris |
| `lungs` | node | `source:plutarch`, `figure:isis`, `motif:breath-revival` | Lungs — Breath & Restorative Animation |
| `left_foot` | node | `source:plutarch`, `figure:harpocrates`, `motif:weak-lower-limbs` | Left Foot — Harpocrates & Frailty of the Lower Limbs |
| `right_foot` | node | `source:plutarch`, `figure:harpocrates`, `motif:weak-lower-limbs` | Right Foot — Grounding & Untimely Birth |

## Neoplatonism — Microcosm (`neoplatonism.ts`)

11 entities (3 regions + 8 nodes), 31 tag instances, 16 distinct tags, on the front view.
Every entity carries `tradition:neoplatonism` plus a `motif:`/`layer:`/`vehicle:` keyword.
The filename/export is `neoplatonism` but the source **id** is
`neoplatonism_microcosm`. New namespaces: `layer`, `tradition`, `vehicle`.

Breakdown of 16: new namespaces 8 (`layer:` 4, `tradition:` 2, `vehicle:` 2); new
values in existing namespaces 8 (`motif:` 7, `figure:psyche`).

The dataset defines stomach and liver for the torso; its draft also referenced gall
bladder, spleen, intestines, bladder, kidneys and hands, which are not defined, so those
`contains` entries were removed.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tradition:neoplatonism`, `tradition:platonism`, `layer:intellective-luminous` | Head — Intellect (Nous), Vision & Luminous Vehicle |
| `diaphragm` | region | `tradition:neoplatonism`, `layer:psychic-pneumatic` | Thoracic / Vital Center — Soul (Psyche) & Pneumatic Vehicle |
| `torso` | region | `tradition:neoplatonism`, `layer:corporeal-logoi` | Torso & Limbs — Corporeal Order, Logoi & Appetitive Matter |
| `left_eyebrow` | node | `tradition:neoplatonism`, `motif:vision-ascent`, `vehicle:augoeides` | Left Brow / Upper Eye Arch — Perception as Threshold to Intellect |
| `right_eyebrow` | node | `tradition:neoplatonism`, `motif:noetic-clarity`, `vehicle:augoeides` | Right Brow / Upper Eye Arch — Clarity & Contemplative Focus |
| `heart` | node | `tradition:neoplatonism`, `motif:vital-center`, `figure:psyche` | Heart — Vital Core & Animating Principle |
| `lungs` | node | `tradition:neoplatonism`, `motif:pneuma-breath`, `vehicle:pneumatikon` | Lungs — Pneuma & Breath Mediation |
| `stomach` | node | `tradition:neoplatonism`, `motif:nutritive-process`, `layer:corporeal` | Stomach — Assimilation & Lower Appetitive Function |
| `liver` | node | `tradition:neoplatonism`, `motif:formative-heat`, `layer:corporeal-logoi` | Liver — Formative Vitality & Bodily Sustenance |
| `left_foot` | node | `tradition:neoplatonism`, `motif:embodied-contact`, `layer:corporeal` | Left Foot — Grounding & Sensible Contact |
| `right_foot` | node | `tradition:neoplatonism`, `motif:embodied-contact`, `layer:corporeal` | Right Foot — Stance & Spatial Movement |

## Mysteries of Isis (`mysteries_of_isis.ts`)

11 entities (3 regions + 8 nodes), 33 tag instances, 19 distinct tags, on the front view.
Every entity carries `source:apuleius` and `tradition:mysteries-of-isis` plus a
`motif:` keyword, with occasional `rite:`, `symbol:` or `emblem:` tags. New namespace:
`emblem`.

Breakdown of 19: `motif:` 10 new values, `rite:` 3, `source:apuleius`, `symbol:renewal`,
`tradition:mysteries-of-isis`, plus the new `emblem:` namespace (2) and the pre-existing
`symbol:lunar`.

The torso draft referenced organs this dataset does not define (stomach, liver, gall
bladder, spleen, intestines, bladder, kidneys); only the hand and foot nodes remain in
`contains`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `source:apuleius`, `tradition:mysteries-of-isis`, `motif:initiation-renewal` | Head — Brow Radiance, Lustral Cleansing & Rebirth |
| `diaphragm` | region | `source:apuleius`, `tradition:mysteries-of-isis`, `motif:devotion-revelation` | Thoracic / Vital Center — Secret Vow, Breath & Inner Awakening |
| `torso` | region | `source:apuleius`, `tradition:mysteries-of-isis`, `motif:posture-threshold` | Torso, Hands & Feet — Upright Restoration & Ritual Threshold |
| `left_eyebrow` | node | `source:apuleius`, `motif:brow-disc-serpent`, `symbol:lunar` | Left Brow / Upper Eye Arch — Nocturnal Vision & Brow Disc |
| `right_eyebrow` | node | `source:apuleius`, `motif:solar-crown-initiate`, `symbol:renewal` | Right Brow / Upper Eye Arch — Initiatory Illumination |
| `heart` | node | `source:apuleius`, `motif:guarded-secret`, `rite:voluntary-death` | Heart — Guarded Mystery & Inner Devotion |
| `lungs` | node | `source:apuleius`, `motif:prayer-invocation`, `rite:purification` | Lungs — Invocation, Lamentation & Renewed Breath |
| `left_hand` | node | `source:apuleius`, `motif:ritual-emblem`, `emblem:libation-vessel` | Left Hand — Sacred Vessel & Processional Bearing |
| `right_hand` | node | `source:apuleius`, `motif:ritual-emblem`, `emblem:sistrum` | Right Hand — Sistrum & Rhythmic Motion |
| `left_foot` | node | `source:apuleius`, `motif:upright-posture`, `rite:threshold` | Left Foot — Upright Stance & Sanctuary Threshold |
| `right_foot` | node | `source:apuleius`, `motif:palm-slippers`, `rite:threshold` | Right Foot — Grounded Step & Victory Emblem |

## Pythagoreanism — Harmonia & Ratio (`pythagoreanism_harmony.ts`)

13 entities (3 regions + 10 nodes), 41 tag instances, 16 distinct tags, on the front view.
Every entity carries `tradition:pythagoreanism` plus `source:` citations and a
`systoichia:`/`concept:`/`motif:` keyword. New namespaces: `concept`, `systoichia`.

Breakdown of 16: new namespaces 8 (`systoichia:` 6, `concept:` 2); new values in
existing namespaces 8 (`source:` 5, `motif:` 2, `tradition:pythagoreanism`).

The torso draft referenced organs this dataset does not define (gall bladder, spleen,
intestines, bladder, kidneys); only stomach, liver, hands and feet remain in `contains`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `source:nicomachus` | Head — Numerical Ratio & Discernible Measure |
| `diaphragm` | region | `tradition:pythagoreanism`, `source:philolaus`, `source:iamblichus-vp` | Thoracic / Vital Center — Harmonic Fitting (Harmonia) |
| `torso` | region | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `source:philolaus`, `source:iamblichus-vp` | Torso & Limbs — Limiters, Unlimiteds & Systoichia Pairs |
| `left_eyebrow` | node | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `systoichia:unlimited-plurality` | Left Brow — Unbounded / Plural Pole (Systoichia) |
| `right_eyebrow` | node | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `systoichia:limit-unity` | Right Brow — Limiting / Unity Pole (Systoichia) |
| `heart` | node | `tradition:pythagoreanism`, `source:philolaus`, `concept:harmonia-ratio` | Heart — Proportional Pulse & Concord |
| `lungs` | node | `tradition:pythagoreanism`, `source:iamblichus-vp`, `concept:rhythmic-attunement` | Lungs — Measured Breath & Temperament |
| `stomach` | node | `tradition:pythagoreanism`, `source:aristoxenus`, `source:iamblichus-vp`, `motif:katharsis-regimen` | Stomach — Regimen & Measure of Intake |
| `liver` | node | `tradition:pythagoreanism`, `source:philolaus`, `motif:limit-unlimited` | Liver — Visceral Flux & Structural Bound |
| `left_hand` | node | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `systoichia:left-crooked-even` | Left Hand — Left / Even / Divergent Pole |
| `right_hand` | node | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `systoichia:right-straight-odd` | Right Hand — Right / Odd / Direct Pole |
| `left_foot` | node | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `systoichia:motion` | Left Foot — Motion Pole (Systoichia) |
| `right_foot` | node | `tradition:pythagoreanism`, `source:aristotle-metaphysics-1-5`, `systoichia:rest` | Right Foot — Rest Pole (Systoichia) |

## Mithraism — Seven Grades & Tauroctony (`mithraic_mysteries.ts`)

12 entities (3 regions + 9 nodes), 43 tag instances, 26 distinct tags, on the front view.
Every entity carries `tradition:mithraism` plus `source:` citations and a
`grade:`/`planet:`/`motif:` keyword. The source **id** is `mithraism_mysteries`.
New namespace: `grade`.

Breakdown of 26: new namespace 8 (`grade:`); new values in existing namespaces 14
(`motif:` 8, `source:` 5, `tradition:mithraism`); plus 4 already-existing planet values
(`moon`, `sun`, `jupiter`, `mercury`).

The torso draft referenced organs this dataset does not define (liver, gall bladder,
spleen, intestines, bladder, kidneys); only stomach, hands and feet remain in
`contains`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tradition:mithraism`, `source:tertullian`, `source:ostia-felicissimus`, `grade:heliodromus-pater` | Head — Brow Branding, Crown Refusal & Solar/Saturnian Apex |
| `diaphragm` | region | `tradition:mithraism`, `source:santa-prisca`, `source:porphyry-de-antro`, `grade:leo-perses` | Thoracic / Vital Center — Fire Purification, Honey & Oath |
| `torso` | region | `tradition:mithraism`, `source:jerome-ep-107`, `source:ostia-felicissimus`, `motif:tauroctony-dadophoroi` | Torso, Hands & Feet — Seven-Rung Ladder & Ascending/Descending Poles |
| `left_eyebrow` | node | `tradition:mithraism`, `grade:perses`, `planet:moon`, `motif:luna-nocturnal` | Left Brow — Perses (Moon) & Nocturnal Sight |
| `right_eyebrow` | node | `tradition:mithraism`, `grade:heliodromus`, `planet:sun`, `source:tertullian` | Right Brow — Heliodromus (Sun) & Forehead Seal |
| `heart` | node | `tradition:mithraism`, `grade:leo`, `planet:jupiter`, `motif:dexiosis-pact` | Heart — Leo (Jupiter), Fire & Sacred Pact |
| `lungs` | node | `tradition:mithraism`, `grade:corax`, `planet:mercury`, `source:santa-prisca` | Lungs — Corax (Mercury) & Ritual Acclamation |
| `stomach` | node | `tradition:mithraism`, `motif:cult-banquet`, `source:porphyry-de-antro` | Stomach — Cultic Banquet & Honey Purification |
| `left_hand` | node | `tradition:mithraism`, `motif:tauroctony-grip`, `grade:miles` | Left Hand — Restraining Grip & Shield |
| `right_hand` | node | `tradition:mithraism`, `motif:dexiosis-dagger`, `grade:pater` | Right Hand — Dexiosis Handshake, Dagger & Pater’s Staff |
| `left_foot` | node | `tradition:mithraism`, `motif:cautopates-descent`, `source:porphyry-de-antro` | Left Foot — Cautopates & Soul Descent |
| `right_foot` | node | `tradition:mithraism`, `motif:cautes-ascent`, `source:ostia-felicissimus` | Right Foot — Cautes & Stepping Up the Seven-Rung Aisle |

## Gnosticism — Pneuma, Psyche & Hyle (`gnosticism_pleroma_kenoma.ts`)

16 entities (3 regions + 13 nodes), 53 tag instances, 21 distinct tags, on the front
view. Every entity carries `tradition:gnosticism`, a `layer:` or `motif:` keyword, and
one or more `source:` citations.

Breakdown of 21: new values in existing namespaces — `motif:` 10, `source:` 7,
`layer:` 3, `tradition:gnosticism`.

The torso draft referenced organs this dataset does not define (gall bladder, small
intestine, large intestine, bladder); the remaining defined nodes stay in `contains`.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tradition:gnosticism`, `source:apocryphon-of-john`, `source:gospel-of-truth`, `layer:pneumatic-nous` | Head — Nous, Pneuma & Awakening from Oblivion |
| `diaphragm` | region | `tradition:gnosticism`, `source:tripartite-tractate`, `source:apocryphon-of-john`, `layer:psychic-anima` | Thoracic / Vital Center — Psychic Soul (Psyche) & Demiurgic Breath |
| `torso` | region | `tradition:gnosticism`, `source:apocryphon-of-john`, `source:hippolytus-refutatio`, `layer:hylic-archontic` | Torso, Viscera & Limbs — Hylic Garment & Archontic Melothesia |
| `left_eyebrow` | node | `tradition:gnosticism`, `source:gospel-of-truth`, `motif:sleep-oblivion` | Left Brow — Sensory Veil & Archontic Sleep |
| `right_eyebrow` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:epinoia-illumination` | Right Brow — Luminous Epinoia & Recognition |
| `heart` | node | `tradition:gnosticism`, `source:gospel-of-thomas`, `source:tripartite-tractate`, `motif:inner-spark` | Heart — Hidden Spark & Psychic Pivot |
| `lungs` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:inbreathed-pneuma` | Lungs — Dual Breath (Demiurgic vs. Pneumatic) |
| `liver` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:archontic-melothesia` | Liver — Archontic Visceral Fashioning |
| `stomach` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:hylic-appetite` | Stomach — Appetitive Bondage & Material Sustenance |
| `spleen` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:archontic-melothesia` | Spleen — Melancholic & Earthly Humoral Tie |
| `left_kidney` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:archontic-melothesia` | Left Kidney — Lower Psychic / Passional Seat |
| `right_kidney` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:archontic-melothesia` | Right Kidney — Paired Visceral Governance |
| `left_hand` | node | `tradition:gnosticism`, `source:apocryphon-of-john`, `motif:kenoma-action` | Left Hand — Action Within the Kenoma (Deficiency) |
| `right_hand` | node | `tradition:gnosticism`, `source:gospel-of-philip`, `motif:bridal-chamber-seal` | Right Hand — Sacramental Seal & Gesture of Gnosis |
| `left_foot` | node | `tradition:gnosticism`, `source:pistis-sophia`, `motif:descent-into-hyle` | Left Foot — Descent into Materiality |
| `right_foot` | node | `tradition:gnosticism`, `source:pistis-sophia`, `source:gospel-of-thomas`, `motif:ascent-past-archons` | Right Foot — Ascent & Passing the Toll-Collectors |

## Qigong — Governing Vessel, back view (`data/back/qigong.ts`)

12 entities (3 regions + 9 nodes), 26 tag instances, 12 distinct tags, on the back view.
These entities load together with `data/front/qigong.ts` under the single source id
`qigong` (regions front + back). New
namespace: `point` (acupuncture points); `channel:du-mai`, three `gate:` values, four
`motif:` values and `tradition:qigong` are new values in existing namespaces.

The draft referenced `cervical_nape` and the dorsal hands, which it does not define, so
those `contains` entries were removed.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:qigong`, `channel:du-mai`, `motif:upper-gate` | Posterior Skull & Occiput — Jade Pillow & Crown |
| `spinal_axis` | region | `tradition:qigong`, `channel:du-mai`, `motif:microcosmic-orbit` | Spinal Column & Sacrum — Governing Vessel (Du Mai) |
| `posterior_trunk_limbs` | region | `tradition:qigong`, `motif:rooting-song` | Scapulae, Dorsal Hands & Soles — Rooting & Release |
| `crown_vertex` | node | `tradition:qigong`, `point:baihui-gv20` | Crown Vertex (Baihui / GV-20) — Hundred Meetings |
| `occiput` | node | `tradition:qigong`, `gate:yu-zhen` | Occipital Base (Yu Zhen) — Jade Pillow Gate |
| `thoracic_spine` | node | `tradition:qigong`, `gate:jia-ji` | Mid-Thoracic Spine (Jia Ji) — Spinal Handle Gate |
| `lumbar_spine` | node | `tradition:qigong`, `point:mingmen-gv4` | Lumbar Axis (Mingmen / GV-4) — Gate of Vitality |
| `sacrum_coccyx` | node | `tradition:qigong`, `gate:wei-lu` | Sacrum & Coccyx (Wei Lü) — Tailbone Gate |
| `left_scapula` | node | `tradition:qigong`, `motif:han-xiong-ba-bei` | Left Scapula — Rounding & Sinking the Upper Back |
| `right_scapula` | node | `tradition:qigong`, `motif:han-xiong-ba-bei` | Right Scapula — Rounding & Sinking the Upper Back |
| `left_heel_sole` | node | `tradition:qigong`, `point:yongquan-ki1` | Left Sole & Heel — Earth Rooting |
| `right_heel_sole` | node | `tradition:qigong`, `point:yongquan-ki1` | Right Sole & Heel — Earth Rooting |

## Phaedrus — back view (`data/back/phaedrus.ts`)

Back-view entities for the `phaedrus` source; they are combined with the front dataset at load time, so one source serves both views.

6 entities, 18 tag instances, 8 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:platonism`, `source:plato-phaedrus`, `motif:charioteer-nous` | Posterior Skull & Crown — Hegemonic Seat of the Charioteer |
| `posterior_trunk_limbs` | region | `tradition:platonism`, `source:plato-phaedrus`, `motif:wing-sprouting` | Scapulae — Regrowth of the Soul’s Wings |
| `crown_vertex` | node | `tradition:platonism`, `source:plato-phaedrus`, `motif:hyperuranian-ascent` | Crown Vertex — Upward Orientation Toward the Hyperuranian |
| `occiput` | node | `tradition:platonism`, `source:plato-phaedrus`, `motif:charioteer-reins` | Occipital Base — Rear Cranial Balance of the Charioteer |
| `left_scapula` | node | `tradition:platonism`, `source:plato-phaedrus`, `motif:left-wing-growth` | Left Scapula — Left Wing-Germ & Swelling Plume |
| `right_scapula` | node | `tradition:platonism`, `source:plato-phaedrus`, `motif:right-wing-growth` | Right Scapula — Right Wing-Germ & Swelling Plume |

## Neoplatonism — back view (`data/back/neoplatonism.ts`)

Back-view entities for the `neoplatonism` source; combined with the front dataset at load time.

7 entities, 21 tag instances, 10 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:neoplatonism`, `source:plotinus-enneads`, `motif:spherical-nous` | Posterior Skull & Crown — Cranial Seat of Nous & Reversion |
| `spinal_axis` | region | `tradition:neoplatonism`, `source:proclus-elements`, `motif:vertical-procession` | Spinal Column & Sacrum — Vertical Conduit of Procession & Ordering |
| `crown_vertex` | node | `tradition:neoplatonism`, `source:plotinus-enneads`, `motif:epistrophe-one` | Crown Vertex — Summit of Reversion (Epistrophe) |
| `occiput` | node | `tradition:neoplatonism`, `source:plotinus-enneads`, `motif:nous-soul-hinge` | Occipital Base — Upper Cranial Hinge of Soul & Intellect |
| `thoracic_spine` | node | `tradition:neoplatonism`, `source:proclus-elements`, `motif:unbroken-series` | Mid-Axial Spine — Continuity of Formative Order |
| `lumbar_spine` | node | `tradition:neoplatonism`, `source:plotinus-enneads`, `motif:lower-animation` | Lower Axial Spine — Lower Corporeal Transmission |
| `sacrum_coccyx` | node | `tradition:neoplatonism`, `source:plotinus-enneads`, `motif:corporeal-boundary` | Sacral Base — Lower Axial Anchor in Matter |

## Egyptian Book of the Dead — back view (`data/back/egyptian_book_of_the_dead.ts`)

Back-view entities for the `egyptian_book_of_the_dead` source; combined with the front dataset at load time.

6 entities, 18 tag instances, 5 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:egyptian`, `source:book-of-the-dead`, `spell:42` | Posterior Skull & Crown — Deified Head & Hair (Spell 42) |
| `spinal_axis` | region | `tradition:egyptian`, `source:book-of-the-dead`, `spell:155-djed` | Backbone & Sacrum — Djed Pillar Stability & Vertebral Column |
| `crown_vertex` | node | `tradition:egyptian`, `source:book-of-the-dead`, `spell:42` | Crown Vertex — Primeval Summit of the Head |
| `occiput` | node | `tradition:egyptian`, `source:book-of-the-dead`, `spell:155-djed` | Occipital Base — Upper Neck & Djed Amulet Alignment |
| `thoracic_spine` | node | `tradition:egyptian`, `source:book-of-the-dead`, `spell:42-backbone` | Mid-Backbone — Structural Spine & Stability |
| `sacrum_coccyx` | node | `tradition:egyptian`, `source:book-of-the-dead`, `spell:155-djed` | Sacral Base — Lower Pillar Root |

## Tibetan Book of the Dead — back view (`data/back/tibetan_book_of_the_dead.ts`)

Back-view entities for the `tibetan_book_of_the_dead` source; combined with the front dataset at load time.

12 entities, 36 tag instances, 12 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:phowa-crown` | Posterior Skull & Crown — Aperture of Liberation (Brahmarandhra) |
| `spinal_axis` | region | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `channel:avadhuti-uma` | Spinal & Axial Line — Central Subtle Channel (Uma / Avadhuti) |
| `posterior_trunk_limbs` | region | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:wind-dissolution` | Scapulae & Soles — Withdrawal of Somatic Winds (Rlung) |
| `crown_vertex` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:phowa-exit` | Crown Vertex — Phowa Passage & Clear Light |
| `occiput` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:dissolution-stages` | Occipital Base — Upper Axial Junction & Dissolution |
| `thoracic_spine` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:central-channel` | Mid-Axial Column — Heart-Center Subtle Axis |
| `lumbar_spine` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:lower-axis` | Lower Axial Column — Lower Subtle Conduit Segment |
| `sacrum_coccyx` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:base-of-axis` | Sacral Base — Root of the Subtle Axis |
| `left_scapula` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:wind-recession` | Left Scapula — Upper-Left Receding Wind |
| `right_scapula` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:wind-recession` | Right Scapula — Upper-Right Receding Wind |
| `left_heel_sole` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:earth-dissolution` | Left Sole & Heel — Earth Element Dissolution |
| `right_heel_sole` | node | `tradition:tibetan-buddhism`, `source:bardo-thodol`, `motif:earth-dissolution` | Right Sole & Heel — Earth Element Dissolution |

## Vedic & Upanishadic — front view (`front/vedic.ts`)

Front-view entities for the `vedic` source, using the standard front SVG ids (head, diaphragm, torso, heart, lungs, …) so the front map wires them directly.

17 entities, 51 tag instances, 14 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tradition:vedic`, `source:prasna-upanishad`, `vayu:udana` | Head & Upper Senses — Udana Ascent & Speech |
| `diaphragm` | region | `tradition:vedic`, `source:chandogya-upanishad`, `seat:hridaya` | Thorax & Heart Seat — Prana & Hridaya Hub |
| `torso` | region | `tradition:vedic`, `source:prasna-upanishad`, `vayu:samana-apana-vyana` | Torso & Limbs — Samana, Apana & Vyana Distribution |
| `left_brain` | node | `tradition:vedic`, `source:chandogya-upanishad`, `motif:upper-path` | Left Upper Cranium — Upward Path Axis |
| `right_brain` | node | `tradition:vedic`, `source:chandogya-upanishad`, `motif:upper-path` | Right Upper Cranium — Upward Path Axis |
| `mouth` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:udana` | Mouth & Vocal Gate — Udana Expression |
| `heart` | node | `tradition:vedic`, `source:chandogya-upanishad`, `seat:hridaya` | Heart (Hridaya) — Central Seat of Vital Channels |
| `left_lung` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:prana` | Left Lung — Prana Breath Seat |
| `right_lung` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:prana` | Right Lung — Prana Breath Seat |
| `stomach` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:samana` | Stomach — Samana Midsection Balance |
| `liver` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:samana-vyana` | Liver — Visceral Metabolic & Pranic Link |
| `small_intestine` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:samana-apana` | Small Intestine — Assimilation & Lower Transition |
| `large_intestine` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:apana` | Large Intestine — Apana Downward Movement |
| `left_hand` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:vyana` | Left Hand — Vyana Pervasive Limb Reach |
| `right_hand` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:vyana` | Right Hand — Vyana Pervasive Limb Reach |
| `left_foot` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:vyana-apana` | Left Foot — Lower Extremity Grounding |
| `right_foot` | node | `tradition:vedic`, `source:prasna-upanishad`, `vayu:vyana-apana` | Right Foot — Lower Extremity Grounding |

## Vedic & Upanishadic — back view (`back/vedic.ts`)

Back-view entities for the `vedic` source; ids match the posterior hit layer in `human-body-back.svg`.

7 entities, 21 tag instances, 11 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:vedic`, `source:upanishads`, `motif:crown-ascent` | Posterior Skull & Crown — Upward Path of Ascent |
| `spinal_axis` | region | `tradition:vedic`, `source:upanishads`, `channel:sushumna-axis` | Spinal & Axial Column — Central Vertical Conduit |
| `crown_vertex` | node | `tradition:vedic`, `source:chandogya-upanishad`, `motif:immortality-path` | Crown Vertex — Summit of the Ascending Channel |
| `occiput` | node | `tradition:vedic`, `source:upanishads`, `motif:upper-axial-gate` | Occipital Base — Upper Cranial Axial Junction |
| `thoracic_spine` | node | `tradition:vedic`, `source:kshurika-upanishad`, `motif:central-axis` | Mid-Axial Column — Central Conduit Segment |
| `lumbar_spine` | node | `tradition:vedic`, `source:upanishads`, `motif:lower-axial-conduit` | Lower Axial Column — Lower Vertical Conduit Segment |
| `sacrum_coccyx` | node | `tradition:vedic`, `source:upanishads`, `motif:root-of-axis` | Sacral Base — Lower Root of the Vertical Axis |

## Hekhalot — back view (`back/hekhalot.ts`)

9 entities (3 regions + 6 nodes), 30 tag instances, 15 distinct tags. Back-view
entities use `tradition:hekhalot` plus `motif:` and `source:` tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:hekhalot`, `motif:merkavah-posture`, `source:hekhalot-zutarti` | Posterior Skull & Crown — Head Bowed Between the Knees |
| `back_torso` | region | `tradition:hekhalot`, `motif:ladder`, `motif:wings`, `source:hekhalot-rabbati-16` | Back & Spine — The Ladder and the Wings [reconstruction] |
| `posterior_legs` | region | `tradition:hekhalot`, `motif:standing`, `motif:trembling`, `source:hekhalot-rabbati` | Calves & Heels — Trembling That Ends in Standing |
| `crown_vertex` | node | `tradition:hekhalot`, `motif:crown`, `source:3-enoch-12` | Crown Vertex — Where a Crown Is Placed on Another |
| `occiput` | node | `tradition:hekhalot`, `motif:bowed-head-praxis`, `source:hekhalot-zutarti` | Occipital Base — Bowed Cranial Posture of Adjuration |
| `spine` | node | `tradition:hekhalot`, `motif:ladder`, `source:hekhalot-rabbati-16` | Spine — The Heavenly Ladder [reconstruction] |
| `shoulder_blades` | node | `tradition:hekhalot`, `motif:wings`, `source:3-enoch-1` | Shoulder Blades — Wings of the Rescuers [reconstruction] |
| `calves` | node | `tradition:hekhalot`, `motif:trembling`, `source:hekhalot-rabbati` | Calves — Trembling Before the Hayyot |
| `heels` | node | `tradition:hekhalot`, `motif:shiur-qomah`, `motif:standing`, `source:shiur-qomah` | Heels & Soles — Standing, and the Measure That Is Not Yours |

## Sefer Yetzirah — back view (`back/sefer_yetzirah.ts`)

Back-view entities for the `sefer_yetzirah` source, combined with the front dataset under one id.

12 entities, 36 tag instances, 14 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `posterior_head` | region | `tradition:kabbalah`, `source:sefer-yetzirah`, `group:three-mothers` | Posterior Skull & Crown — Upper Pole of the Vertical Axis |
| `spinal_axis` | region | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:central-pole` | Axial Column & Sacrum — Vertical Spine Between Upper & Lower Poles |
| `posterior_trunk_limbs` | region | `tradition:kabbalah`, `source:sefer-yetzirah`, `group:paired-correspondences` | Scapulae & Dorsal Hands — Bilateral Paired Correspondences |
| `crown_vertex` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:upper-axis` | Crown Vertex — Summit of the Bodily Triad |
| `occiput` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:cranial-junction` | Occipital Base — Upper Axial Transition |
| `thoracic_spine` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:mid-axis` | Mid-Axial Column — Intermediate Vertical Link |
| `lumbar_spine` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:lower-midline` | Lower Axial Column — Lower Vertical Segment |
| `sacrum_coccyx` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:base-pole` | Sacral Base — Lower Axial Termination |
| `left_scapula` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:left-pole` | Left Scapula — Left Upper-Back Pole |
| `right_scapula` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:right-pole` | Right Scapula — Right Upper-Back Pole |
| `left_dorsal_hand` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:left-limb-pole` | Left Dorsal Hand — Left Hand Counterpart |
| `right_dorsal_hand` | node | `tradition:kabbalah`, `source:sefer-yetzirah`, `motif:right-limb-pole` | Right Dorsal Hand — Right Hand Counterpart |

## Qumran Physiognomy & Zodiac Man (`front/qumran.ts`)

Front-view entities for the `qumran_zodiac` source, combining 4Q186 physiognomic light/darkness ratios with zodiac-man body correspondences. Uses standard front SVG ids so the map wires them directly.

15 entities, 69 tag instances, 38 distinct tags.

| Entity | Type | Tags | Title |
|---|---|---|---|
| `head` | region | `tradition:qumran`, `source:4q186`, `motif:vernal-threshold` | Head & Throat — Cranial Impulse & Vocal Ground |
| `diaphragm` | region | `tradition:qumran`, `source:4q186`, `motif:solar-apex` | Diaphragm & Thorax — High-Light Respiratory & Visceral Core |
| `torso` | region | `tradition:qumran`, `source:4q186`, `motif:winter-nadir` | Torso & Extremities — Equilibrium, Descent & Locomotor Base |
| `brain` | node | `tradition:qumran`, `zodiac:aries`, `element:fire`, `ratio:5:4`, `motif:vernal-threshold` | Aries (5:4 Fire) — Brow, Cranium & Eyes |
| `throat` | node | `tradition:qumran`, `source:4q186`, `zodiac:taurus`, `element:earth`, `ratio:6:3` | Taurus (6:3 Earth) — Neck, Throat & 4Q186 Anchor |
| `lungs` | node | `tradition:qumran`, `zodiac:gemini`, `element:air`, `ratio:7:2`, `motif:heptad-dyad` | Gemini (7:2 Air) — Lungs, Shoulders & Arms |
| `stomach` | node | `tradition:qumran`, `zodiac:cancer`, `element:water`, `ratio:8:1`, `motif:summer-solstice` | Cancer (8:1 Water) — Chest, Stomach & Upper GI |
| `heart` | node | `tradition:qumran`, `zodiac:leo`, `element:fire`, `ratio:7:2`, `motif:high-solar-arc` | Leo (7:2 Fire) — Heart & Thoracic Carriage |
| `liver` | node | `tradition:qumran`, `zodiac:virgo`, `element:earth`, `ratio:6:3`, `motif:harvest-transition` | Virgo (6:3 Earth) — Abdomen & Digestive Assimilation |
| `left_kidney` | node | `tradition:qumran`, `zodiac:libra`, `element:air`, `ratio:5:4`, `motif:autumn-equinox` | Libra (5:4 Air) — Kidneys & Lumbar Equilibrium |
| `bladder` | node | `tradition:qumran`, `zodiac:scorpio`, `element:water`, `ratio:4:5`, `motif:shade-descent` | Scorpio (4:5 Water) — Pelvis, Groin & Lower Basin |
| `thighs` | node | `tradition:qumran`, `zodiac:sagittarius`, `element:fire`, `ratio:3:6`, `motif:pre-solstice` | Sagittarius (3:6 Fire) — Hips, Thighs & Femoral Hinge |
| `knees` | node | `tradition:qumran`, `zodiac:capricorn`, `element:earth`, `ratio:1:8`, `motif:winter-nadir` | Capricorn (1:8 Earth) — Knees, Joints & Skeletal Frame |
| `calves` | node | `tradition:qumran`, `zodiac:aquarius`, `element:air`, `ratio:2:7`, `motif:light-return` | Aquarius (2:7 Air) — Lower Legs, Calves & Distal Nerves |
| `left_foot` | node | `tradition:qumran`, `zodiac:pisces`, `element:water`, `ratio:4:5`, `motif:vernal-approach` | Pisces (4:5 Water) — Feet, Ankles & Soles |

## Gotchas

- **Tags are dataset-local.** `thumos` is a `psyche:` value on the Phaedrus
  diaphragm and a namespace key on the heart. `motion` appears under both `force:` and
  `breath:`; `gravity` under both `descent:` and `pleasure:`. Don't assume a tag means
  the same thing across sources.
- **Letters are incomplete by design.** Only Sefer's 3 mothers carry `letter:`; the 7
  doubles and 12 elementals encode the letter in the title only.
- **Format is unvalidated.** Misspellings and inconsistent casing will pass Zod and
  reach the UI. `makeSource` validates only unique ids and `region.contains` references.
- **No tag-based filtering exists.** The API ignores tags when filtering (it doesn't
  filter at all); the web app only displays them as pills.
- **Don't rename existing tag values casually.** Consumers (including any external
  client) receive them verbatim; a rename is a data change, not a schema change.
- `value:` is a number rendered as a string; there is no numeric validation.

## Adding tags

1. Reuse an existing namespace when the meaning matches; introduce a new namespace only
   for a genuinely new dimension.
2. Use `key:value`, lowercase, and prefer kebab-case for multi-word values.
3. Update this file in the same commit.
4. If a tag becomes semantically load-bearing (filtering, styling, grouping), add it to
   the schema/tests instead of leaving it free-form.
