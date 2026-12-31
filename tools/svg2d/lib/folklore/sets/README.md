# Set bank (T6, 11 Dec 2026)

One entry per PLACE of the delivered legend videos (Kishi, Rawhead and Bloody Bones, Hand of Glory, Kuchisake; Painted Skin + El Silbón added 11 Dec). A story thread picks a set at lock time from the
contact sheet; the build thread draws it by name and never copies video code. The video libs (tools/svg2d/lib/legend-*.mjs) stay where they are: a bank file only IMPORTS and wraps them.

    import { BANK, byId, find } from "./bank/index.mjs";
    const set = byId("kishi-yard");          // find("fire") / find(["night", "interior"]) filter by tag
    const body = set.draw("Y-BEHIND", 0, { threat: 0.3 });   // svg body string, 1080 x 1920, no <svg> root, carries the look defs
    set.views["Y-BEHIND"].people            // [[x, y, k]]: where a standing person stands in that view (feet, screen px) and the stock head height k (px)

Entry shape: { id, video, what, country, tags, views: { name: { what, people } }, look (the video look module), draw(view, t = 0, o = { threat }) }.
draw(...) returns the EMPTY set (look, grade, vignette, grain included); put people at views[v].people with makeStock / drawStock (k = head height).
Options beyond threat are listed in each bank file header (bank/<video>.mjs). t = seconds, for flames, herbs, chair rock.

Contact sheets: node tools/svg2d/lib/folklore/sets/bank/sheet.mjs [--video <video>] -> /mnt/project-files/videos/folklore-legend/base-v2/proof/set-bank.png and set-bank-<video>.png
(one tile per entry x view, 270 x 480, label id / view / people spots, grey stock-woman ghost at every people spot for scale). The sheet also checks every view draws at t = 0 and t = 2.

Format: id | what | views (people spots per view) | spots total

## kishi

- **kishi-yard** | Kishi's yard, night: a round clay house with conical thatch, stick fence, baobab, millet, a three-stone fire, stools, mortar, moon + halo; night 1 sinking fire, night 3 embers; whole frame sharp | Y-BEHIND (2), Y-FACE (2), Y-GIRL (1), Y-DOOR (1), Y-INSERT (0), Y-TWO (2), Y-LOW (1), Y-BETWEEN (3), Y-FACE3 (2), Y-HANDS (0), Y-GIRL3 (2), Y-BEADS (0), Y-BEHIND3 (4), Y-RUN (4) | 24
- **kishi-gap** | Kishi's fence gap at the yard's south edge, night: two gateposts with herbs, dust strip with footprints, millet beyond, path to the dark; the yard and fire small behind (G-BACK) or the open gap ahead (G-OUT) | G-BACK (3), G-OUT (3) | 6
- **kishi-room** | inside Kishi's round clay house at night: thatch cone and rafters, plaster wall, hearth fire (three stones), grind stone, granny's stool, hen basket, water pot, mat, hanging millet, the barred door with a crack of moon | R-WIDE (3), R-WALL (1), R-GRAN (0), R-GRIND (0), R-DOOR (3), R-BAR (1) | 8
- **kishi-door-crack** | the door seen from inside as two plank masks with a ragged slit; through it the yard at night 3 (house yard, moon, embers); warm firelit slit edges; face / wide / telephoto | R-CRACKFACE (3), R-CRACKWIDE (3), R-CRACKTELE (0) | 6

## rawhead

- **rawhead-stairs** | Rawhead's cottage at night: the cupboard under the open-tread stairs, the cupboard door with its crack (leaf swings), stone wall, nine treads and the landing; dark, candle spill on the jamb, hearth glow; morning light for the last shots | frame0 (2), crackClose (0), floorHeel (0), slitPeek (0), slitOut (2), ankle (0), clingDown (0), landingUp (2), granClose (0), crackUp (2), earDoor (0), shawlStairs (1) | 9
- **kuntilanak-room** | one-room stilt house at night (Indonesia): woven bamboo walls that take a big wall shadow, slatted floor with gaps, red mat, carved post, window with banana leaves and moon, plank door over a river, shelf with tin, oil lamp. Moods lamp / calm / moon / lantern. 8 views (LAMP, FACE, BACK, WALL, LONG, SHELF, GAP, DARK), lib `legend-kun-room.mjs`, up to 217 KB
- **sayona-car** | 1960s car at night: red benches, big turnable mirror, maracas, five-bar radio dial, ash tray, phone on the dash; road through tall grass, car from behind and from above. Views BACK, FRONT, REAR, ASH, SIDE, FOG, PHONE, OVER, JAW, ROAD, ABOVE, PEDAL (numbers in `legend-say-plan.mjs`). Moods amber / threat / black / relief / dawn. Lib `legend-say-car.mjs` + `legend-say-road.mjs`
- **sayona-house** | Venezuelan home at dawn: front door with bougainvillea, yellow kitchen with blue tiles, checked table, steel pot, wooden radio. Views DOOR, KITCHEN, POT, WIFE. Lib `legend-say-house.mjs`
- **dullahan-cottage** | Irish cottage room at night: teal half-door (both leaves swing, bolt slides), tall clock, stone hearth, dresser with plates, box bed, table with a checked cloth you can hide under, purple lime-washed walls. Moods room / cold / glass / midnight. 8 views (DOOR, OVER, CLOCKW, HEARTH, UNDER, ROOM, KWALL, SILL), lib `legend-dul-cottage.mjs`
- **dullahan-yard** | the lane outside: moon, stone wall, cottage gable, wet ground with a mirror picture, hanging or falling rain. View YARD, lib `legend-dul-yard.mjs`
- **two-mouths-room** | one-room Edo farmhouse (Japan): roof beam you can lie on, sunken hearth with hanging pot, round tub, rice barrel, round window, smoke hole, straw mats. Moods cosy / cold / embers. Views BEAM, NOSE, POST, HATCH, HEARTH, EMPTY, COIN, DOWN ..., lib `legend-tm-room.mjs`, up to 570 KB with people
- **two-mouths-lane** / **two-mouths-mountain** / **two-mouths-marsh** | Edo lane with two straw-roofed fronts and a morning row, a moon road with cedars, an iris marsh seen from inside the leaves. Moods moon / morning / neigh. Views DOORS, DOOR10, HERS, INSIDE, HERSIN, ROW, ROAD, RIM, CLEARING, SLOPE, IN, EDGE, lib `legend-tm-outside.mjs`, iris in `legend-tm-iris.mjs`
- **rawhead-room** | the cottage's one room at night (La Lechuza look): stone hearth with fire and pot, welsh dresser with plates, beam herbs, rag rug, three-legged stool, rocking chair with shawl, box bed with patchwork quilt, the cupboard door in the wall; evening window or grey morning | eveJug (0), eveKneel (0), catLie (2), granLook (3), bedSide (1), bedToDoor (2), bedClose (0), stoolInsert (0), roomNW (4), bedSit (0), chairMorn (1), floorTom (1) | 14

## hand-of-glory

- **glory-inn-kitchen** | the inn kitchen at night, lit by the hearth: limewash walls, flagstones + rag rug, the box settle with fielded panels, hearth with kettle, barred east door, bench + bucket, table with mug / jug / loaf, two casements, the stair down into it. Moody, fire-lit, lived-in. | settle (2), settleSide (2), table (1), door (1), stairsDown (2) | 8
- **glory-stairs** | the inn's open wooden stair (12 treads, rail, balusters) in profile against a plain wall, night; a person running up or down throws a big shadow on the wall | stairsSide (1) | 1
- **glory-upstairs-room** | the upstairs bedroom at night: wing chair, gun on pegs, powder horn, moon window with a snuffed candle, pipe on a stool, the stairwell opening glowing bottom-left; a sleeper's room | chair (2) | 2
- **glory-moor** | a stone-walled night moor under a big moon: track, milestone, gorse, signpost, heather; five spots along the wall for a gang, lantern or moon light | moor (5) | 5
- **glory-inn-outside** | the east front of a lonely inn at night: dark window, door, casements, sign, rough yard; moonlit; a muzzle flash can light the pane | innOutside (5) | 5
- **glory-gibbet** | a dawn crossroads: gibbet post and beam with a crow, signpost, mist; and the hanged arm against the dawn sky | gibbet (1), arm (1) | 2
- **glory-farmhouse** | a farmhouse at dawn seen wide from the lane: one lit window, door, gate, track and heather, far ground pools of light | farmhouse (0) | 0

## kuchisake

- **kuchisake-street-bend** | a quiet Japanese side street at dusk, 1979, at the bend: block walls with an openwork band, kawara roofs with TV aerials, warm frosted windows, garden trees, concrete poles with sagging wires, a curve mirror, street lamp L1 blinking; afterglow in the sky. Loved, hand-painted, uneasy. | A-SIDE (2), A-MASK (1), A-GIRL (1), A-RUN (2), A-TRACK (1) | 7
- **kuchisake-street-wall** | the same side street further along, at lamp L3: THE wall (moss, chalk hopscotch), vending machine, dagashi shop, post box, tricycle, plank fences with pots, poles and wires; the lamp pools are the only bright places; dusk to night | A-BACK (2), A-FRONT (2), A-WALL (1), A-TALL (1), A-UNMASK (0), A-BLADES (1), A-TWO (2), A-SHADOW (2) | 11
- **kuchisake-phone-box** | a public phone box at the street corner (teal posts, red cap, glass, tube-lit, shelf with a phone, directory, coins, moths), lamp L4 beside it, moon over the roofs; night; the glass fogs with breath | P-OUT (2), P-CLOSE (1), P-GLASS (1), P-THROW (1), C-KNEEL (2), C-HANDS (0) | 7
- **kuchisake-lane** | a narrow dark lane (lane B) running south from the corner between walls and fences, the lit front of a house far at the end under a tube lamp; night | R-LANE (1) | 1
- **kuchisake-home-outside** | the low front of a Japanese home at the end of the lane: paper-and-wood sliding door, tile roof, hood, milk box, bicycle, tube lamp L5; the door slides open on a warm genkan; night | H-OUT (1) | 1
- **kuchisake-home** | a Japanese home inside, night: genkan (pebble floor, step up), the paper shoji front door seen from inside with a bar across it and a 2.5 cm gap, the raised tatami room, tansu, pendant lamp that goes off, phone on its corner stand. Warm, small, safe until it is not. | H-DOOR (1), H-WIDE (3), H-GAP (0), H-SHADOW (1), H-PHONE (1), H-GIRL (1), H-GRAN (0) | 7

## painted-skin (give-back 11 Dec 2026)

- **pskin-study** | a Chinese scholar's study at night seen from its courtyard: dark wood posts, an ice-crack paper lattice window with a ragged torn hole the size of a face, a low table with candle, ink dishes and brush rest, shelf, scroll jar, painted hanging scroll; outside a plaster wall with a moon gate, jars, a plum tree, roof eaves and a lantern. The hole works both ways (outside looking in, inside looking out). | s1-hole (2), s1-hole-end (1), s1-inside-med (1), s1-close (1), s1-from-inside (2), s1-face-big (1), s1-courtyard-wide (2) | 10
- **pskin-market-lane** | a Chinese lantern market at night: a square before a temple door and a long lane of shuttered shop bays under strings of red-gold paper lanterns with warm floor pools; a Taoist's stall (cloth, charms, bells, lamp), a rubbish heap with baskets and broken jars, an incense burner. Also grey-before-dawn: lanterns out, slate sky, mist. | s2-lane-track (0), s2-stall (3), s2-taoist-close (1), s2-whisk (2), s2-heap-dawn (5), s2-heap-med (1), s2-madman-close (0), s2-chen-close (1), s2-temple (1) | 14
- **pskin-bedroom** | a Chinese bedroom at night: canopy bed with crimson curtains, scalloped quilt and bolsters, a three-panel paper screen, a paper sliding door in the east wall glowing with moonlight (shadows fall on it; a hook outside for a charm), an oil lamp on a stand, a dressing table with a round bronze mirror and candle, south window, rug, shelf of blue-white jars. Warm by lamplight, cold when the lamp is out; grey-rose at dawn. | s3-door-out (5), s3-bed-to-door (1), s3-door-paper (1), s3-bed-two (0), s3-bed-close (0), s3-screen (0), s3-bed-med (3), s3-fight (4), s3-wrist (0), s3-gourd (3), s3-skin-roll (0), s3-brush-floor (0), s3-chen-below (0), s3-bed-dawn (1), s3-dressing-back (4), s3-wang-face (2), s3-mirror (0), s3-chen-turn (1) | 25

Painted Skin draw options (candle / lantern / lamp / door / whisk / dawn ...) are in bank/painted-skin.mjs; to put people BETWEEN layers use the video lib parts it names.

## silbon (give-back 11 Dec 2026)

- **silbon-porch** | a llanos house at night seen from its yard: lime-washed bahareque walls with mud and cane patches, palm-thatch roof with a frayed eave over a corredor on round posts, a girl's chinchorro hammock between two posts, the lit doorway, llanero saddle on its rack, bench with herbs in painted tins, broom; the open plain behind: cattle path, termite mounds, morichal palms, a far tree line, pole corral and wire fence, big moon and stars | P-YARD (2), P-GIRL (2), P-LOW (3), P-RUN (3), PL-WIDE (2) | 12
- **silbon-room** | inside a palm-thatch llanos house at night: earth floor with broom arcs, whitewashed mud walls with fallen patches showing the cane, thatch underside on round rafters, two hammocks on a tie beam, a plank door with its bar and a crack of moonlight, table with a tallow candle on a tin plate, cowhide stool, saint print + rosary, felt hat and cuatro on the wall, water jar on its stand, gourds on a rafter | H-DOOR (1), H-CRACK (1), C-CRACK (0), H-TABLE (1), H-HAMS (2), H-WIDE (4), H-GRAN (1), H-FACE (0), H-LAST (1) | 11
- **silbon-backwall** | the room's back wall from above: the gap under the thatch between the wall-top log and the eave (bays between rafters, one broken), moonlight falling in a band on the earth floor below it; something can reach in through the gap. Optional: a row of bones laid on the floor (o.bones) and a tin plate (o.plate) | H-ROW (0), H-PLATE (0) | 0

El Silbón: `byId("silbon-room").hammock(view, "girl" | "gran", t, { pose: "sit" | "lie" | "empty", person })` hangs the room hammocks with any stock person (legend-silbon-hammock.mjs); the back wall takes `o.bones` (0..206) and `o.plate`. Options in bank/silbon.mjs.

## red-envelope (give-back 22 Dec 2026)

- **red-envelope-home** | one small poor room of a Taiwanese wooden house at night: plank walls, lattice window with moon, cabinet with narcissus, shelf, low table with oil lamp and two bowls, mat, door with a gap of moonlight. Moods calm / threat / fire / after. Views GAP TWO HUG LAMPSIDE FACE (+ window / door sides) MEICLOSE EXIT FLOOR BACK LAST, lib `legend-re-home.mjs`
- **red-envelope-lane** | the lantern lane and the family's door at night (Taiwan): stone lane under paper lanterns, houses, shrine door with iron rings, fire-bowl bench, chair. Views STREET CRACK WALKOFF DOORS SHRINE BOWL LANETWO, lib `legend-re-lane.mjs`

Options in bank/red-envelope.mjs and the two lib headers.

- **manananggal-yard** | a Filipino stilt house and its yard: woven walls, thatch, bamboo ladder with a salt sack, water jar, banana trees, palms, washing line, a rooster on a fence, moon and sun. One light clock from night to hard morning sun (lamp / deep / grey / pale / sun), 27 views, lib `legend-mnn-yard.mjs`, views in `legend-mnn-plan.mjs`

## unquiet-grave (give-back 22 Dec 2026)

- **unquiet-grave-yard** | an English churchyard on a moonlit night: yew with berries, drystone wall, small church, iron gate, one leaning stone, long grass with daisies and an earth that opens, cut through below the turf, closes again. Moods tender / cold. 18 views (SIDE TOP HANDIN TWO CUT KISS SINK TOMFACE UNDER COAT NELL BEAMS SLEEVE GATE STONETOP ONIONEYES LOW CRAWL), lib `legend-ug-yard.mjs`, up to 252 KB
- **unquiet-grave-home** | a warm English cottage: plank door with bolts, supper table under an oil lamp with a night window, carved teal bed with a patchwork quilt (side, from above, low), wet footprints, dented pillow. Moods lamp / bed / lantern, lights out with `dimPeople`. 9 views (DOOR FLOOR SUPPER BEDTOP BEDSIDE BEND HANDS LIPS NELLFACE), lib `legend-ug-home.mjs`

## Props and sounds

- Hand props are on the prop shelf `../props/index.mjs` (8 Painted Skin + 12 El Silbón: `prop("pskin-brush")`, `prop("silbon-aji")`, `find("light")`; `P.draw(st, { threat })`, `P.hold(k)` for stock/hold.mjs holdProp). Sheet: `node tools/svg2d/lib/folklore/props/sheet.mjs`.
- Generated sounds and scores need no shelf of their own: soundgen writes them into the library (`assets/sfx/ai/` = catalog id `ai/<id>`, `assets/music/ai/`, each with tags in its manifest.json). Pick by id or tag before making a sound again (e.g. `ai/brush-swish`, `ai/pig-grunt`, `ai/gourd-howl`, score `ai/legend/pskin-score.ogg`; El Silbón's `ai/lip-whistle`, `ai/bone-clack-earth`, `ai/bone-sack-drop` and the llanero harp beds `sb-tense` / `sb-warm` / `sb-dread` sit there the same way).
- **selkie-cottage** | Orkney cottage about 1890: stone walls, thatch with the gap over the bed, patchwork bed, door + deep window (the sea goes behind it), hearth, wooden tub from the side, from above and under water. Views BED, PILLOWFACE, MOM, EYES, LULL, DOORWIN, WINDOW, DADBED, CHEEK, TUB, UNDER, RIM, ROOM, NAIL .. (numbers in `legend-sk-plan.mjs`). Moods lamp / hearth / moon / blue. Lib `legend-sk-room.mjs` + `legend-sk-tub.mjs`
- **selkie-bay** | night bay: moon, cliffs, moving water, ring of seal heads, surf, two in deep water, the moon from below. Lib `legend-sk-sea.mjs`, seals `cast/sk-seals.mjs`
- **izanami-under** | the Japanese land of the dead: a low cave with hanging roots and a stone slab door ajar, a hall with three towering veiled gods, a flagstone floor from above, an endless tunnel, a long stair up to a crack of daylight. Moods blue (= pitch dark: we see, they can't) / flame. Views KISS, PALM, SNIFF.wide, GAP, HALL, HANDS.B, TURN, TALL, HUNT, SLOPE, DOWN ..., lib `legend-iz-under.mjs`; the flame's pool of light with `dying` in `legend-iz-light.mjs`
- **izanami-mouth** / **izanami-valley** / **izanami-home** | a cave mouth under a blossoming peach tree with a rock that grinds shut (`closed(t)`), a valley at night whose 1000+ lights go out or come on in a wave, an old plank house with a row of burnt comb teeth. Views OUT, ROCK, FACEGAP, OPENHAND, SHUT.A ...; VALLEY, SHOUT.B, HILL; TEETH.A, OFFER, COMES, KISS. Libs `legend-iz-mouth.mjs`, `legend-iz-valley.mjs`, `legend-iz-home.mjs`
- **lechuza-house** / **lechuza-yard** / **lechuza-lane** | a small adobe house in northern Mexico: the children's room with turquoise shutters that shut and bolt, a night kitchen with a back door, a warm home view; the moonlit yard between hanging sheets, the roof edge, the sky she flies through; the lane with the neighbour's shutter (light behind it, shadows on it, `latch`, `crack`). Moods candle / night / lane / home. Views WIN, GAP, BOLT, CRADLE, DEEP, HOME; SHEETS, JUMP, ROOF, FRONT, LEFTW, RIGHTW, WALL, WALLTOP ...; NEIGH, ACROSS, OURS. Libs `legend-lz-house.mjs`, `legend-lz-yard.mjs`, `legend-lz-lane.mjs`; cord with knots, cradle, baby sock, blanket in `legend-lz-props.mjs`; numbers in `legend-lz-plan.mjs`
- **sandman-attic** | a German attic bedroom at night: painted teal bed with a checked quilt, a long-case clock with movable hands and a bell, a half moon in the window, sack, lantern, toys; night / fake gold morning / cold / real sun with a creeping edge of light. Views SIDE, EAR, EDGE, TOP, CLOCK, WINDOW, RISE ... (17), libs `legend-sm-room.mjs`, `legend-sm-room2.mjs`, `legend-sm-props.mjs`, plan `legend-sm-plan.mjs`
- **betobeto-street** / **betobeto-house** / **betobeto-storm** | a Japanese mountain village in deep snow about 1930: a narrow street of dark timber houses with icicles (from the front, the ground, above, a fence with a dog), a small house whose sliding door opens, one room with hearth and paper window, the same house cut in half with one door between warm and cold, and an open field in a whiteout. Moods lantern / night / door / home / storm / half (= both). 47 views with numbers in `legend-bt-plan.mjs`; libs `legend-bt-street.mjs`, `legend-bt-house.mjs`, `legend-bt-room.mjs`, `legend-bt-storm.mjs`; lantern, bell, belt, dog `legend-bt-props.mjs`; footprints that press themselves in `legend-bt-prints.mjs`. Every view once: `storyboards/series/legend/betobeto/proof/frames.mjs`.

## Teke Teke places (22 Dec 2026, called straight from the lib, moods in `legend-tt-look.mjs`)

- `../../legend-tt-out.mjs`: small snowy station at night (platform, iron steps, empty rails), a passing train with passengers who turn away, wooden school in snow (outside, the wall cut open, run along the windows).
- `../../legend-tt-home.mjs`: Japanese hall with a milky glass door (shapes behind it, bolt, gap under the door), warm room with a heated table (quilt that lifts and bulges, shadow on the paper door, bare wall for two), the space under the table with the heater.

## jiangshi (give-back 22 Dec 2026)

- **jiangshi-hall** | poor Chinese farmhouse room, winter night: round post in the middle, plank door (snow behind it), window with frost, table with candle, dish lamp, bed with quilt, bench, coffin boards. Moods night / hush / awake / dead / last; `door`, `candle`, `jump` (the lamp jumps), `grips` (finger holes in the post). 25 views, lib `legend-js-hall.mjs`, bank `bank/jiangshi.mjs`.



La Tunda (22 Dec 2026), each with several framings in `legend-tunda-world.mjs` VIEWS: `legend-tunda-mangrove.mjs` `mangrove(view, ...)`
(clearing at noon, two paths from above, tree of hanging sandals, stilt roots), `legend-tunda-landing.mjs` `landing(...)` (house on stilts,
river bank), `legend-tunda-kitchen.mjs` `kitchen(...)` (turquoise kitchen, river window, cups, broken whisk). Sounds: `ai/lt-*` (mud,
roots, wood, water, comb), `ai/marimba-iowa` (17 real notes, C2-C5), horror beds `ltm-*`.

## nale-ba (give-back 23 Dec 2026)
- **nale-ba-house** | poor small house in a narrow lane, Bangalore around 1990: teal plank door with chalk words, tiled roof, barred window, cut-open view of lane and room; one lamp-lit room with bar, floor bed, shelves. Moods night / gold / moon / dusk / rain / warm / cold; `open`, `run` (chalk washes off), `rain`, `bolt`, `marks`. 10 views outside `legend-nb-lane.mjs`, 9 inside `legend-nb-room.mjs` (`whiteWater`: thin milky water on a floor), bank `bank/nale-ba.mjs`.

Only in the mirror (23 Dec 2026), views and numbers in `legend-bd-plan.mjs`: `legend-bd-taxi.mjs` (small old taxi inside: front, face, profile, back seat with
door, passenger seat, big mirror), `legend-bd-car.mjs` (the same taxi outside, dents by itself), `legend-bd-out.mjs` (road under balete trees, flooded street, overgrown
wreck, shoe in the roots, giant tree), `legend-bd-props.mjs` (cake, towel, bag), `legend-bd-phone.mjs` (a video call in a holder with a small second picture).
