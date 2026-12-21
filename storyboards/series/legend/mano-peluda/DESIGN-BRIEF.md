# La Mano Peluda (Mexico) - design brief for the OPUS designer (trial: Opus designs, Fable 5.2 reviews)

READ FIRST, in full: docs/rules/design-brief.md (the trial process + checklist; every item must be YES on your sheet).
Story + picks: OPTIONS-v1.md in this folder (A + O1 + F1 + E1 starred, story table lines 0-13).
Route: svg2d legend look, the same projection and conventions as tools/svg2d/lib/legend-korea.mjs (Tiger, the bar) and
legend-sandman.mjs. Look at both libs' header docs and their sheets before drawing:
/mnt/project-files/videos/folklore-legend/tiger-door/design/korea-sheet.jpg, sandman/design/sandman-sheet.jpg,
baba-yaga/design/design-sheet-v1.png. What went wrong in El Coco (el-coco/design/design-sheet-v2.jpg): long bony detailed
fingers, stretched odd proportions. Do not repeat it.

Jonny, 1 Dec: "the video should be as realistic in their style as possible. their shouldnt be weird looking scenes. the
design for the videos is really important to me. they should look appealing." Give it everything, for the love of the
detail and the video. Simple hands (approved today on the limbs bench): `attachedArm` from tools/svg2d/lib/limbs.mjs,
look 'simple' (the default on this branch).

## Designs
1. LA MANO PELUDA (the hand). An adult man's right hand, a bit too big (~28 cm wrist to fingertip), cut off at the wrist.
   The wrist end is wrapped in an old dirty linen bandage tied with string, a loose end that trails (no blood, no gore).
   Back of the hand and fingers: coarse dark brown-black fur in tufts (seeded, never boiling), lighter rim fur where moon
   or candle hits. Palm and finger undersides: leathery grey-ochre skin. Fingers as THICK SIMPLE LOBES (the simple-hands
   rule applies to the monster too): four fingers + a thumb, each one clean tapered shape, a dark thick nail tip on each
   as ONE simple tapered shape. No knuckle lines, no creases. The scare comes from the fur, the silhouette and the motion.
   Poses (param pose + amt blend): "walk" (stands on its fingertips like a spider, body = back of the hand up, walks with a
   seeded 5-leg gait, param walk phase), "drum" (fingers tap the tile one after another), "rise" (stands up on the wrist,
   fingers spread like a crown, toward camera), "climb" (grips a round bed leg, pulls up), "reach" (index finger out, slow),
   "feel" (palm flat on a blanket, fingers spread, slight press), "retreat" (slides back, fingers drag). Params: walk,
   curl per finger (array of 5), bristle 0..1 (fur stands up), rim 0..1 + rimSide, dir 1|-1, scale. Under the blanket it is
   only a LUMP with five finger ridges (that is a blanket design, item 5c).
2. VALERIA (11). Dark hair in one thick braid with a red ribbon, big dark eyes, brown skin, freckles of shadow under the
   eyes; pyjamas with a small yellow star print, rolled cuffs. Appealing, real child proportions (head ~1/6 of height).
   Poses: lying awake on her side under the blanket (face, braid on pillow), tucking feet (blanket bump at the foot end),
   freeze listening (eyes to the side), holding breath (cheeks puffed slightly, lips pressed), leaning out of bed with one
   arm stretched across the gap (feet stay under her own blanket), flipping Tomi's blanket over his foot, lying back
   relieved (eyes close, exhale), eyes widen at her own feet, the held moment close-up (face on the pillow, blanket at the
   chin). Params: blink, eyeX/eyeY, breath, talk (whisper), braid sway, fear 0..1 (brows, mouth).
3. TOMI (6). Curly black hair, round cheeks, a too-big green football shirt (Mexico green, no logo, no lettering), one
   striped sock on (red/white), the other foot bare. Poses: sprawled asleep on his back, one arm over his head, one foot
   hanging off the mattress edge; kicks in sleep; turns over; thumb near his mouth. Params: breath, kick, toe twitch.
4. THE CAT. Grey-and-white cat (not El Coco's tabby: give it a white chest + white socks and a bent ear). Poses: walk,
   stretch then dive under Valeria's blanket at the foot end (tail vanishes last), curled lump, at the door outside
   (scratching, meowing, back arched, tail up).
5. SETS (one Puebla house at night; real places, real scale, things on the floor in one perspective):
   a) THE KIDS' ROOM, world set: whitewashed walls with a band of blue-and-white Talavera tiles at the bottom, terracotta
      floor tiles with grout lines and wear, two painted wooden beds (Valeria's left, Tomi's right) with woven blankets
      (Valeria: striped sarape-like pattern in muted red/ochre/teal; Tomi: a dinosaur blanket), a small nightstand between
      with a tall red-glass Virgin de Guadalupe votive candle (no readable image or text, just a soft figure shape on the
      glass), a string of papel picado across the ceiling corner, a window with iron bars and a wooden shutter half open
      (moonlight stripe across the floor), a door to the hallway with a warm light gap under it, a lucha libre mask on a
      nail, a toy truck on the floor, school backpack. Light states: candle 0..1 (warm red-amber pool), moon 0..1 (cold
      blue stripe), door gap 0..1. The space UNDER each bed reads as deep dark with the bedspread fringe hanging (fringe
      param sway 0..1 so it can move).
   b) UNDER THE BED (frame 0 and lines 5-9), 2D low angle at floor level: tiles running away in perspective, grout, dust
      bunnies, a lost marble and a crayon, the bed slats and mattress underside above, the bedspread fringe at the top
      edge, the moon stripe on the tiles beyond, and from above, the hanging bare foot (Tomi's, toes twitch, can jerk up).
   c) VALERIA'S BLANKET CLOSE: her blanket from the foot end and over her chest; param lump 0..1 (cat-shaped lump),
      fingers 0..1 (the lump turns into five finger ridges), crawl 0..1 (it moves up toward her chin).
   d) MOONLIT WALL (line 2): an adobe wall with peeling ochre paint and bougainvillea, roof tiles on top, moon, the hand
      crawling along the top of the wall, its shadow long below.
   e) THE DOOR FROM THE HALLWAY (line 11): tiled hall floor, warm lamp, the cat scratching the closed bedroom door.
6. CLOSE 2D: Tomi's foot in the striped sock at the mattress edge (toes twitch); the hand's fingertip touching the sock
   (both lit by the candle); Valeria's face on the pillow (held moment, the biggest detail budget after frame 0).

## Output
- tools/svg2d/lib/legend-mano.mjs (header doc like legend-korea.mjs: API, frame order) + tools/svg2d/scenes/mano-sheet.mjs
  (one still per second, a SHOTS list, one cell per story beat 0-13 + character turnaround/pose cells + the light states).
- Sheets -> /mnt/project-files/videos/folklore-legend/mano-peluda/design/: design-sheet-v1.jpg (all cells, labelled
  UNDER the cells on the sheet only, never inside a frame), frame0-v1.jpg (full size), heldmoment-v1.jpg (full size),
  frame0-strip-v1.jpg (12 fps over 0-2.5 s), hand-poses-v1.jpg, people-v1.jpg, sets-v1.jpg (each light state).
- SELF-CHECK.md in this folder: the brief checklist with YES/NO per item and, under each sheet, three concrete details
  added out of love. Any NO: go back and fix before you return.
