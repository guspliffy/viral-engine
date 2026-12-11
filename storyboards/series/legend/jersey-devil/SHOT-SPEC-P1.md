# The Jersey Devil: shot spec PART 1 (rules for every shot + framings + shots 1-9, 0.00-30.55 s at 1x) for the slice builders (H1, 11 Dec 2026)

Slices: p1a = 1-2, p1b = 3, 4, 5, 11, p1c = 6, 7, 9, p1d = 8, 10, 15 (SLICES.md). Sources: STORY.md v2 (LOCKED, the law), timing.json
(1x board clock; posted = 1x / 1.08; 10.0 s posted = 10.80 s 1x), design/DESIGN.md 1-5 (Fable), design/DESIGN-SETS.md (Opus) as
overridden by the coordinator's decisions (SLICES.md top), the libs' usage headers. If anything below is missing or two lines
disagree: STOP and ask. Never pick a look, pose, camera or beat yourself.

## Rules for every shot (read once; parts 2 and 3 point here)

**Screen space.** Every px, "left / right", facing and screen direction in these specs is FINAL screen (after the board's mirror).
You draw RAW: raw x = 1080 - final x; a figure "facing final left" is drawn facing raw right (stock `dir` / his `dir` flipped). On
final screen W is left and the hearth (E wall) is right in the south-looking views. Calc px were measured with the bank's `cam`
on 11 Dec; re-measure with `cam(view, p, over).project()`, tune <= 10 %, log the new number.

**Times.** All times are 1x board seconds `t`; `u = t - x.t0` is shot-local; `x.T[n]` = start of shot n; a shot with framings A/B/..
switches on `x.TIM.shots[n-1].framings` (or `x.fr`). Every line, cue and set state is in timing.json (`lines`, `voiced`, `cues.sfx`,
`sets`): read times from there; a beat inside a shot is written as `u` (or 1x t in brackets for reference only).

**Imports** (`../../../../tools/svg2d/lib/...`; a slice imports libs, never another slice): S0 `jdRoom` (SLICES Shared pieces; it
wraps the bank `rawhead-room`, `sets/parts/hearth.mjs`, `door.mjs`, `storm.mjs` and reads `sets` from timing.json), JD =
`folklore/cast/jersey-devil.mjs` (Fable: moves, draw, blanket, wallShadow), props `folklore/props/index.mjs` (`prop("jd-horseshoe")`,
`jd-hammer`, `jd-logs`, `jd-bucket`), stock: presets.mjs (preset), layers.mjs (drawLayered, headInBed), actions.mjs (actor, play +
the Leeds moves), hold.mjs (reachTo, holdProp, holdBoth), turn.mjs (turnTo), feet.mjs (walkTo, shadowX), stock.mjs (resetIds),
folklore/light.mjs (floorPool, bodyLight, faceBoxes).

**Frame call order (RAW body; the board adds root, LK.defs(), mirror group, captions).** Every frame: `resetIds()` (stock + his ids),
then `R = jdRoom(view, t, { over, p, seed: n })` (it does LK.resetIds + LK.mood(sets.threat[n]) + every set state) ->
`R.back` -> `R.floor` (pools, slat floor bands, his floor shadow) -> `R.mid` (door hardware) -> his `D.back` (far wing + tail) ->
people in bed: `R.bedBack` -> headInBed heads -> `R.cover` | people on the floor / bed edge after `R.cover` -> blanket / held props
(holdProp order per hold.mjs) -> his body + `D.front` (near wing) -> `R.over` (steam, sparks, soot, dust) -> `R.front` -> S9 light
(bodyLight per person, faceBoxes check) -> `R.tail` (grade, vignette, grain(Math.round(t * 30))). Cull any sprite with depth < 40 cm.

**Placing.** Plan points through the framing: `q = R.cam.project([x, y, h])`; **stock k = 25.5 * q.s at the person's FEET (or
knee / seat contact for kneel / sit) point**; never free px. hh = 25.5 cm: girl 5 hh, Mother 6.4 hh, him 9.6 hh upright (indoors
never above 8.4 hh: ceiling 225 cm, DESIGN-SETS 4). Staging marks (plan cm): Mother's pillow head **(325, 362, 36)**; the girl kneels on
the bed E end **(440, 352, 36)**; Mother sits on the bed's N edge **M-SIT seat (420, 322, 38), feet (420, 300, 0)**, facing N (yaw toward
the room); the girl stands **G-ROOM (340, 280, 0)**; the empty blanket on the boards **(395, 295, 0)**; the stool **at the door (95, 360,
31) from 21.20**; nail (80, 396.5, 182); Mother at the door **M-DOOR (90, 340, 0)** facing S; the girl beside her **G-SKIRT (50, 352,
0)**; the girl against the door **G-DOOR (92, 378, 0)**; Mother kneels at the hearth **M-HEARTH (395, 232, 0)** facing E, bucket at
(420, 248, 6) on the slab; Mother kneels for him **M-RUG (330, 250, 0)** facing E; the girl between **G-MID (370, 235, 0)** facing E;
he lands at (455, 205, 0).
- People: `girl = preset("girl-linen", { owner: "girl" })`, `mother = preset("mother-mobcap", { owner: "mother" })`, drawn with
  drawLayered. Clips only from stock/ACTIONS.md + base v2 (turnTo, reachTo, holdProp, holdBoth, walkTo) + the Leeds moves (holdBoth,
  rockBundle, handToMouth, fallBack, headInBed `arm`, openArms, lapHold). A yaw never jumps more than 15 deg a frame without a cut.
  **k limits (SLICES D7):** a moving-limb clip (reach, fallBack, rockBundle sway, openArms in, lapHold in, run, turnTo body) only at
  girl k <= 130 / Mother k <= 140; above that still poses only (head turns with head-lead 3 f, blinks, breath, expressions, talk,
  `tremble`). A framing below marked STILL obeys this.
- Him: `s = JD.<move>(t - <move start>, o)`; `D = JD.draw(s, at, { dir, k, ... })` with `at` = the plan point the move names, k =
  25.5 * q.s there; `D.back` before the people, `D.front` after. Move names, frame keys and fallbacks: DESIGN.md 2 (quoted per shot).
  Goat legs logged `goatLeg` (Fable's rig does it). He never touches the girl or the iron (0.25 hh clear, 25-28).

**Mouths.** `x.talk(id, t)` (board makeTalk, closed after `voEnd`). Girl / Mother: `pose.expr = { state: "talk", talk, look }` while
`x.talk > 0.03`, else the shot's expr; tearful lines `{ state: "tearful", talk }`. On-screen lines: Mother L02 (2), L04 (6), L07 (8A, 8C),
L08 (9), L13 (17), L16 (22C), L17 (27B); girl L11 (14), L14 (18), L15 (22B). Narrator L01, L03, L05, L06, L09, L10, L12 moves no mouth.
He never talks: his mouth is his state only (`shut` / `scream` / `cry`), synced to cues.sfx scream / cry times. Mother's hum (15, 28,
29): mouth shut, jaw pulse 2 % on the lullaby phrases (SLICES D2).

**Caption-safe zone** (captions band y 200-640, final). While a line plays every visible face centre (people AND his face) is outside
y 200-640; report faces with `x.face(cx, cy, r)` (raw px; the board mirrors). No lettering anywhere in the picture.

**Light.** S0 reads `sets` (hearth level, flash, slat) at t: never type a level. Fire pools on the floor under people; warm rim
`bodyLight(..., { from: R.hearth.flame, a: 0.3 * level })` on faces turned to the fire while the fire is lit (to 59.33); from 59.33 the
room lives on the slat bands (cold #9fb0e6 rim from the window side) + steam + whitewash, his ember eyes the only warm points. Mean
luminance >= 22 % every frame (25-40 % to 8.6 s). Never a light shape over a face (faceBoxes). His rim: fire #f2a93b to shot 21, cold
#9fb0e6 from 22 (DESIGN 1).

**Hard rules checked on the strip:** 1. frame 0 = I1 moving by f 12 (push + riseShadow). 2. First 10.80 s 1x: no framing over 2.59 s
1x. 3. A danger beat every ~10 s posted (SLICES list). 4. Faces: closes are still poses (D7); his face states only where Fable's
sheet proves them (eye 26 px+ when his face acts, scream teeth 8 px+). 5. Mouths on every on-screen line; he never talks. 6. No
lettering, no drawn sound marks, no glow over a face. 7. Limbs never weird: the fallback named in a shot is used the moment its gate
fails (no second try).

## Framings (base view + over; calc px FINAL; overs on views with a `push` must set `push` too)

| name | base | over | key px (final, calc) | used in |
|---|---|---|---|---|
| JD-BED | by name (K4b) | none; p 0 -> 1 = its push | window x 20-160 y 400-580; bed x 40-760, quilt top y 960-1040; Mother's head ~(230, 950); girl's head ~(560, 900) k ~110; fire x 800-1080 y 700-1150; lit S wall x 100-900 y 150-820 | 1 |
| F-WIDE2 | JD-BED | `{ push: [0.88 F, 0.90 F] }` of K4b's final F (wider) | the whole wall for the 11 hh wingspan; Mother + girl as in JD-BED, scaled 0.88 about (540, 960) | 2B |
| F-MPIL | JD-MOTHER | `{ C: [390, 270, 80], yaw: 118, pitch: -6, F: 1150 }` | Mother's head (388, 1457) k 273; the S wall above her (568, 548) to frame top; shadow's edge enters at ~(829, 324) | 2A |
| F-LOWBED | JD-BUNDLE | `{ C: [430, 250, 70], yaw: 90, pitch: -18, F: 1100 }` | girl's face (658, 821) k 251; the bundle (455, 1072) k 270; S wall top (540, 400) | 3, 4A |
| F-HEADS | JD-BUNDLE | `{ C: [425, 215, 105], yaw: 90, pitch: 0, F: 700 }` | girl knee (617, 1313) k 130, face (627, 894); his hooves (440, 1305) k 128; muzzle at her face (540, 884); his reared head (415, 410) (only f 20-24, before L03) | 4B |
| JD-HEARTH | by name | none | opening (533, 1084); flue mouth (455, 738) k 173; fire base (502, 1307); his landing (494, 1423) k 173; kerb (809, 1500) | 5, 11, 22A, 23A, 24A |
| F-FLOOR | JD-FLOOR | `{ C: [330, 190, 120], yaw: 52, pitch: 14, F: 620 }` | blanket (484, 1323) k 107; girl kneel (418, 1435) k 130, face (394, 1026); Mother (M-SIT) face (508, 839) k 103, feet (552, 1265) k 95 | 6 |
| F-MSIT | JD-BED | `{ C: [360, 230, 115], yaw: 55, pitch: 4, F: 1300, push: null }` STILL | Mother's face (529, 923) k 211; her lap (568, 1449) | 7A, 9B |
| F-TWO | JD-BED | `{ C: [300, 170, 120], yaw: 70, pitch: 6, F: 900, push: null }` STILL girl | Mother's face (844, 907) k 125, feet (884, 1475); girl's face (626, 902) k 177, feet (618, 1633); the window off frame left | 7B, 9A |
| F-MCL2 | JD-ROOM | `{ C: [330, 240, 118], yaw: 41, pitch: 4, F: 1200 }` | Mother's face (542, 937) k 257; lap (603, 1567) | 8A, 8C |
| F-DOOR | JD-DOOR | `{ F: 840 }` | nail (527, 822) k 90; bar grip (428, 1148); girl on the stool feet (460, 1448) k 118, face (466, 923); M-DOOR feet (365, 1641) k 129, face (384, 897); G-SKIRT feet (308, 1541) k 106; G-DOOR feet (518, 1569) k 113 | 8B, 18, 20, 23B |
| F-HEARTHTWO | JD-ROOM | `{ C: [230, 170, 130], yaw: 35, pitch: 10, F: 900 }` | Mother (M-SIT) face (494, 870) k 96, feet (549, 1278); girl at the hearth (390, 250) feet (660, 1405) k 117; fire (951, 1267); 15: girl at G-ROOM-W (300, 270) face (215, 920) k 199 STILL | 8D, 15 |
| F-BEDDOOR | JD-ROOM | `{ C: [440, 170, 165], yaw: 150, pitch: 16, F: 850 }` + cx so the two heads land final x 760-900 | heads ~(958, 1196) / (983, 1261) k 98 / 111 (before cx); nail (573, 679) k 54; door (578, 870); ceiling above the bed (1113, 384) | 10 |

Part 2 adds JD-WINDOW, F-GBED, F-REV, F-MDOOR, JD-GAP; part 3 adds F-BUCKET, F-GIRLDOOR, F-MDARK, F-CLX, F-CLXC, F-CRY, F-27, F-LAPW, F-LAP.

## Shots 1-9

```
SHOT 1  0.00-2.50  [p1a]  (L01 at 0.70, N: "Never call a baby a little devil."; cry_into_scream 0.00-0.80, thunder + flash 0.05)
STORY: frame 0 = I1: storm night, low firelight; the girl kneels on the box bed holding a knitted bundle out to her sleeping mother,
  smiling; on the wall the bundle's shadow grows a long horned horse head that RISES and turns toward the mother.
THREAT SIGN: the shadow on the lit S wall from f 0 (blob 3.2 hh, head up 2.5 hh by f 12).
BEFORE NEXT BEAT: the shadow's profile turned to Mother (f 40) and held 0.4 s; both faces clear of y 200-640.
WHERE: JD-BED by name, p = easeOutSine(u / 2.50) (moves from f 1). Girl kneel (one knee) at (440, 352, 36) on the quilt's N half,
  facing final LEFT (toward Mother), profile-3/4 (yaw 70 toward the camera); holdBoth the bundle (JD.blanket "bundle"; both
  mittens under it 0.9 hh apart, f 0) with target = 0.6 hh out in front of her chest at 3.4 hh above the bed. Mother: headInBed at
  the pillow (325, 362, 36) (~(230, 950)), body { to: plan (455, 372, 36) }, eyes "closed", face TO THE WALL (door -1: turned to screen
  up, the wall), quiltUp 0.2; only cap frill, cheek and the quilt lump read.
  Shadow: JD.wallShadow(JD.riseShadow(u), R.cam, { from: FIRE_AT, through: the bundle's plan centre }) on the wall y 400, drawn in
  R.back's wall pass (before the bed and people). Target on screen: the blob behind/left of the girl's hands, the head tip at
  ~(330, 330) by f 40, over Mother's pillow; if the true projection lands > 120 px off that, report the px (Fable owns the
  projector: shear / `through`), never move it by hand.
LOOKS: girl at Mother's face, smiling (expr smile); she never sees the wall. Mother asleep.
ACTING: girl breath, a small offering push of the bundle at 1.2 (target +0.1 hh out, 12 f); blink 1.9. The bundle breathes (wraps
  +1 %). riseShadow f 0-72: up 2.5 hh by f 12, profile swings 50 deg toward Mother f 12-40, ear flick f 30. No eyes on the wall.
CAMERA: the view's push over the whole shot. LIGHT: th .6; hearth "fire" .45 (fire at the right edge), the wall warm (the shadow's
  source); flash 0.05 (S0). SOUND: cry_into_scream 0.00, thunder 0.05, low strings from 0.00, L01.
REF: design/ref/key-I1.small.jpg (composition); STORY v2: wings NOT open yet (the key shows them open: ignore that).
NOT: no wings before "devil"; no eyes in the shadow; the shadow never crosses a face; no lettering.
CHECK: strip f 0 / 6 / 12 / 0.43 / 1.3 / 2.4: head rising by f 12, the push moving from f 1; girl face out of y 200-640; mean lum 25-40 %.

SHOT 2  2.50-6.45  [p1a]  (L02 at 2.60, M on screen: "Thirteen..." 2.61-3.41, "Let this one be the devil." 4.44-5.82; "devil" 5.66)
STORY: Mother, face to the wall, eyes shut, curses the child; on "devil" the shadow above them opens two huge bat wings.
THREAT SIGN: (A) the shadow's horn edge at frame top right; (B) the whole shadow, then the wings.
BEFORE NEXT BEAT: (B) the wings settled across the wall (6.26) + 0.19 s; the bundle twitches once at 6.20 (0.05 hh).
WHERE: (A) 2.50-4.25 F-MPIL: Mother's head (388, 1457) k 273 on the pillow, face to the wall (3/4 back, cheek + closed eye + mouth
  corner visible: the stock headInBed turned 25 deg toward the wall, `turn` fixed), quilt to the chin. The shadow continues (riseShadow
  last pose + its 7 f size hash) and is clipped by the frame: only the horn tips / brow at ~(829, 324). (B) 4.25-6.45 F-WIDE2: the
  shot-1 staging (girl + bundle + Mother), the shadow whole.
LOOKS: Mother's eyes shut all shot. Girl (B) at Mother, the smile fading to a small frown on "devil" (5.70, expr calm).
ACTING: Mother talk on L02 (state "talk" with lids shut: the stock `shut` expr + talk; CHECK the mouth moves with the lids shut, else
  expr `worn` with eyes closed); breath. JD.wingsOpenShadow(t - 5.66): fan 0 -> 1 in 10 f, 6 % overshoot, settle 8 f, span 11 hh
  on the wall (wider than the frame on purpose).
CAMERA: (A) creep F 1150 -> 1190; (B) the over's push 0.88 F -> 0.90 F. LIGHT: th .6; fire .45; flash 2.55 on the cut to A.
SOUND: thunder 2.55, rain, string swell 5.66. NOT: no face in y 200-640 while she talks (A: 1457; B: Mother ~(232, 970)).
CHECK: mouth on "Thirteen" and "Let this one be the devil"; the wings start on the "devil" frame (5.66 +-1 f).

SHOT 3  6.45-7.50  [p1b]  (no line; wet_tear 6.65, hoof_kick 7.05)
STORY: close on the bundle in her hands: the wool bulges, a small black cloven hoof kicks out; her smile freezes.
THREAT SIGN: the bulges, then the hoof.  BEFORE NEXT BEAT: the hoof out + her `wide` face, 0.3 s.
WHERE: F-LOWBED (low on the bed, looking up past the bundle at her face; the wall top behind): girl kneel as in 1 (face (658, 821)
  k 251: STILL above the hands; her mittens stay locked under the bundle: holdBoth with a fixed target), bundle (455, 1072) k 270.
ACTING: JD.hoofKick(u) (30 f from u 0): bulges 0.15 at f 6 and f 12, the hoof out 0.45 in 3 f at f 18 between her mittens (0.2 clear),
  kicks twice. Girl: smile until 7.08, then `wide` (2 f after the hoof), breath held.
CAMERA: creep F 1100 -> 1140. LIGHT: th .7, fire .45 (warm from final right). NOT: no hand moves (k 251); the hoof never touches her.
CHECK: hoof >= 70 px wide at f 18; both mittens under the bundle every frame (contactcheck).

SHOT 4  7.50-9.85  [p1b]  (L03 at 9.15, N: "They call him the Jersey Devil." over 4B -> 5; scream 8.30-9.20, string stab 8.30)
STORY: I2: the blanket bursts, wings unfold over the girl, he uncurls out of her arms, rears and SCREAMS in her face; she falls back.
THREAT SIGN: the burst from f 0.  BEFORE NEXT BEAT: his scream held at her face, she down on her elbows, 0.4 s.
WHERE: (A) 7.50-8.17 F-LOWBED; (B) 8.17-9.85 F-HEADS (profile: girl final right facing LEFT (617, 1313) k 130; him final left
  facing RIGHT, hooves on the quilt (440, 1305), 0.3 hh in front of her knees).
ACTING: JD.burst(t - 7.50) 60 f: f 0-4 the wrap flies open (blanket "burst": one hole + 5 yarn loops; it leaves her mittens at f 6 and
  falls out of frame; sets.blanket "floor" from 7.65); f 2-12 wing wrists punch up (wings full size first); f 6-20 neck + head uncurl,
  body s 0.3 -> 0.8 (wings and body share the hip pivot); f 20-24 head back 0.4; f 24-27 thrust: muzzle 0.6 hh from her face
  ((540, 884)); then JD scream mouth (jaw 40, teeth row, ears flat) 8.30-9.20, breath 30 f after. Girl: (A) holdBoth releases f 6
  (hands open, stay up: holdBoth ramp out 0.2); (B) fallBack({ lead: 0, fall: 0.4, stay: 1.2, yaw: 90 x dir }) timed so its `fall`
  mark = 8.32 (12 f: elbows land on the bed); expr `wide` -> fear; plait + hem blown back 10 deg by his breath.
CAMERA: (A) hold; (B) hold, shake 2 px 8.30-8.63. LIGHT: th .8; fire .45 rim (gold) on his near side.
SOUND: wing_snap 7.57, scream 8.30, string stab 8.30. NOT: he never touches her; s reaches 1 only by shot 5.
FALLBACK (DESIGN 4, RISK): if burst f 6-20 fails its gates, A ends at f 6 (7.70) on the wings punching up out of the wool and B starts
  at 7.70 with the head uncurling from behind the near wing (D.front hides his body below the neck until f 20).
CHECK: strip 7.50 / 7.57 / 7.70 / 8.17 / 8.33 / 8.60 / 9.40: no wing through her head (0.6 hh keep-out disc); fallBack legcheck clean.

SHOT 5  9.85-11.65  [p1b]  (L03 ends 10.55 / 10.85; hooves 10.25 / 10.42 / 10.58, ember_whoosh 10.92, scream up the flue 10.90)
STORY: I3: he wheels to the hearth, hooves clattering, and tears up through the low embers into the chimney: sparks, his wings come
  out of the flames SMOKING.
THREAT SIGN: him from f 0.  BEFORE NEXT BEAT: the fork gone (11.58), sparks + 5 smoke wisps, 0.07 s.
WHERE: JD-HEARTH by name (opening (533, 1084); he lands his crouch at (455, 205, 0) ~(494, 1423) k 173). He enters from final LEFT
  (the bed side), 3/4 back to us.
ACTING: JD.wheel + JD.chimneyUp(u) 54 f: turn 150 deg in 3 yaw steps of 4 f (tail whips the other way); 3 hoof steps of 5 f over
  6 hh (f 12, 17, 22); f 26-32 crouch, wings fold; f 32-44 leap (stretch 8 %, one down-beat); wing hems leave the embers with a 0.1
  ember edge + 5 smoke wisps; fork gone f 52.
CAMERA: over { pitch: -8 -> -14 } eased over u 1.07-1.47 (follows him up the flue). LIGHT: th .8; sets.hearth: fire .45, sparks 1 at
  10.92, embers .25 from 11.22 (S0).
FALLBACK (DESIGN 5, RISK): if wheel / the hoof steps fail legcheck: his move clock = u + 0.87 (he enters mid-leap at f 26 from frame
  left: wings, hooves, tail only), embers / sparks / smoke hold to the cut; tell the mixer: hooves cues dropped, ember_whoosh 10.05.
CHECK: goat legs (stifle forward, hock back) every frame; wings smoking at 11.32-11.58.

SHOT 6  11.65-14.65  [p1c]  (L04 at 12.85, M on screen: "What have I done..."; far scream 14.20)
STORY: calm beat: soot snows on the empty blanket on the boards; the girl picks it up: still warm; Mother, turned now, stares at
  it, hand going to her mouth; far off in the pines, the scream answers.
THREAT SIGN: soot from the flue drifting over the blanket; the far scream.  BEFORE NEXT BEAT: Mother's mitten at her mouth, 0.1 s.
WHERE: F-FLOOR (looking down across the boards at the bed edge): blanket "floor" at (395, 295, 0) ~(484, 1323) with soot flakes
  settling on it (S4 option soot: u); girl already kneeling (one knee) at (370, 280, 0) ~(418, 1435) k 130, facing final RIGHT/up to
  the blanket (Departure 1: off the bed on the cut); Mother already sitting at M-SIT, feet ~(552, 1265) k 95, facing the room.
ACTING: girl reachTo(near hand, target = the blanket's near edge) u 0.25-0.67 (contact f 20), holdProp lifts it to her chest u 0.67-1.30
  (sets.blanket heldGirl 12.32); she holds it against her chest, head bowed to it (warm); at 14.30 her eyes + head (20 deg, lead 3 f)
  go to final left (the window, the scream). Mother: stares at the blanket (look), talk L04 (broken, quiet), then handToMouth({ seated:
  true, down: false, up: false, side: "near", keep: true }) started so the mitten reaches her mouth at 14.55 (hand rises from 13.85).
CAMERA: push F 620 -> 660. LIGHT: th .5; embers .25 + soot .7 (S0); fire rim on the girl's near side (final right).
SOUND: soft rain, a lone fiddle note 11.65, L04, far scream 14.20 (-18 dB). NOT: Mother's hand never covers her mouth during L04.
CHECK: grip on the blanket from f 20 (contactcheck); Mother's face (508, 839) out of the band; reach armcheck clean at k 130.

SHOT 7  14.65-21.20  [p1c]  (L05 at 15.20 N: "A devil always comes home... to the one who made it."; L06 at 19.40 N: "And takes
  whoever stands between them."; scream nearer 14.68)
STORY: close on Mother; the scream again, nearer; the girl looks from the window to her mother: the stake.
THREAT SIGN: (A) the nearer scream + her eyes to the window; (B) the window side of frame dark, the girl standing between.
BEFORE NEXT BEAT: (B) the girl's eyes on Mother after "them." (20.92), 0.28 s.
WHERE: (A) 14.65-17.30 F-MSIT STILL: Mother (529, 923) k 211, handToMouth held (from 6), the blanket out of frame. (B) 17.30-21.20
  F-TWO: the girl standing at G-ROOM (340, 280, 0) (626, 902) k 177 STILL, the blanket held against her chest (holdProp, fixed grip);
  Mother at M-SIT (844, 907) k 125, hand at her mouth until 19.0 then down (handToMouth out phase, 0.9 s; k 125 ok).
LOOKS: (A) Mother's eyes lift to final left (the window) at 14.80 (head 12 deg, eyes lead), back to the blanket's direction (final
  right, down) at 16.40. (B) girl looks final left (the window, off frame) from u 0; on "stands" (19.96) head turns to Mother (final
  right) over 8 f; Mother looks at the blanket in the girl's arms.
CAMERA: (A) push F 1300 -> 1380; (B) push F 900 -> 960. LIGHT: th .6; embers .25; far flash 15.00 (0.4) through the window light on
  the left edge (B: the window is off frame; its cold spill on the floor at frame left).
SOUND: scream nearer 14.68 (-10 dB), low string ostinato from 14.65, thunder far 15.00, L05, L06.
NOT: no mouth moves (narrator); the girl's body never turns (k 177 STILL: head only).  CHECK: faces out of y 200-640 (all ~900).

SHOT 8  21.20-25.75  [p1d]  (L07 at 21.30, M on screen: "Iron on the door." 21.30-22.12 over A, "Fire in the chimney." 23.31-24.45 over C)
STORY: the girl hangs the horseshoe over the door (BANG, BANG) and throws two logs on the fire, the flames roar up; Mother, seated,
  rocking the empty blanket, says the rules flatly.
THREAT SIGN: far hooves in the pines (24.00); the dark door (B).  BEFORE NEXT BEAT: (D) the flames up the flue, 0.4 s.
WHERE: (A) 21.20-22.45 + (C) 23.25-24.60 F-MCL2: Mother at M-SIT (542, 937) k 257, rockBundle hold with the blanket (sets.blanket
  cradleMother from 21.20: on the cut it is in her arms, Departure 2). (B) 22.45-23.25 F-DOOR: the girl standing on the stool at the
  door (95, 360, 31) feet (460, 1448) k 118, facing the door (back 3/4 to us), the shoe in her near hand, the hammer in her far hand.
  (D) 24.60-25.75 F-HEARTHTWO: the girl at (390, 250, 0) feet (660, 1405) k 117 facing final RIGHT (the hearth), holdBoth `jd-logs` n 2
  at her chest; Mother in the back at M-SIT (494, 870) k 96 rocking.
ACTING: Mother (A, C): rockBundle (lean 4 at k 257: if the sway pops, sway 0 and only the head nod), eyes DOWN on the blanket, talk
  flat; she never looks up. (B) near hand reachTo the nail with holdProp `jd-horseshoe` (points UP, grip "mid"): the hang hole on
  the nail at u 0.15 (22.60: from here S0 draws the shoe on the nail, sets.shoe; the hand stays on its branch shoeR); far hand holdProp
  `jd-hammer`, reachTo target = the nail head + 0.45 hh up, then down onto the nail head: blows at u 0.40 and 0.65 (up 4 f, down 3 f,
  contact 1 f). (D) toss: holdBoth target sweeps 0.5 hh toward the fire over u 0.03-0.23, release u 0.10; the logs fly as two n 1
  props on arcs, landing in the fire 24.80 and 25.05 (sets.hearth fire .25 -> .85 from 24.80); her hands ramp back to rest.
CAMERA: (A, C) creep F 1200 -> 1240; (B) hold; (D) drift F 900 -> 930. LIGHT: th .4 (relief); the room warms with the fire (S0).
SOUND: stool_drag 21.55 (off screen), hammer 22.60 / 22.85 / 23.10, far_hooves_pines 24.00, log_throw 24.80 / 25.05, fire_roar 25.05.
FALLBACK (B): if the lintel two-hand reach fails gates, holdBoth on shoeL / shoeR only (no hammer drawn), the shoe jumps 0.5 cm on
  each BANG; (D): if the toss pops, the logs leave her hands at u 0.10 with no arm sweep.
NOT: the lintel nail is at 182 cm: never without the stool; the shoe points UP with 7 holes; no hand alone.
CHECK: grips on shoe + hammer (contactcheck); armcheck k 118; both logs land inside the opening.

SHOT 9  25.75-30.55  [p1c]  (L08 at 25.85, M on screen: "And whatever he sounds like..." 25.90-27.51 over A, "we don't open." 29.18-30.19
  over B: use `voiced`, words.json is wrong for L08)
STORY: Mother looks up at the girl, firelight on both faces: whatever he sounds like, we don't open; she looks at the blanket, not
  at the door: she does not mean it.
THREAT SIGN: (B) her eyes on the blanket (dread: the viewer reads that she wants him).  BEFORE NEXT BEAT: "open." + 0.36 s on her eyes down.
WHERE: (A) 25.75-28.20 F-TWO: Mother at M-SIT rocking (k 125), the girl at G-ROOM STILL (k 177), empty-handed (she gave the blanket).
  (B) 28.20-30.55 F-MSIT STILL: Mother, the blanket in her arms.
LOOKS: (A) Mother's head lifts to the girl on "And" (25.90: nod -15 deg over 10 f, eyes up), holds her eyes; the girl at Mother, a
  blink at 27.0. (B) Mother's eyes drop to the blanket at 28.40 and stay; never toward final left (the door side).
ACTING: Mother talk (dead serious), rockBundle (A: lean 8; B: as 8A). CAMERA: (A) hold, drift F +40; (B) push F 1300 -> 1400.
LIGHT: th .45; fire .85: warm rim on both faces from final right (bodyLight a .25). SOUND: low strings, rain, crackle bed.
CHECK: mouth only inside the two voiced segments (closed 27.51-29.18).
```
