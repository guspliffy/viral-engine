# Jorōgumo: shot spec PART 2 (shots 18-29, nights 1-3, 36.60-66.75 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p2a = 18-21**, **p2b = 22-25**, **p2c = 26-29** (SLICES.md). Rules for every shot: SLICES.md "Rules for every shot" (home frame
order, the act-3 plan, yawIn, reframe, mouths, caption zone, light, thread). Times from timing.json. View objects written `{ C, yaw, pitch, F,
cx, cy }` are H1's own cameras (KW.camera, calc 11 Dec: px exact for plan points; people points are head estimates: re-measure, tune <= 10 %).
H2's named views (H-TABLE, H-FUTONS, H-GENKAN, H-FATHER, H-UP, H-HIGH) are being built: by NAME, re-measure, report px off by > 10 %.
Lying people: `futonLie` o.view = "side" when the camera looks across the futon (its line of sight within 45 deg of perpendicular to the
futon's N-S axis), else "above"; quilts: father indigo, girl pale pink, grandma rust (DESIGN-SETS 3). Kneeling: `A.kneel()` held at its down
pose (man / child one knee, elder both knees). THE CEILING THREAD (H1 plant for 23-28): `TH.thread([CT0, CT1], "taut", t, { k })`, CT0 =
(7600, 4860, 262) (= ceilingFace, where she hangs), CT1 = (7600, 4860, hEnd) hanging toward the girl's pillow; it sways 1 cm (sine T 3 s).

## Shots 18-29

```
SHOT 18  36.60-39.40 s  [p2a]  (L09 at 36.85, N: "The first night, something listened.")
STORY: night 1, warm: dinner at the low table under the pendant lamp: grandma, the girl, the father; at the door gap, unseen, a thread tip
  glints; one red sandal on the genkan step.
THREAT SIGN: the thread tip in the door gap (glinting on "listened").
BEFORE NEXT BEAT: the glint on "listened" (38.07-38.38), then 0.3 s.
WHERE: JH night 1: `JH.joroHome("H-TABLE", t, { table: 1, futons: 0, pendant: 1, boards: 0 })`, KLK th -0.5. The three kneel (A.kneel held):
  father W (7515, 4760) facing plan 0 (E), grandma E (7685, 4760) facing plan 180 (W), girl S (7600, 4840) facing plan 270 (N); stock yaw =
  yawIn(view, feet, phi) (ref H-WIDE calc: father 111, grandma -55, girl -156); the table hides their legs. The girl in girl-redskirt.
  The sandal (sandal B from shot 1): `JP.prop("sandal", ..., { state: "step" })` at (7520, 4585, 35). The thread tip: `TH.thread([gapOut,
  gapIn], "creep", t, { speed: 0, k })` = a 6 cm tip inside the gap at (7600, 4400 -> 4406, 1.25), wiggling, glint at 38.07.
ACTING: grandma's R hand on the teapot (reachTo the JH table-set teapot handle anchor, ramp 0.4 from u 0.2: Departure 5: no pour); the girl's
  hands in her lap, a smile (calm); the father: no prop, hands on his thighs, head down (nod 8). Blinks.
CAMERA: push F x 1.00 -> 1.05 toward the gap (reframe target = the gap px fixed). LIGHT: lamp pool floorPool under the table (rx 340), bodyLight
  from the bulb on the three; the door paper dark blue-grey (glow 0.2). SOUND: warm koto low 36.60; L09.
NOT: no tea stream, no chopsticks in hands, no writing on bowls. CHECK: the tip in the gap glints and moves; faces outside y 200-640.

SHOT 19  39.40-41.30 s  [p2a]  (L10 at 39.55, G: "Where's her other sandal?"; cut on "sandal" 40.55)
STORY: grandma, kind, asks about the single sandal, nodding at it.
THREAT SIGN: (B) the single sandal on the step with the thread tip waiting in the gap behind it.
WHERE: two framings (cut 40.55).
  (A) 39.40-40.55 V19 = { C: [7545, 4800, 105], yaw: -15.9, pitch: -5.9, F: 1000, cx: 601, cy: 1060 }: grandma's face (600, 1060) k 174
      (calc), stock yaw -16 (yawIn). Her mouth `talk L10` (+ expr talk), head turns toward the genkan (head.yaw +35 over 8 f at uA 0.70)
      and nods (8 deg, 10 f at uA 0.95). Still pose (k > 130).
  (B) 40.55-41.30 view H-GENKAN (the step + the sandal + the door gap, close): the sandal on the step, the tip in the gap (as 18), no people.
LIGHT: lamp warm (A: bodyLight from the bulb side; the bulb is off frame left-top). SOUND: L10.
NOT: grandma's face never under a pool edge. CHECK: (A) mouth on the words, face outside the band; (B) the sandal reads red, the tip glints.

SHOT 20  41.30-44.50 s  [p2a]  (L11 at 41.45, K: "The pretty lady took-" (cut at 43.15); L12 at 43.18, F: "The river took it.")
STORY: the girl brightens and starts to answer; her father's hand closes on her arm and he answers over her.
THREAT SIGN: a single thread lowering from the ceiling between their heads (unseen): CT_N = from (7560, 4790, 262) to hEnd 262 -> 200 over
  u 0.4-3.2 (calc: top (570, 176), end (571, 521) in V20).
BEFORE NEXT BEAT: his last word "it." (44.24) and her frightened look up at him, 0.25 s.
WHERE: V20 = { C: [7665, 4690, 100], yaw: 134.3, pitch: -3.7, F: 900, cx: 539, cy: 1060 }: father face ~(875, 945) k 147, stock yaw -38;
  girl face ~(196, 1077) k 150, stock yaw +37 (calc); the table bottom centre. Kneel held (k > 130: still poses + ONE reach, below).
ACTING: girl: expr "talk" with x.talk("L11", t), smile, head lifted toward grandma (head.yaw -20 off frame right), from 43.15 expr "fear",
  head turns to him (head.yaw toward him over 8 f). Father: his near hand `reachTo(Ad, kneelState, near, () => her upper-arm point (her arm log:
  0.4 of the way shoulder -> elbow), { t0: 1.45, ramp: 0.25, step: false, pose: "hold" })` -> closed at u 1.70 (43.00), held to the cut
  (Departure 7: a reach at k 147; if armcheck pops, reframe V20 x 0.85 and report). His mouth: x.talk("L12", t), expr "stern".
LIGHT: lamp warm, bodyLight from the bulb (behind camera right). SOUND: chopsticks clack 41.70, 42.40; L11, L12.
NOT: no overlap of the two voices (L12 trim 0.40 starts after her cut). CHECK: his hand on her arm (contactcheck gap 0) from 43.00; both mouths.

SHOT 21  44.50-47.50 s  [p2a]  (no line; TWANG 45.60 faint)
STORY: grandma looks at him a long time; beside the lamp a single thread glints, lowering; all three look up: nothing.
THREAT SIGN: the lowering thread (calc in H-WIDE: top (726, 523) -> end (723, 709) at hEnd 200).
BEFORE NEXT BEAT: three faces up at the empty ceiling, 0.4 s.
WHERE: KW.VIEWS["H-WIDE"] (KH view) with JH night 1: father head ~(569, 910) k 70, girl ~(906, 989) k 79, grandma ~(941, 926) k 60, bulb
  (648, 725) (calc). Stock yaws (yawIn): father 111, grandma -55, girl -156. The thread CT_N: hEnd 200 at u 0 (from 20), lowers to 190 by
  u 1.10, pluckAt [45.60]; at u 2.00 it whips up (hEnd -> 262 in 4 f) and is gone.
ACTING: grandma head.yaw toward him (u 0.1-0.5, then holds, a slow blink u 1.2); the father stares at the table. At u 2.06 all three
  look up: head nod -18 over 8 f + expr lookUp, the father first, grandma +3 f, the girl +6 f (kneel held: no A.lookUp clip, which starts
  standing). CHECK: the thread is gone BEFORE the first head reaches -18.
CAMERA: push F 1000 -> 1080 (smooth, about the bulb px). LIGHT: lamp warm, pool under the table. SOUND: TWANG 45.60 faint, the score thins.
NOT: no thread on screen once they look. CHECK: strip 44.6 / 45.6 / 46.4 / 46.5 / 46.6 / 46.9 / 47.4.

SHOT 22  47.50-50.75 s  [p2b]  (L13 at 47.70, N: "The second night, it spoke."; TWANG 49.30 soft (the hook); scrape 48.95-50.70)
STORY: I9: night 2, moonlight: through the 2.5 cm gap of the barred door a silver thread slides in, creeps over the genkan, hooks the other red
  sandal and drags it out through the gap.
THREAT SIGN: the thread, whole shot.
WHERE: two framings (cut 48.90). JH night 2 (KLK th 0.9, pendant 0, glow 0.6, bar 1).
  (A) 47.50-48.90 KW.VIEWS["H-GAP"] (KH: gap at (540, 1072) k 397, calc): the tip slides in under the door: `TH.thread([outside, tip], "creep",
      t, { speed: 22 cm/s in px at the gap k, k: 4 px })`, glints; KH gapSliver "hard" under it, "spill" over.
  (B) 48.90-50.75 view H-GENKAN: the thread creeps across the genkan floor to the step (uB 0-0.40), climbs the riser to the sandal's strap
      (uB 0.40), hooks it (TWANG 49.30, pluck), then retracts: the sandal `state: "drag"` toward the thread's end point (JP drag: slides, drops
      off the step at uB 0.60, across the genkan, tips over the sill and out through the gap at uB 1.65); the thread end = the strap point.
CAMERA: (A) hold; (B) a slow pan following the sandal (cx shifts so the sandal stays x 380-700). LIGHT: moon blue, door glow cold.
SOUND: L13, scrape 48.95-50.70, strings night 47.50. NOT: no hand, no creature in frame; the sandal never passes through the step.
CHECK: (B) the sandal leaves through the gap (not a fade), red until it is out; the line always ends on the strap.

SHOT 23  50.75-54.55 s  [p2b]  (L14 at 50.95, W through the gap: "Tell them you saw me... and I'll let her sleep."; cut 52.45 on "and")
STORY: the father awake on his futon, axe beside him, frozen, staring at the door while her voice comes sweetly through the gap; she offers to
  let his daughter sleep.
THREAT SIGN: (A) the cold spill of the door gap on the tatami (KH gapSliver "spill") in frame, and her voice; (B) the CEILING THREAD hanging
  over the sleeping girl's face (hEnd 150).
WHERE: two framings (cut 52.45).
  (A) 50.75-52.45 view H-FATHER: `futonLie(Ad, t, { pillow: (7470, 4880) px, quilt: "indigo", eyes: "look", lookAt: the door gap px })`,
      the axe `JP.prop("axe", ..., { state: "lying" })` on the tatami at his W side (7405, 4790, 35). No mouth (L14 is off screen).
  (B) 52.45-54.55 view H-FUTONS: the three on their futons: father eyes "look" (door), girl "shut", grandma "shut" -> "open" at uB 1.60;
      the ceiling thread above the girl (CT1 h 150) in frame (if H-FUTONS does not see it: report the px).
ACTING: (A) frozen: breath shallow (x 0.5), no blink for 1.2 s, then one. (B) the girl's breath slow; grandma's eyes open at 54.05.
LIGHT: moon blue (th 0.9), glow 0.6. SOUND: L14 (the mix puts it through the door gap). NOT: no mouth moves on screen.
CHECK: (A) his eyes on the gap px (look); (B) the thread visible, thinner than 5 px, the brightest thin line.
```

```
SHOT 24  54.55-58.10 s  [p2b]  (L15 at 54.85, G: "Something followed you home. You can tell me.")
STORY: grandma sits up in her futon, looking at him: she knows something is wrong and offers him the safe way out.
THREAT SIGN: the ceiling thread hanging over the sleeping girl's face in the foreground (calc: end (439, 647), from the frame top).
BEFORE NEXT BEAT: "me." (58.02) and her eyes still on him, 0.1 s.
WHERE: V24 = { C: [7490, 4930, 95], yaw: -18.4, pitch: -3.4, F: 1150, cx: 641, cy: 1080 }: grandma sitting up, face ~(640, 1080) k 116,
  stock yaw -18; the girl's head on her pillow in the foreground ~(429, 1569) k 243 (asleep, futonLie "side", eyes shut, quilt pink);
  the father off frame left (behind the camera side). Grandma: `futonLie(Agr, t, { pillow: (7730, 4880) px, quilt: "rust", eyes: "open",
  sitUp: 0.20 })` (sits up in 14 f, the quilt slides to her lap), then head.yaw toward him (screen left, -35 over 8 f at u 0.80).
ACTING: grandma expr { state: "talk", talk: x.talk("L15", t) } on the words, "fear" between (worried, gentle); one blink in the 0.5 s gap.
  The girl: breath. Ceiling thread CT1 hEnd 150, sway, no pluck.
LIGHT: moon blue (th 0.9), glow 0.6; nothing on grandma's face but the moon side light. SOUND: futon rustle 54.75 (her sit-up), L15.
NOT: the thread never touches the girl. CHECK: sitUp hips stay on the futon (contactcheck), grandma's face outside y 200-640, mouth on words.

SHOT 25  58.10-59.70 s  [p2b]  (no line; woodblock tick 58.70)
STORY: he shuts his eyes and says nothing; he sits against the wall, the axe across his knees, guarding.
THREAT SIGN: the door gap's cold sliver + the thread tip waiting in it (calc gap (999, 1105)).
BEFORE NEXT BEAT: eyes shut + the tick, 0.4 s.
WHERE: V25 = { C: [7470, 5010, 100], yaw: -99.7, pitch: 0, F: 850, cx: 660, cy: 960 }: father at wallSit (7330, 4790), head ~(352, 924) k 91,
  stock yaw 61 (calc); axe across his knees ~(471, 1033); the gap at the right ~(999, 1105). `futonLie(Ad, t, { wallSit: true, eyes: "open"
  -> "shut" at u 0.55 })` with the axe on his knees through the move's holdProp (JP axe "lying" on knees / held by the R hand, header).
  Departure 6: he moved from the futon to the wall on the cut 24 -> 25 (no proven get-up). His empty futon (quilt "empty") in the foreground.
  The gap: KH gapSliver at the door + the waiting thread tip (as 18, moon-lit).
ACTING: breath, head bows 6 deg after the eyes shut. CAMERA: push F x 1.00 -> 1.04. LIGHT: moon blue. SOUND: woodblock tick 58.70.
CHECK: the axe on his knees every frame (contactcheck), his back on the wall (no gap > 4 px).

SHOT 26  59.70-61.30 s  [p2c]  (no line; low strings creep 59.70)
STORY: night 3, lamp low: his head has dropped onto the axe, asleep; the girl lies between him and grandma.
THREAT SIGN: the ceiling thread over the girl, glinting (calc CT top ~(677, 706) -> end h 180 ~(669, 926)).
BEFORE NEXT BEAT: the thread end lowered 10 cm (h 180 -> 170) and one glint, 0.3 s.
WHERE: V26 = { C: [7540, 5290, 175], yaw: -90, pitch: 14.9, F: 900, cx: 540, cy: 1151 } (calc at F 900: girl pillow ~(663, 1176) k 52,
  grandma pillow ~(931, 1171) k 52, father's head at the wall ~(191, 1050) k 46, bulb ~(630, 853), gap ~(599, 1094)). JH night 3: pendant 0.35,
  KLK th 0.6, futons 1, quilts { F: "empty", K: "on", G: "on" }, boards 0. Father: futonLie wallSit + doze (head down on the axe from u 0:
  doze started before the cut); girl + grandma futonLie "above", eyes shut.
ACTING: breath (slow), the girl's lids still. The ceiling thread hEnd 180 -> 170 over the shot, pluck-free, a glint sliding down it.
CAMERA: push F 900 -> 960. LIGHT: lamp low (pool rx 260 at a .20), shadows long; floorPool under the futons.
SOUND: low strings creep 59.70. CHECK: three people + the thread read at phone size; the thread the brightest thin line.

SHOT 27  61.30-64.10 s  [p2c]  (L16 at 61.45, K: "Papa... there's a lady on the ceiling.")
STORY: the girl's eyes open; she looks straight up and whispers to her father.
THREAT SIGN: the ceiling thread hanging toward her face from the top of frame (calc end h 150 ~(540, 573)).
BEFORE NEXT BEAT: "ceiling" (63.95-64.18) with her eyes fixed up, 0.1 s.
WHERE: V27 = { C: [7330, 4420, 255], yaw: 59, pitch: 21.2, F: 3300, cx: 538, cy: 1148 } (from the ceiling corner, where she hangs: the plant
  for 39): the girl's face (540, 1150) k 149 (calc), futonLie "above", quilt pink to her chin. Eyes "shut" -> "open" at u 0.10, then expr
  { state: "fear", up: 1, talk: x.talk("L16", t) } (eyes up, iris visible, mouth on the words). Still pose (k 149: no limb clip).
ACTING: breath held after "Papa" (u 0.6-1.3), a swallow (nod 3 deg). CAMERA: push F x 1.00 -> 1.05 about her face. LIGHT: lamp low; her face
  lit from the lamp side (bodyLight a .25); the thread catches the lamp.
SOUND: L16. NOT: no blink while she looks up. CHECK: face outside y 200-640; mouth on words; facecheck 0.

SHOT 28  64.10-66.10 s  [p2c]  (no line; TWANG 64.15 full + biwa sting)
STORY: I10: straight up from her pillow: on the dark ceiling the woman's pale face upside down, smiling, black eyes, her hair hanging toward us,
  and round her eight long banded legs spread across the whole ceiling.
THREAT SIGN: the creature, whole.
BEFORE NEXT BEAT: all 8 legs open (by u 0.55) and one leg re-plant, 0.4 s.
WHERE: view H-UP (JH: boards 1, pendant 0.35). TARGET key-I10: ceiling planks fill the frame; abdomen top centre (~540, 205, ~360 wide);
  the upside-down face ~(540, 575) (the creature's own numbers win); hair 8 locks toward the frame bottom to ~y 1080; legs reach both frame
  edges; the bulb low centre (H2: y 1300-1450), its cord to the top edge >= 1.2 hh from her face on screen; the girl's face at the bottom edge.
  The creature: `JL.joroCeiling(t, { x, y: JH.anchors("H-UP").ceilingFace px (body centre per the F2 header), k: ~130, open: 0 -> 1 on the
  TWANG (twangAt: 64.15; pairs unfold 8 f, 2 f apart), cordX: the cord's screen x })`, face held + black (director: the black eyes plant the
  reveal). The girl: drawStock(girl, pose { yaw 0, head.nod -18, expr { state: "fear", up: 1 } }) placed so her face centre lands at
  (540, 1800) k 240 (eyes + fringe above the frame bottom), the pink quilt edge across the bottom 60 px.
ORDER: S.back (ceiling boards) -> creature back -> body -> front -> face -> S.mid (lamp + cord) -> girl -> S.front -> light -> grade.
CAMERA: hold + shake 5 px for 4 f at the TWANG. LIGHT: lamp low from below; the creature lit from below (lamp side); legs' edge line on the boards.
SOUND: TWANG 64.15, biwa sting 64.15. NOT: the cord never over her face; no eye slant. CHECK: strip 64.1 / 64.2 / 64.3 / 64.45 / 64.7 / 65.5 /
  66.0: legs unfold pair by pair; leg width >= 16 px with the edge line; face held (no blink).

SHOT 29  66.10-66.75 s  [p2c]  (no line; lamp_out 66.20; scream 66.30; drag 66.40)
STORY: the lamp goes out. Black; a scream; something dragged over the tatami.
THREAT SIGN: the creature's two eye glints in the black until u 0.45.
WHERE: H-UP continued (same rig as 28, its legs still): the lamp `pendant = 0.35 * KH.pendantFade(t, 66.10)` (out by 66.43); from u 0.33 the frame
  is near black: KLK th 1, the whole frame under a KLK ink rect at .94, then the two eye glints drawn again on top at the creature's eye points
  (JL.joroCeiling(...).face / eye points, contract; #8fa6c8, r 0.012 hh, the F2 glint); glints gone at u 0.45. The girl's face at the bottom: expr scream from u 0.20 (barely visible as the lamp dies).
SOUND: lamp out 66.20, scream 66.30 (the girl), tatami drag from 66.40. NOT: no picture of the grab (it happens in the dark).
CHECK: near black from 66.43 (mean luminance < 6 %) except the glints; no caption.
```
