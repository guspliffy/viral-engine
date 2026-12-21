# The Lusca: shot spec PART 1 (rules for every shot + framing px + shots 1-13, 0.00-30.40 s at 1x) for the slice builders (H1, 21 Dec 2026)

Slices: p1a = 1-2, p1b = 3-6, p1c = 8, 10, p1d = 9, 11, 12, p2d = 7, 13 (+ 22, 23 in part 2). Sources: STORY.md v2 (LOCKED, the law), timing.json, design/DESIGN.md,
briefs/COMMON.md, the usage headers of the libs. If something is missing or two lines disagree: STOP and ask. Never pick a look, pose, camera or beat.

## Rules for every shot (read once; parts 2 and 3 point here)

**Times.** All times are 1x board seconds t (posted = t / 1.08); `u = t - x.t0` is shot-local; f = frames at 30 fps. A framing (A, B) switches on `x.fr`; `x.p` = its progress.
Lines, words, breath, boat pose, mood, wet, oar phase, lantern: from the kit (`x.word`, `x.breath`, `x.pose`, `x.wet`, `x.row`, `x.lantern`), never typed. Beat times below
are board times.

**Camera.** Every framing is a row of `timing.frames`; the kit hands it over as `x.view`: `const S = sea(x.view.base, t, x.view.o), cam = S.cam`. Every framing pushes or drifts (`to`):
do not add a second move. The key px in the table below are measured at p = 0 with the plan lib of 21 Dec (calc); re-measure, tune the `over` at most 10 % and report the new number
(the number then goes into timing.json by the director, not into your slice). Camera shake only where a shot says so: `shake(a) = [a sin(41 t), a sin(53 t + 1)]` px on the whole group.

**Placing.** A person on the boat: seat point `q = cam.project(boatPoint([X, Y, Z], x.pose))`, k = 25.5 * q.s. In the shallows: feet at `cam.project([x, y, sandH(x, y)])`. Head centre
over the seat: boy 2.2 hh, Papa 2.95 hh; over the feet: standing boy 4.5, Papa 6.2; kneeling boy 3.3, Papa 4.5. Marks in the boat (X to the bow, Y to starboard, Z up):
  shots 1-6: PAPA at X 45 (sits low on the boards by his net, Z -4, his legs are hidden), THE BOY kneels at X 95 against the south gunwale (Z 10), chin on it.
  shots 8-12: PAPA on the middle thwart (10, 0, 24) FACING THE STERN, rowing; THE BOY on the stern thwart (-110, 0, 24) facing him. Shots 14-20: BOTH on the middle thwart, facing the
  stern and the camera: PAPA (10, -27, 24), THE BOY (10, 27, 24). Shallows: STAND (840, 0), WADE (980, -60), HOLD (1080, -60) = Papa's held foot.
**Who is where on the screen** (never flips inside a chain): 1-5 Papa left, boy right, bow and lantern right. 14-19 Papa left, boy right. 26-31 boy LEFT, Papa RIGHT, the hole behind them. 33B-37 the
boy faces LEFT, the hole is to the left.

**The rope.** `between(papa, "L", boy, "R", ...)` in every picture with both until 71.40, colour E.rope, always 0.075 k thick, always clear of both faces (`avoid` = the two faceBoxes); state per time in
`sets.rope`. HIS (the boy's) RIGHT wrist, PAPA'S LEFT. Both wrist loops are drawn whenever a wrist is in frame, also when the other person is off screen (the line then leaves the frame toward him).
After 71.40: a 4 cm frayed stub on the boy's right loop to the last frame.

**People.** `boy = preset("boy-fisher", { owner: "boy" })`, `papa = preset("papa-fisher", { owner: "papa" })`, drawLayered, `wet: x.wet`, always through `live(person, f, { seed })` built ONCE outside
draw (seed boy 7, Papa 3), except: rowSeat (not wrapped), clawSand (never), stiffSit (amount .15, idle 0), a chop / a leap (amount .4). Moves only from boat-moves.mjs, stock ACTIONS and hold.mjs. Expressions
by their stock state name; `look` moves before the head (6 f). A yaw never jumps more than 15 deg a frame without a cut. Natural faces, never a caricature; no tears drawn as streams (one wet edge).
**Mouths.** Speaking: `expr { state: "talk" | the shot's state, talk: x.talk(id, t) }`. Papa L03 (5), L06 (10), L08 (11B), L10 (14A, 15), L11 (17), L12 (20), L14 (27A), L16 (29B). The boy L02 (3), L07 (11A), L09 (12B),
L13 (24), L15 (28), L17 (30), L18 (36). Narrator L01, L04, L05 moves no mouth. The Lusca makes no voice, only the breath.

**Layer order** (whole frame, one svg, all clip ids through LU.uid()): S.back, S.water (far part), boat.back, boat.inside, net / bucket / fish, creature `back` layers, rope back, people, rope front, creature layers
over people (feel), rim `back`, boat.front, rim `front`, S.mid / bubbles / S.front as the sea header says, spray, S.light, bodyLight, LU.grade(), LU.vignette(), LU.grain(Math.round(t * 30)). A body or hull in water always goes through
`S`-side `cut(...)` (dark wet band, reflection, refracted part); things under clear water through `under(...)`.

**The Lusca.** Only K1's exports (`import * as K from "folklore/cast/lusca.mjs"`; its times are SHOT seconds: pass u, not t). Every hand: one thumb, four fingers. Grips in two layers (`back`, `front`). **No Lusca hand ever touches the boy**: at least 0.35 hh of clear picture between any of its fingers and his skin or clothes, in
every frame, also in passing. It may touch wood, net, bucket, fish, Papa, the rope. Arms always come from below or outside the frame, their roots are never seen (black hole, frame edge, water, hull).

**Light.** Lantern E.lantern: `lantern(at, t, { level: x.lantern })`, a warm `bodyLight` on the side facing it (a .3 x level, col E.lantRim), moon rim E.moonRim on the other side, `floorPool` never over a face. Mean luminance 25-40 % to 8.6 s, >= 22 % later (22-23 and 7
may go to 14 %). Colours only LU.M / LU.E.
**Captions** y 200-640: while a line plays every speaking or acting face centre is below y 640; report faces with `x.face(cx, cy, r)`. **Phone sizes:** an acting hand >= 150 px, key line >= 6 px.
**Checks per slice** (once, at the end): limbgate, armcheck + legcheck `--every 0.1`, handcheck, contactcheck, facecheck, slicecheck; an 8 fps strip per shot (JPG, long edge <= 1200); svg < 700 KB a frame. A fallback named in a shot
is used the moment its gate fails (no second try), and reported.

## Framing px at p = 0 (calc; `f` = face centre, k = px per hh there)

| name (base) | key px |
|---|---|
| SPLIT (1, 37) | s 5.6: k 143, x = -7 + X * 5.6, waterline y 980: boy x 525, Papa x 245, lantern x 990; gunwale top at the boy y ~722; hole mouth centre (540, 1660) rx 440 ry 105 |
| F-FINGERS (LINE) | his hand on the water (577, 1411) k 264; gunwale (517, 869); chin (520, 804), f ~(520, 700) |
| F-BOYSIDE (BOAT-S) | boy k 237 f (567, 869), gunwale (533, 1056); Papa behind k 182 f (327, 832); water in front from y 1300 |
| F-SWELL (BOAT-S) | Papa k 176 f (367, 797); boy k 204 f (739, 840); gunwale y ~1031; open water y 1250-1900 |
| F-PAPANET (BOAT-A) | Papa k 224 f (479, 939); net from (553, 1862); boy behind k 169 f (723, 943); lantern (373, 540); bow (366, 913) |
| F-TILT (BOAT-S, pitch 24) | Papa k 138 f (241, 885); boy k 139 f (617, 1216); stem (1113, 1380), lantern (1184, 967) comes in at the right with the drift; bow floor (871, 1640) |
| F-SLIDE (BOAT-S, pitch 24) | boy k 193 f (536, 1242); stem (1143, 1422); Papa's seat (-29, 1188): only his arm comes in from the left |
| F-CHOP (BOAT-S, pitch 16) | cleat (772, 1198) k 323; stem (875, 1197); near gunwale at X 150 (223, 1413) k 405 |
| F-DRAG (UNDER) | cleat (542, 590) k 118; hand at the start (540, 912) k 124; the deep straight below |
| F-OARS (BOAT-A) | Papa k 155 f (539, 771), oarlocks (980, 1078) and (195, 1031); boy from behind k 281 head (244, 1081); lantern (685, 579); rim line y ~842 |
| HIGH | black disc x 99-981 centre (540, 1000); boat at x 60: (578, 1000), 250 px long, bow right |
| F-HUNGRY (BOAT-B) | boy k 209 f (533, 717), feet (~600, 1500), floor (654, 1513); transom (329, 962) |
| F-ROWRIM (BOAT-A) | Papa k 153 f (512, 763); boy from behind k 261 head (193, 977); floor (370, 1576); pale rim line y ~1025 left and right of the bow; lantern (684, 605) |
| F-PAPA (BOAT-A) | Papa k 232 f (519, 870); near oarlock (1172, 1328); lantern (696, 699); rim (751, 1176) |
| F-PAPAOVER (BOAT-A) | Papa k 171 f (621, 871); boy from behind k 348 head (1027, 1212) cut by the right edge; lantern (454, 690); rim (394, 1150) |
| F-BOY (BOAT-B) | boy k 247 f (539, 871); transom (243, 1089); the hole's far edge y ~960 |
| F-LOOKAWAY (BOAT-A) | Papa k 177 f (429, 851); boy from behind k 347 head (8, 1159) cut by the left edge; lantern (611, 674) |
| F-EDGE (BOAT-A) | bow (541, 1001) k 120, lantern (554, 641); Papa k 235 at the right (740, 1689) f (739, 996); rim line behind the bow, y ~1020-1240 |
| F-FOREST (UNDER) | keel y ~680, X -120..120 = x 40..970; bow (1212, 448); hull bottom y 460-690, k 100 |

## Shots 1-13

```
SHOT 1  0.00-1.90  [p1a]  SPLIT  (L01 at 0.20, N: "The Lusca doesn't bite." 0.20-1.57; "It just never" from 1.93)
STORY: frame 0 = I1: a boy trails his fingers in the night sea; a crowd of far too long arms with pale hands rises to them out of a black hole. He does not know.
THREAT SIGN: the whole crowd from f 0. BEFORE THE CUT: the nearest palm open, 60 px under his fingers, 0.3 s.
WHERE: boat drawn side-on (S3 SPLIT), bow right. THE BOY at X 95: leanOver yaw +35 (faces right, near hand = his RIGHT = screen left), edge = boat.at gunNear(95) (525, 722), chin on the folded left arm, f ~(550, 700); `hand(t)` = (548 + 10 sin(2.1 t), 1000):
  wrist at the waterline, fingertips under it. PAPA at X 45: his BACK to us (yaw 160), low on the boards (seat px (245, 1002), legs behind the hull), f ~(245, 600) turned away, bent 20 deg over the net; both hands (reachTo) on its edge at (110, 690) and (170, 730), pulling 30 px
  toward him and back, T 1.2 s. netHeap over the left end x 0-190, y 640-740; bucket between boy and bow at x ~760. Lantern (990, ~230-300).
  Rope: from Papa's left wrist (screen left hand) down in front of his hip, along the gunwale, to the boy's right wrist: `between`, 25 cm sag, resting on the gunwale edge at y ~725.
THE LUSCA: K.crowd(13, 41, null, t, { tip: the boy's real fingertip point (function of t, at ~(552, 1010)), heroK 172, gap: t => 96 easing to 60 px by 1.6 s, rise 1 }): the hero palm up under his fingers, the rest is K1's tuned layout against key-I1. Roots lost in the black of
  (540, 1660). NO eye.
ACTING: f 0-9 the hero is already moving up toward him (gap closes 36 px), its fingers ripple open, all arms sway; the boy's eyes follow his own fingers (look down), expr wonder .3, blink 1.15; a small smile. He never looks at the hands.
BREATH: out; bubbles from f 0 (12-15 lumps between the arms, up to the surface); the surface rises (boat, people, rope with it).
CAMERA: x.wrap scale 1 -> 1.05 about (540, 980). SOUND: the sigh from 0.0, low strings + one goatskin drum.
REF: key-I1.jpg as corrected (DESIGN 6): waterline y 980, no eye, only his fingertips under water, no ring under the surface.
NOT: no second boat length shown (the stern runs out at the left edge); nothing over the boy's face; the hero hand never closer than 60 px to his skin.
CHECK: f 0 / 6 / 12 / 30 / 56: motion visible f 0 -> f 9 at phone size; mean luminance 25-40 %; readable in 1 s at 360 px wide.

SHOT 2  1.90-3.70  [p1a]  F-FINGERS (LINE)  (L01: "It just never" 1.93-2.75, "lets go." 2.76-3.40)
STORY: pale fingertips come up beside his small ones; a fish jumps, he snatches his hand back; they close on nothing.
THREAT SIGN: the palm under the clear water from f 0. BEFORE THE CUT: the closed pale hand, dripping, 0.35 s, then sinking.
WHERE: the boy leanOver yaw +35 at X 95 (f ~(520, 700) calc: keep >= 660), near hand on the water at (577, 1411). The Lusca hand k 270 from below left, arm down out of the frame, palm up (state reach); at 1.90 its fingertips under the surface at (690, 1500), via under(); at 2.25-2.45
  the tips break the surface at (690, 1430), >= 95 px (0.35 hh) from his fingers (surface rings there).
ACTING: 1.90-2.45 his fingers drift 14 px toward the pale ones, eyes on the lantern's reflection, not on them. 2.45 a silver fish jumps out at (880, 1330), arc 260 px high to (985, 1400), back in at 2.95; 2.50 his eyes and head go to the fish; 2.72 `snatch` (5 f): the hand up over the
  gunwale, small gasp (expr look -> wonder), then a grin at the fish. 3.00-3.12 `snapAt` closes the pale hand on the empty spot (577, 1405) with the word "go"; 3.30-3.70 it sinks 90 px, fingers still shut, a ring runs out.
ROPE: from his wrist loop up-left out of the frame (Papa is off screen left); it jerks up with the snatch and drips.
BREATH: high water, bubbles 6-8 small near the hands. SOUND: fish 2.45, hand 3.12. LIGHT: lantern from the right, warm glints on the water, the hands pale-cold.
NOT: he never sees the hand (his head is turned to the fish before it closes). CHECK: 8 fps strip 2.4-3.3: gap >= 90 px until his hand is out; they close on empty air / water.
FALLBACK: if the snatch arm fails its gate, cut the hand's way short: it leaves the water straight up behind the gunwale line in 5 f.

SHOT 3  3.70-6.60  [p1b]  A F-BOYSIDE 3.70-5.10, B F-SWELL 5.10-6.60  (L02 at 3.75, the boy: "Papa..." 3.75-4.15, "the sea is breathing." 5.15-6.55)
STORY: big bubbles roll up round the boat; the whole sea swells and lifts them; the boy feels it breathe.
THREAT SIGN: the bubbles and the rising dome. BEFORE THE CUT: (B) the boat at its highest, the boy's face to Papa, "breathing" said.
WHERE: the boy as in 2, leanOver after the snatch (sitUp: false: chin 0.25 hh over the gunwale, the right hand on its edge); Papa behind left at X 45 with his back to us, pulling the net (as 1).
A ACTING: the boy looks down at the water; 3.75 "Papa..." (talk, expr wonder) without turning his head; bubbles k 20-90 px roll up in front of the gunwale, 10-14 at a time, the light of the lantern in them; his eyes follow one up and burst (4.6).
B ACTING: at 5.10 the surface is LOW again and rises through the whole framing (x.breath starts anew on this cut); boat, people and horizon go up against each other; hull band and water dome: bubbles 30-60, all sizes, along the hull; the boy turns his head left to Papa (yaw -20, 5.10-5.40), says the line, his free hand
  rises and sinks with the water (palm down, 0.3 hh). Papa keeps pulling, one pull, then slower.
ROPE: slack along the gunwale between them, clear of both faces. LIGHT: lantern warm from the right (off screen in A), moon milk on the dome. SOUND: the sigh swells at 5.1; strings hold.
NOT: no hand of the Lusca in this shot. CHECK: B: the boat's gunwale rises >= 60 px on the screen between 5.2 and 6.5 while the horizon stays (if the camera rides with the boat, the horizon must sink by it).

SHOT 4  6.60-7.60  [p1b]  F-PAPANET (BOAT-A)  (no line)
STORY: Papa, pulling the net, stops dead. He knows.
BEFORE THE CUT: his face frozen, eyes to the bow (the anchor rope), 0.45 s; not a bubble left.
WHERE: Papa k 224 facing us (yaw 30 toward the right), low on the boards at X 45, both hands on the net (reachTo (470, 1330) and (610, 1350)); the boy small behind right (k 169), still looking at the water; lantern + bow behind left. The spare anchor line runs from the cleat over the bow: slack.
ACTING: one pull 6.60-6.80 (hands 0.3 hh up); 6.90 the bubbles stop (x.breath) and with them his hands: everything of him stops within 4 f; 7.00 eyes wide (expr fear .7), 7.10 eyes to his right (screen left, the bow), head 12 deg after them 7.15-7.35; breath held. Water dripping from the net is the only movement but the flat sea's shimmer.
ROPE: from his left wrist (screen right) back to the boy. CAMERA: push. SOUND: everything out at 6.60, three drips.
NOT: no second pull, no word. CHECK: the freeze is seen (strip 6.8-7.2).

SHOT 5  7.60-9.50  [p1b]  A F-TILT 7.60-8.70, B F-SLIDE 8.70-9.50  (L03 at 8.00, Papa: "The anchor!" 8.00-8.53)
STORY: the water DROPS, the anchor rope snaps tight, the bow is dragged under right beside the boy; everything slides; he tumbles toward the water.
BEFORE THE CUT: (B) his feet and hips in the black foam at the bow, his right arm stretched up the rope.
A WHERE: side view, bow right. Papa X 45, k 138: at 7.70 thrown back, his right hand grabs the middle thwart, the left arm flies out with the rope; now facing RIGHT (yaw 40), f (241, 885). The boy at X 95 -> 130.
A ACTING: 7.70-8.03 the surface drops (x.breath), pitch 0 -> 27 -> 24 (x.pose); anchorLine from slack to `taut` at 7.75 (from the cleat steep down to the right, shaking 4 px); foam over the bow from 7.90; bucket tips and slides (7.85), the 6 fish slide with the tilt to the bow, two go over; the boy is torn off the gunwale
  backwards: sits down hard on the boards (8.05) and slides feet first from X 95 to X 130 by 8.70 (stock sit pose, trunk 25 deg back, arms up and out, expr fear, seat point follows boatPoint([X(t), 10, -2])). Papa "The anchor!" (expr shout).
  Shake 8 px 7.75-8.15. The near gunwale hides both below the hips.
B ACTING: closer: the boy slides X 130 -> 150, water up to his waist at 9.10 (foam front over him, spray), looks up left to Papa; his RIGHT arm goes up the rope (reachTo toward (150, 1010)); Papa's left forearm + fist with the rope loop come in from the left edge at y ~1050, reaching (at 9.2-9.5). The rope between: nearly straight.
CONTACT: seat on the boards = boatPoint every frame; nothing of him over the near gunwale line. LIGHT: threat mood comes in; the lantern swings (follow) over the bow and dips .7.
NOT: he does not go over the side; no Lusca hand seen. FALLBACK: if the slide fails legcheck, foam covers the legs from 8.2 on.

SHOT 6  9.50-11.10  [p1b]  F-CHOP (BOAT-S), hand insert  (L04 at 9.55, N: "When it breathes in," 9.55-10.45)
STORY: the rope between their wrists snaps tight: Papa holds the boy by it and hacks through the anchor rope.
LAYOUT (px, simplest reading, three things only): (1) the ANCHOR ROPE: from the cleat (772, 1198) a straight taut line down right to (1010, 1900), 34 px thick, shaking 5 px. (2) PAPA'S RIGHT FIST with the knife from the top right: forearm + rolled sleeve enter at (880, 380), fist at rest (800, 840), blade 230 px pointing down left.
  (3) THE HOLD: Papa's LEFT fist with the wrist loop enters from the top left, forearm from (250, 330), fist at (330, 800); from its loop the rope goes taut down to the BOY'S RIGHT hand: his loop + small open hand + sleeve at (215, 1330), rising from behind the near gunwale; foam runs over the gunwale line there.
  Both people = the stock drawn at k ~330, everything else outside the frame (their heads are above the top edge / below the gunwale). Background: wet bow planks, stem, black water, foam.
ACTING: 9.55 the rope snaps tight: both fists jerk 26 px toward each other's pull, then hold with a 2 px tremble. Chops at 9.95, 10.40, 10.85: fist up 170 px in 6 f, down in 3 f to the rope at (800, 1255); after chop 1 a notch, chop 2 half through (strands), chop 3 it PARTS: the lower end whips down out of the frame in 4 f, the short end springs up,
  the bow comes up (x.pose 15 -> 2 by 11.05), foam falls off. The boy's fingers close round the rope at 10.2.
SOUND: rope snap 9.55, three chops on the drum. NOT: the blade never crosses either hand or the rope between them. No blood.
CHECK: which rope is which is clear on a still: the anchor rope goes down right, theirs goes down left. FALLBACK: chop as a straight 3-pose jump (up, half, down) with a 1-frame blade smear.

SHOT 7  11.10-13.00  [p2d]  F-DRAG (UNDER)  (L04: "whatever it's holding goes down." 11.18-12.65)
STORY: under water: the rope shoots down into the black, a pale hand wrapped round it.
BEFORE THE CUT: the hand gone into the black, the loose rope end following it, 0.2 s of empty rays.
WHERE: the bow's underside at the top (y 400-620), the cut stub at the cleat. The Lusca's hand k 124 round the rope (K.ropeGrip, view "palm", then K.dragOff from 11.35: thumb up, four fingers, `back` + rope + `front`) at (540, 912); its arm comes straight up from below, S-curved, k 124 at the wrist and wider down; the rope above the hand hangs up to (560, 640), cut end frayed (cutEnd); below the hand
  it runs along the arm to a small iron anchor (dark, 150 px) hanging from the fist by 1.2 hh of rope.
ACTING: 11.10-11.35 the hand holds still, one squeeze of the fingers (this is the read); 11.35 it goes: dragOff: straight down, y 912 -> 2050, eased in, k 124 -> 60, gone at 12.45; the rope whips after it in three soft loops, last end gone 12.60 on the gulp. Bubble trails, silt streaks all pointed down; the hull rocks (x.pose).
CAMERA: F-DRAG drifts down after it (`to`). LIGHT: threat -> deep; 4 rays from the surface; the lantern's warm wobble at the top right. SOUND: water boxed; the glup on "down" 12.35-12.60.
NOT: no eye, no second arm nearer than k 40 (two dull shapes in the black at most). CHECK: thumb + four fingers readable at 11.1-11.35.

SHOT 8  13.00-15.80  [p1c]  A F-OARS 13.00-14.10, B HIGH 14.10-15.80  (L05 at 13.35, N: "In the Bahamas," 13.35-14.08, "nobody fishes the blue holes at night." 14.28-16.08)
STORY: Papa rows for their lives; from above: a tiny boat in a perfectly round black hole. It looks like an eye. Something turns in it.
A WHERE: over the stern: the boy from behind on the stern thwart (yaw 180, back of his head low left (244, 1081)), wet to the waist, hugging himself; Papa on the middle thwart facing us (yaw 25), oars out at both locks. Rope from the boy's right wrist (screen right of him) to Papa's left (screen right).
A ACTING: 13.00-13.10 his hands land on the grips; from 13.10 rowSeat(row from 13.10, effort 1, T 40 f), first pull the hardest: the bow lifts 2 deg, water flies from the blades. Papa's eyes past the boy, into the black behind them (= at us).
B HIGH: the boat (S3 HIGH, k 17, people as two small shapes, the lantern a warm dot) rows right from x 60 to x 130 with two oar rings a stroke; holeShadow(t) inside the black disc turns toward the boat, its nearest arm reaches to 120 px behind the stern. A thin glint ring at the disc's edge from the last breath, dying. Sand ring pale, the sea milky.
CAMERA: scale 1 -> 1.06. SOUND: oars; drum as a heartbeat; caption at y 420 lies on pale sea above the disc.
NOT: short (1.7 s): no detail that needs reading but eye + boat + shadow. CHECK: "an eye" on a 360 px still.

SHOT 9  15.80-18.50  [p1d]  A F-HUNGRY 15.80-17.60, B F-ROWRIM 17.60-18.50  (L05: "But they were hungry." 16.62-17.52)
STORY: why they were there: a handful of fish. And the edge of the hole is close.
A WHERE: the boy on the stern thwart, facing us (yaw 30 to the right), k 209, bare feet on the boards, arms round his belly (lap hands), shirt wet; behind him the transom, black water, the moon road. On the floor round his feet: FOUR small fish are left of the six (two went over the bow in 5), thin ones; bucket on its side at (300, 1560).
A ACTING: with every stroke of x.row the fish slide 60 px toward us and back past his toes; he pulls one foot up (16.4), looks at the fish (16.6), swallows; then his eyes go up to Papa (17.2, toward the right, over the camera). Rope from his right wrist (screen left) out of the frame at the bottom right.
B WHERE: over his shoulder: Papa rowing hard, k 153; behind the bow the black ends in a pale line, close: sand glowing under clear water left and right of the bow. ACTING: rowSeat goes on in phase; the rim line comes 14 px nearer with each pull.
LIGHT: lantern + moon half and half. SOUND: oars, wet slide of fish. CHECK: phase of the stroke runs on over the cut (x.row).

SHOT 10  18.50-22.90  [p1c]  A F-PAPA 18.50-20.80, B F-PAPAOVER 20.80-22.90  (L06 at 18.70, Papa: "The first breath takes your anchor." 18.70-20.60, "The second takes your boat." 21.40-22.83)
STORY: he tells the rule while he rows, out of breath: first the anchor, then the boat.
A WHERE: Papa close, k 232, yaw 20, rowSeat; the head stays level, the trunk swings; the oar grips at the frame's lower edge (y 1350-1450). His eyes: past us at the black water; on "anchor" (20.2) they flick to the cut line at the bow and back.
B WHERE: over the boy's right shoulder (his head + shoulder dark at the right edge, k 348, back view), Papa k 171. On "your boat" (22.2) Papa looks at the planks between his feet, then at the boy, first time (22.6). The boy's head does not move but for the swing of the boat.
ACTING: talk over the rowing: mouth open on the pull, the words on the return as the voice has them (x.talk drives; add expr effort .5: brows down). Sweat / sea on his brow: two highlights. ROPE: B: from the boy's wrist (bottom right) across to Papa's left, dipping into the frame's lower third.
SOUND: strokes on the beat. NOT: no gesture (his hands are on the oars). CHECK: B is a clearly other picture than A (size + side); hands on the grips in every frame (contactcheck).

SHOT 11  22.90-26.30  [p1d]  A F-BOY 22.90-24.20, B F-LOOKAWAY 24.20-26.30  (L07 at 23.05, the boy: "And the third?" 23.05-24.05; L08 at 24.40, Papa: "Nobody ever came home to tell us." 24.40-26.13)
STORY: what does the third breath take? Nobody ever came home to tell. Papa cannot look at him.
A: the boy close, k 247, facing us (yaw 25 right), eyes up to Papa over the camera's right; asks it small, chin down after "third?" (24.05), eyes stay up. Wet curls, the lantern warm on his whole face from the front (it hangs behind the camera), the moon cold on his hair from behind.
B: Papa k 177 rowing slower (effort .5), the boy's dark head at the left edge. At 24.30 Papa turns his face AWAY from the boy (head yaw 25 -> 48, to the right, down at the oar blade) and says the line to the water; 26.13 jaw shut, one swallow; he never looks at him. The boy's head sinks 0.1 hh at 25.9.
SOUND: music thins out, gone at 26.10. NOT: no comfort in his face, no tears. CHECK: B: his eyes are on the oar, not on the boy, in every frame.

SHOT 12  26.30-28.30  [p1d]  A F-EDGE 26.30-27.00, B F-BOY 27.00-28.30  (L09 at 27.05, the boy: "Papa, why aren't we moving?" 27.05-28.18)
STORY: the oars beat, but the pale edge does not come closer.
A: Papa cut at the right, a full hard stroke; over the bow the pale rim line 70 cm ahead; the water slides past the hull toward the stern with each pull and back again: the rim line stays on the same px (x does not grow: x.pose). One look of 0.7 s.
B: the boy (as 11A): eyes ahead over us (up right) at the edge, then down at the water beside the boat (27.55), says the line; at 28.00 the lantern light on him stops swinging: the boat has gone dead still (bob .3).
SOUND: only the oars, loud. CHECK: A: the rim must not move relative to the bow; oar blades do throw water.

SHOT 13  28.30-30.40  [p2d]  F-FOREST (UNDER)  (no line)
STORY: I4: below the boat stands a whole forest of arms, hands flat on the hull, holding it still.
BEFORE THE CUT: the whole forest in the light, two more hands arriving, 0.5 s.
WHERE: the hull from below across the frame (y 460-690), both oar blades dipping at x ~150 and x ~930. K.forest(line = 8 points along the keel band y 640-690, x 30-1060; k 112, n 8, times: six already on, two at 29.3 and 29.7 as shot seconds; drawn AFTER the hull): 8 arms, `flat` (wrist bent back 60 deg), palms on the planks, fingers spread; arms straight down like trunks, slightly leaning, roots lost in the black below y 1500;
  behind them 5-6 flat dark arms.
ACTING: 28.30-28.60 the oars beat (two blade strokes, dull foam) and the boat does not move; fingers press one after the other (index to little, 8 f); 29.3 and 29.7 two new hands come up from the dark and lay themselves on the hull at x 330 and x 760 (12 f, soft 2 f squash, silt puffs). Slow sway of all arms together (T 4 s).
CAMERA: push + tilt down (`to`): at the end the trunks fill the frame. LIGHT: moon rays between the trunks, lantern gold on the edge of the hull; bubbles few, small.
SOUND: music opens low; oars muffled. NOT: no eye, no body where the arms end. CHECK: palms ON the wood (contact line on the planks), thumb + four fingers on each.
```
