# El Silbón: shot spec PART 1 (rules for every shot + shots 1-10, 0.00-28.90 s at 1x) for the slice builders (spec helper, 11 Dec 2026)

Slices: **p1a = shots 1-4**, **p1b = 5-7**, **p1c = 8-10** (`storyboards/series/legend/silbon/`, see SLICES.md). Sources: STORY.md v2
(LOCKED, the law), timing.json (1x board clock; posted = 1x / 1.08; 10.0 s posted = 10.80 s 1x), design/DESIGN.md 3, design/DESIGN-SETS.md 2-3,
design/FABLE-CHECK.md (FIX 15; its view and staging items are applied below and named "FABLE n"), the libs' usage headers. If anything below is
missing or two lines disagree: STOP and ask. Never pick a look, pose, camera or beat yourself. Px numbers marked (calc) were measured with
`SW.reach()` on 11 Dec BEFORE the FABLE fix wave: re-measure with SW.reach on the current libs, log the new number, tune <= 10 %.

## Rules for every shot (read once; parts 2 and 3 point here)

**Times.** All times are 1x seconds on the board clock `t`; `u = t - x.t0` is shot-local; `x.T[n]` = start of shot n, `x.T.END`. Every cue,
line and bone count is in timing.json (`lines`, `cues`, `bones.n_at`): read times from `x.T` / `x.word()` / the cue list, never type a second
time into a slice. A beat inside a shot is given as `u`.

**Imports** (paths `../../../../tools/svg2d/lib/...`; a slice imports libs, never another slice):
SW = legend-silbon-world.mjs, LK = legend-silbon-look.mjs, SP = legend-silbon-porch.mjs, RM = legend-silbon-room.mjs, PR = legend-silbon-props.mjs,
S = folklore/cast/silbon.mjs, stock: presets.mjs (preset), actions.mjs (actor, play), stock.mjs (resetIds, drawStock), hammock.mjs (hammock,
hammockSit, hammockLie, drawHammock, hammockSwing), hold.mjs (reachTo, holdProp), turn.mjs (turnTo), feet.mjs (walkTo, shadowX),
folklore/light.mjs (floorPool, bodyLight, faceBoxes).

**Frame call order (one `<svg>` body; the board adds root, LK.defs(), captions).** Every frame: `resetIds()` (stock, also the creature's ids)
`LK.resetIds(); LK.mood(th)` with `th = LK.shotThreat(n)` unless the shot gives a ramp; pass the same `threat: th` to the set call.
- Porch (1-5): `Sx = SP.porch(view, t, { shot: n, threat: th })` -> `Sx.back` -> `Sx.light` (floor light: doorway wedge + pool, UNDER people)
  -> him `D.back` -> hammock back + girl + hammock front (`drawHammock`) -> his `D.front` (near arm over the rope) -> `Sx.mid` (posts) -> `Sx.front`
  (eave fringe, shots 1-3) -> `Sx.glow` -> `LK.grade()` -> `LK.vignette()` -> `LK.grain(Math.round(t * 30))`.
- Room (6-30): `R = RM.room(view, t, { ...RM.optsFor(n, u, x.t1 - x.t0), threat: th, seed: n })` (shot 19: optsFor gives the dying candle;
  never re-light) -> `R.back` -> floor props + bone row + people + his gap `D.back` -> `R.mid` (door, bar, table, hammock hang) -> his gap
  `D.front` (forearm + hand) -> `RM.wallTop(view).fringe` over his brim when his head is in the gap -> `R.front` -> `R.light` -> grade, vignette, grain.
  Crack views: `RM.crack(view, t, o)` per the room header (H-CRACK: fingers between `back` and `front`; C-CRACK: the far figure between
  `back` and `front`).
- Cull any sprite or anchor with camera depth z < 40 cm (`SW.camera(v).depth(P)`).

**Placing.** Positions come from plan points through the view: `q = SW.reach(view, [x, y, h])` -> `{ x, y, s }`; **stock k = 25.5 * q.s at
the person's FEET point** (hh 25.5 cm for everyone: girl 5 hh, grandma 6.2-6.5 hh, him 12 hh). Never free px, never c.dx / c.dy; a reframe is
`SW.view(name, over)` with the over written in the shot block. Named anchors: `SW.ANCHORS` (girlSeat, girlFace, granFace, plate, lastBone ...).
- The girl: `girl = preset("girl-llano", { owner: "girl", hat: "on" })` (shots 1-5 hat "on"; from shot 6 `hat: "back"`, DESIGN: it drops in the
  run 4 f late, i.e. switch at u 0.80 in shot 5). The grandmother: `gran = preset("abuela-shawl", { owner: "gran" })`. Clips only from
  stock/ACTIONS.md + base v2 moves (turnTo, reachTo, holdProp, walkTo) + the Silbón stock moves (earCup, crawl, hammockSit, hammockLie).
  A yaw never jumps more than 15 deg in a frame without a cut (turnTo / head lead 3 f). Moving-limb clips (run, reach, crawl, earCup in/out)
  are drawn at k <= 130 (Kuchisake K2 lesson: pop gates fail at k 140); above that only still poses (held sit / kneel / crawl frame, head turns,
  blinks, breath, expressions, talk).
- The hammock (stock): `H = hammock(a, b, load, { k, floor, seat, seatX, sway: hammockSwing(t), colour })` with a, b = the screen points of
  the two hooks (porch: `SW.PLAN.PORCH.chinchorro.hooks`; room: `SW.PLAN.HAMMOCKS.girl|gran.hookW/hookE` as the current world has them, FABLE 8
  hangs the inner ends on ropes), floor = screen y of the floor under seatX, colour `LK.M.hamGirl` / `LK.M.hamGran`. Sitter:
  `s = hammockSit(A, H, u, { dangle: true })` (girl) / `{ dangle: false }` (grandma); lying: `hammockLie`. Draw `drawHammock(person, H, s)`.
  Getting in / out of a hammock is never shown (no proven clip): it happens on a cut (SHOT-SPEC-P3.md Departures 2, 5).
- Him, body moves (eaveBend, rise, stand, swipe, farWalk): `s = S.<move>(t - t0, o)`; `D = S.draw(s, at, { st })` with `at = { x, y, k }` (floor
  point under his pelvis, k = 25.5 * s there) or `at = S.atForHead(s, k, [hx, hy], yaw)` when the shot gives a head point. `D.back` before the
  girl / hammock, `D.front` after.
- Him, gap moves (gapRest, gapArm, untie, layBone, sweep, hover, holdOver, setGently, gapBend): the GAP ANCHOR `ga = SW.reach(view, [35, -451, 158])`
  -> `o.at = { x: ga.x, y: ga.y, k: 25.5 * ga.s }`, `o.dir = +1` in every room view where plan +x runs screen right (H-HAMS, H-WIDE, H-ROW, H-PLATE,
  H-LAST, H-GRAN, H-FACE, H-TABLE: check the sign once per view with two reach() points; if +x runs left use -1). Targets are screen px of plan
  points (row slot `PR.rowSlot(i).p3`, `SW.ANCHORS.plate`, `lastBone`, `flame`, a person's head). His reach is the creature's: a hand marked
  `D.hands.near.short` is a FAIL (report it with the numbers, never move the target by eye).

**Mouths move with the voice (every on-screen speaker, every line).** `x.talk(id, t)` = 0..1 (board makeTalk, closed after timing `voEnd`).
- Girl / grandmother: `pose.expr = { state: "talk", talk: x.talk(id, t), look }` while `x.talk > 0.03`, else the shot's expr. A tearful line:
  `{ state: "tearful", talk }` (the stock mouth opens with talk; CHECK the mouth moves on the words, else use "talk" during words only).
  On-screen lines: girl L02 (3), L09 (11), L14 (18), L16 (24), L17 (27); grandma L05 (7), L06 (8, "Loud... good," only), L07 (10), L08 (10),
  L10 (12), L13 (17), L18 (29). Narrator (L01, L03, L04, L11, L12) and off-screen lines (L06 "he's far" in 8B, L15 in 20) move no mouth.
- He NEVER talks: his mouth is `st.face` only. On his whistle cues with his face on screen (shots 2, 22, 28, 30): `st.face = "whistle"`,
  `st.note = S.notePulse(t, notes)` with `notes` = that cue's note times from timing.json `cues.whistle`. The girl's 3 notes (shot 1):
  `pose.expr = { state: "whistle", talk: S.notePulse(t, cues.whistle_girl.notes) }`.

**Sound rules (the mix builder's; slices only sync pictures to them).** timing.json `cues`. The WHISTLE is a real recorded human whistle, the
scale do-re-mi-fa-sol-la-si; **its loudness is the rule: loud = far, faint = near** (2 faint, 8 loud, 11 soft, 12 almost gone, 22-25 faint,
28-30 faint). No drawn sound marks anywhere (no rings, ribbons, notes, lines): the whistle shows only as his / her lips. Bones CLACK on packed earth.

**Caption-safe zone** (captions band y 200-640). While a line plays every visible face centre is outside y 200-640; a head with k >= 200 has its
centre at y >= 640 + 0.5 k. Faces report `x.face(cx, cy, r)` (board probe).

**Light** (DESIGN-SETS 2, world lightTimeline; nothing new): PORCH 1-5 (doorGlow 1, moon disc, lit yard), ROOM 6-18 (candle 1 with flicker,
moon line .45, gap dark 6-12), shot 19 the flame bends and dies (never relit), BLUE 19-30 (moon line 1). Pools lie on the floor UNDER people
(`floorPool` before people; the sets' `light` layers already carry the doorway wedge, the candle pool and the moon band). Never a light shape
over a face: after the people, `faceBoxes()` -> no glow edge crosses a face box (CHECK in every shot). Warm rim on a face turned to the candle:
`bodyLight(person, pose, at, { from: <flame px>, col: LK.E.candle, a: 0.30 })` after that person (shots 6-18 only, faces within 400 px of the flame).

**FABLE-CHECK in this spec** (each placed in its shots): 6 bone row = one rank, 4 cm pitch, the row leaves frame west from n 30 (counts staged
on the newest bones nearest the hand, never the whole row; H-WIDE shows it wall to wall as one pale band); views H-ROW + H-PLATE (camera h ~150,
pitch 35-40 down), H-LAST + H-GRAN (bay y ~700, her face ~930), P-LOW (F 1350, head ~700), C-CRACK (far mark ~y 1150, figure ~300 px) are being
changed in the world NOW: those shots use the view NAME with **no `over`** on those numbers; 8 the hammock posts become ropes (no reframe);
9 shot 4 head turn; 12 shot 5 run swing + reach in the last 6 f, shot 22 crop fallback; 14 shot 14 push.

**Jonny's hard rules (each checked on the strip; the shot blocks say where):**
1. Frame 0 = I1 (shot 1) with the whole threat acting on her; something moves by 0.40 s posted (0.43 1x): the push from f0, his fingers creep f 0-12.
2. First 10 s posted (0.00-10.80 1x): no framing held over 2.0 s posted (2.16 1x): 2.10 / 1.60 / 1.85 + 1.10 (3 has two framings) / 2.10 / 2.05.
3. Danger in every shot and a new danger beat every ~10 s posted (list in SLICES.md).
4. Faces: stock close-ups only still poses; his face states only at the k the creature header proves (face acting k 150+).
5. Mouths move with every on-screen line; he never talks; whistle = lips state only. 6. No lettering, no drawn sound marks, no glow over a face.

## Known left-overs and their owners (named in the shot where they act)
- L1 crawl transitions (stand <-> crawl) are not clean: **staging** shots 22-27 (22 opens mid-crawl, the cut 21 -> 22 hides the going down; she
  never stands up on screen: 23-27 hold crawl frames; 28-30 she kneels by grandma after a cut, Departure 7).
- L2 porch fold mark clearance ~200 cm: **staging** shots 1-3 use eaveBend's own heights (hat top 5.9 hh = 150 cm, sack top <= 7.0 hh = 178 cm)
  and a head POINT at h 125, never ANCHORS.himHead1 (h 240); CHECK his hat is not cut by the fringe.
- L3 P-LOW reads as standing on the roof: **staging** shot 4 (feet on the yard in frame, roof behind him; FABLE 13 view).
- L4 hammock posts before the bay: **FABLE 8 lib fix** (ropes from a tie beam); shots use H-HAMS / H-ROW / H-LAST by name; CHECK the bay is
  clear in 11, 13, 14, 22, 28-30, else report (the director answers with an `over`).
- L5 206 bones in one row: **FABLE 6 lib fix + staging**: counts are hard cuts on the newest bones (n 1-7 shots 16-19, 98-103 shots 20-21,
  198-206 shots 22-26), never the whole row; H-WIDE shows the band.
- L6 child earCup ARM_RATIO: **staging**: only grandma cups her ear (shots 3, 12, 17); the girl never uses earCup.
- L7 FABLE-CHECK staging items: applied in shots 4, 5, 14, 22 (above).

## Shots 1-10

```
SHOT 1  0.00-2.10 s  [p1a]  (L01 at 0.62, N: "Never whistle at night."; her 3 notes 0.00 / 0.20 / 0.40)
STORY: frame 0 = I1: a girl whistles in her hammock on a night porch while a giant in a frayed straw hat, bent double under the eave right
  behind her, slides his long fingers down her hammock rope.
THREAT SIGN: him, whole, from frame 0 (bent behind her, left of her face); fingers creeping on the rope f 0-12.
BEFORE NEXT BEAT: the fingers 0.25 hh lower on the rope than at f 0, both faces clear, 0.3 s.
WHERE: S1 porch, view SW.shotView(1, u / 2.10) (P-YARD, push F 1300 -> 1700, smoothstep from f0; no hold). Girl: hammockSit in the porch
  chinchorro (hooks (-130,225,165) / (130,225,165), seatX = the screen x of plan (-8, 225), load 1, sway hammockSwing(t)), dir -1 (faces screen
  left, toward the plain-side post, her back toward him), dangle true. girlFace (621,1385) k 91 -> (645,1488) k 118 over the push (calc).
  Him: S.eaveBend(t, { ropeAt, face: "whistle", note: 0, lower: 0 }), dir +1 (faces screen right, over her), head point = SW.reach(view,
  [-25, 195, 125]) ((486,1337) -> (470,1426), calc) via S.atForHead(s, k, head, yaw), k = 25.5 * SW.reach(view, [-40,140,0]).s (his feet at
  the fold mark). ropeAt = SW.reach(view, [-115, 225, 148]) (the W rope just under its hook: (204,1217) -> (100,1268), calc).
LOOKS: girl looks out to screen left (the plain), eyes half shut, whistling; his glints on her head.
ACTING: girl expr { state: "whistle", talk: S.notePulse(t, [0, .2, .4]) } 0.00-0.70, then "calm" with a small smile; breath; legs swing (sit).
  Him: eaveBend from f0 (fingers creep on the rope f 0-12, slide 0.25 hh), straws sway; his lips pursed (st.face "whistle", note 0: no sound).
PROPS: none. CAMERA: push F 1300 -> 1700 over the whole shot (frame 0 moves).
LIGHT/LOOK: PORCH, th = LK.shotThreat(1) (.8); doorGlow 1 (the warm wedge lies under the hammock, her face lit only on its door side); moon.
SOUND: her 3 notes (cues.whistle_girl), harp + low strings from 0.00; L01 narrator.
REF: design/ref key-I1 (I1); FABLE 2 (his crouch: knees 60, round hump, elbow up and back, fingers hang along the rope).
NOT: no himHead1 anchor (h 240: the fringe cuts his hat, left-over L2); no drawn whistle marks; never his arm below 3.5 hh; no face over the moon.
CHECK: strip f0 / f6 / f13 / 0.43 / 1.0 / 2.0: frame 0 reads as I1 by 1 s (both whole, him >= 480 px tall), fingers moved by f13, his hat top
  under the eave fringe in every frame (SP clearance), girl face outside y 200-640.

SHOT 2  2.10-3.70 s  [p1a]  (no line; HIS answer: the scale, faint, cues.whistle[shot 2] notes 2.18 + 0.2 i)
STORY: his lips purse and the answer comes, faint as if from far away: the viewer sees it comes from right behind her.
THREAT SIGN: his shadowed face + pursed lips fill the upper half; her face just below.
BEFORE NEXT BEAT: the last note (si, 3.38-3.56) on his lips, then 0.15 s still.
WHERE: S1 porch, SW.view("P-YARD", { F: 2400, cx: 760, cy: 950 }) (his head target [-25,195,125] -> ~(660,1480) k 159; girlFace ~(909,1568) k 167;
  rope point [-115,225,148] ~(140,1260): all calc). Same rig as shot 1 (eaveBend continues: t continues from shot 1, the fingers rest on the rope).
LOOKS: girl still looks out (screen left), hears it, her smile grows (0.4 s after the first note); he looks at her head.
ACTING: him st.face "whistle", st.note = S.notePulse(t, cues.whistle[0].notes); breath; brim tilt +0 . Girl: hammockSit, expr "calm" smile,
  a blink at 2.9; no body move (k 167: still pose).
CAMERA: hold, creep F 2400 -> 2470 over the shot (smoothstep). LIGHT: PORCH, th .85.
SOUND: faint whistle (level faint), rope creak 2.40 (his fingers tighten 2 deg).
NOT: no sound lines; the lip ring is the creature's (FABLE 4: hole 0.10 x 0.13), never a stock mouth.
CHECK: lip ring >= 30 px, glints >= 16 px; the ring pulses on each of the 7 notes (strip at the note times).

SHOT 3  3.70-6.65 s  [p1a]  (L02 at 3.78, K: "Someone's whistling back... far away."; on screen, mouth)
STORY: close on the girl, smiling out at the plain while the giant's brim lowers over her shoulder; in the lit doorway behind, grandma walks
  inside with her back to the porch, a hand cupped at her ear: nobody sees him.
THREAT SIGN: his brim + shadow face over her shoulder, whole shot.
BEFORE NEXT BEAT: (B) her head starts to turn toward him (last 10 f), cut on the turn.
WHERE: two framings (hard rule 2). (A) 3.70-5.55: SW.view("P-GIRL", { cx: 640 }) (girlFace ~(380,1014) k 156; his head point [-25,195,125] ~(185,930);
  doorway x ~233, 822-1384; grandma's feet [-5,-35,0] in the doorway, calc). If his body hides grandma, use the over { C: [40, 470, 108],
  yaw: -98.6, pitch: -0.3 } instead (girl ~(546,996), his head ~(417,917), doorway 497-784, grandma ~(648,884): calc) and say which you used.
  (B) 5.55-6.65: the same view with F 2100 (cut-in; centre the pair: cx so her face lands x 420-560, cy so it lands y >= 1000).
  Him: eaveBend continues, lower 0 -> 1 over 3.90-5.40 (the brim drops 0.4 hh toward her shoulder). Girl: hammockSit as 1-2.
  Grandma (A only): A.earCup at yaw -82 (profile, facing INTO the house, away from the porch), play it from its hold (clip t 1.4 at u 0) so the
  hand is at the ear from the first frame; she takes one walkTo step deeper (x -0.4 hh) 4.6-5.4 and leaves the doorway light by 5.55.
LOOKS: girl looks out (screen right of her, the plain) smiling, talking; at u 2.62 (6.32) her head turns toward him (pose.head.yaw 0 -> 60 over
  10 f, head leads; body stays: k 156 still-pose rule). Grandma never looks out.
ACTING: girl mouth from x.talk("L02"), expr smile between words. Him: lips "shadow" (no whistle now), glints on her.
CAMERA: (A) hold + drift F +60; (B) hold. LIGHT: PORCH, th .8; doorway warm behind; his face only rim-lit from the moon side.
SOUND: none but L02 + score. REF: STORY 3; FABLE 12 (her face: level brows, plait in front).
NOT: no earCup on the girl (left-over L6); grandma never faces the porch; no glow over the girl's face (doorway glow cut at faceBoxes).
CHECK: (A) grandma visible in the doorway with her hand at her ear, not hidden by him; mouth moves on every word; face out of y 200-640.

SHOT 4  6.65-8.75 s  [p1a]  (L03 at 6.75, N: "Far away means he's right behind you.")
STORY: I2: he straightens up past the eave and the roof, his head and hat black against the huge moon; the sack on his shoulder rattles.
THREAT SIGN: his whole body rising, low angle, from frame 0.
BEFORE NEXT BEAT: upright, head turned 70 deg toward the lens with one glint on the moon, the sack rattle, 0.25 s.
WHERE: S1 porch, view "P-LOW" by NAME, no over (FABLE 13 re-frames it: F 1350, head ~y 700, moon ~350 px around the brim). `SP.porch(view, t,
  { roofFront: false })` (default for P-LOW: the roof is BEHIND him). Him: feet at the rise mark SW.PLAN.MARKS.himRise (-180, 360), yaw 150
  (FABLE 9: body from low behind), S.draw(..., { elev: -25 }). Girl: if SW.reach("P-LOW", "girlSeat") is on frame, her hammock + hammockSit with
  the body turned to 3/4 toward him (yaw from 90*dir -> 35*dir over 7.00-7.33, <= 7 deg a frame, head leads 3 f); else not drawn.
ACTING: S.rise(t - 6.85) (36 f, 6.85-8.05; FABLE 2: brim tilt 14-35 down in f 26-39); FABLE 9 staging: in the last 10 f of the rise (7.72-8.05)
  his head + hat turn 70 deg over the near shoulder toward the lens (3/4 profile): one full glint >= 16 px and the chin line against the moon
  (if the creature build has no proven head turn, leave him a faceless black shape: say so; SLICES D4). From 8.05:
  S.stand(t - 8.05, { yaw: 150, face: "stare", rattleAt: [8.10 - 8.05] }).
CAMERA: hold (the rise is the move). LIGHT: PORCH, th .95: his silhouette dark on the moon + lit plain; rim #cfe0f5 on the lit side of the legs.
SOUND: sack rattle + string stab 8.10.
NOT (left-over L3): his FEET are on the yard and in frame (y <= 1860), the roof edge is BEHIND him above his knees: he rises beside the house,
  never stands on it; no front view (moon behind the house).
CHECK: feet in frame on the yard every frame; head + hat on the moon disc at 8.05-8.75; strip 6.85/7.25/7.72/8.05/8.40.

SHOT 5  8.75-10.80 s  [p1b]  (L04 at 8.85, N: "They call him El Silbón.")
STORY: she runs under his arm into the house; grandma turns in the doorway and pulls her in.
THREAT SIGN: his legs + his long arm cut across her path (his head is above the frame top).
BEFORE NEXT BEAT: she is through the doorway in grandma's arms' reach, 0.2 s; the empty hammock still swinging.
WHERE: S1 porch, view "P-RUN" (no over). Him: S.stand at the rise mark (-180,360) (feet ~(287,1408) k 114, calc), yaw facing the doorway side,
  then S.swipe(t - 9.35, { target }) with target = 0.5 hh behind her head px at 9.62 (FABLE 10: waist 25, shoulders drop, fingers close over 4 f);
  his head + hat leave the frame top. Girl: already on her feet beside the hammock at u 0 (Departure 2: getting off is never shown); the empty
  hammock: load 0, swing hammockSwing(t, { amp: 6, die: 1.5, t0: 8.75 }). Run: A.run(steps) from plan (-8,225) to the sill (0,20) and on to
  (0,-35) (inside); feet = SW.reach(view, lerp of those plan points by the clip's x / total hh), k = 25.5 * s at the feet each frame (~60 -> 44,
  calc). Hat: "on" until u 0.80, then "back". Grandma: inside the doorway at (0,-35) (~(120,1134) k 44, calc), facing out (yaw toward the porch),
  A.reach at u 1.30-2.05 to the girl's near shoulder (reachTo, target her shoulder px), the pair slips left out of the light by 10.80.
ACTING: girl run (FABLE 12: the stock run arm swing; a reach only in its last 6 f), fear expr, she ducks under his forearm at 9.55-9.75 (her
  head stays >= 0.3 hh below his forearm). Him: swipe f 0-8 at 9.35, closes on air 0.5 hh behind her.
CAMERA: hold, drift x 30 px toward the door. LIGHT: PORCH, th .85; doorway glow on her when she reaches the sill.
SOUND: bare feet on boards 9.05-10.05 (5 steps), pulse at 8.75.
NOT: no slide-off-the-hammock frames; no hand passing through her head; the girl never faces the camera full front in the run.
CHECK: armcheck / legcheck her run frames; the swipe hand never overlaps her silhouette; she is in the door by 10.40.

SHOT 6  10.80-12.40 s  [p1b]  (no line)
STORY: the plank door slams; grandma drops the bar into its brackets; on the table: a candle on a tin plate (planted).
THREAT SIGN: the door still shaking from outside (2 px, 6 f) and the dark crack beside the door.
WHERE: (A) 10.80-11.85 S2 view "H-DOOR" (door 441-796; the bar brackets at (835,1058) / (402,1058) k 100; +x runs screen LEFT here, calc).
  Grandma at plan (-30,-45) (~(768,1507) k 116), facing the door (back 3/4 to us), the girl at (40,-60) (~(444,1538) k 123) behind her,
  hideFace held (fear). (B) 11.85-12.40 view "H-TABLE": candle on the plate on the table (flame ~(346,954), plate ~(349,1012) k 137, calc).
ACTING: (A) door slam on the cut (10.83: the leaf at closed, a 3-frame shake); grandma reachTo the bar's grip endE as PR.prop("bar", { state:
  "drop", u, pivot: "W" }) falls 11.25-11.65 (PR.dropAngle), her hand releases at u .5 of the drop; the bar bounces in the brackets.
  (B) the flame flickers (lightTimeline flame); nothing else moves.
PROPS: bar (drop -> "brackets"); candle + plate (PR.prop("candle", ..., PR.candleFromLight(L))) at SW.ANCHORS.tablePlate.
CAMERA: (A) hold; (B) creep F +40. LIGHT: ROOM, th .6 (A) / .5 (B); candle 1; gapDark 1.
SOUND: door slam + dust 10.83, bar drop 11.60.
CHECK: the grip on the bar end until release (contactcheck); grandma never in front of the crack (x 422).

SHOT 7  12.40-15.10 s  [p1b]  (L05 at 13.80, G: "He hates chili."; on screen, mouth)
STORY: I3: long thin fingers slide in through the crack beside the door; grandma rips the red ají string off its nail and slaps it on them;
  the fingers jerk back.
THREAT SIGN: the fingers in the crack from u 0.10.
BEFORE NEXT BEAT: the empty crack + the ají string swinging in her fist, 0.3 s.
WHERE: (A) 12.40-13.30 view "H-CRACK" (crack 563, 710-1419, k 188-192 per hh at the crack, calc): only the fingers. S.crackFingers(t - 12.50,
  { at: R.at.fingers, k: 25.5 * s at crackMid, dir, curl: 1, slap: null }) (3 tips 5 f apart, slide 0.9 hh in 10 f, curl toward the bar).
  (B) 13.30-15.10 view "H-DOOR" (fingers k ~100 at crackMid (422,970), calc). Grandma at (-30,-45) as in 6; she steps one walkTo step toward
  the crack side 13.30-13.60; reachTo the ají's held grip: PR.prop("aji", { state: "held" }) from 13.35 (the rip: "nail" left empty, the
  string in her fist), then state "slap", u 0..1 over 6 f from 13.60 onto the fingers (pods land across them); crackFingers(..., { slap: 1.20 })
  = the recoil (splay 2 f, out in 4 f, 3 pale wisps 10 f). Girl behind her (hideFace peek) at (40,-60).
LOOKS: grandma at the fingers, then at the crack. ACTING: grandma talk L05 after the slap (fierce, out of breath).
PROPS: ají string (FABLE 15b: #d2243c / #a01829, the only red, never graded below the calm column).
CAMERA: (A) creep in F +80; (B) hold. LIGHT: CRACK, th .95 (A) / .9 (B); the slit is a bright cold field; candle warm on her back.
SOUND: fingers in the crack 12.50, ají rip 13.35, slap + hiss 13.60, rattle outside 14.60.
NOT: no mark on the fingers; no hand drawn alone (her arm is her drawStock arm); the fingers are clipped to the slit.
CHECK: 3 fingers + thumb only; slap pods cross the fingertips at 13.73; her mouth moves on L05.

SHOT 8  15.10-19.20 s  [p1c]  (L06 at 16.60, G: "Loud... good. He's far." "Loud," + "good," on screen; "he's far." over B)
STORY: a LOUD whistle outside; the girl hides behind grandma; grandma hears it and breathes out (loud = far, she thinks); through the crack
  the tiny tall figure walks away across the plain.
THREAT SIGN: (A) the dark crack + the loud whistle; (B) his figure on the plain.
BEFORE NEXT BEAT: his figure walking out of the slit's centre, 0.4 s.
WHERE: (A) 15.10-17.95 "H-DOOR": grandma at (-30,-45) facing the door 3/4, the girl at (-10,-70) half behind her, hideFace peek (A.hideFace
  held at its peek frame). (B) 17.95-19.20 "C-CRACK" by NAME (FABLE 14: far mark ~y 1150, figure ~300 px): RM.room("C-CRACK") back -> him
  S.farWalk(t - 17.95, { dir, sil: "#1a1730" }) at the far mark (SW.ANCHORS.figFeet, k = 25.5 * s) walking away/left -> crack front.
LOOKS: grandma's head tilts toward the whistle (screen left, the door), eyes up; on "good," a small nod.
ACTING: grandma expr "calm" relief + talk L06 ("Loud," 16.60-17.28, "good," 17.45-17.82); girl hideFace, eyes peeking.
CAMERA: (A) hold, F +50 drift; (B) hold. LIGHT: ROOM .4 (A); CRACK .35 (B, the plain pale, the figure dark).
SOUND: LOUD whistle 15.15-16.55 (level loud = far; it is the trap).
NOT: no whistle marks; the far figure never shows a face (sil only).
CHECK: (B) figure 260-340 px tall, brim readable; (A) grandma's mouth moves only on "Loud" / "good".

SHOT 9  19.20-21.40 s  [p1c]  (no line)
STORY: grandma hangs the ají over the door; then both are in their hammocks, side by side.
THREAT SIGN: (A) the crack beside the door, cold; (B) the dark gap above the back wall between their heads.
WHERE: (A) 19.20-20.10 "H-DOOR": grandma reachTo the inner-lintel nail (R.at.ajiNail) holding the string (PR.prop("aji", { state: "held" })
  -> "hung" at 19.85, its swing dies 0.6 s). (B) 20.10-21.40 "H-WIDE": both already IN their hammocks at the cut (Departure 5): girl hammockSit
  (girl hammock, dangle), grandma hammockSit (gran hammock, feet flat); each hammock's swing starts at amp 6 dying to the 3-deg steady over 45 f.
LOOKS: (B) they look at each other. ACTING: breath, blinks; nothing else. CAMERA: hold. LIGHT: ROOM, th -.4 (relief: warm palette).
SOUND: harp warm. CHECK: the ají hangs from the nail with no gap (A); bay clear of ropes/cloth (B, left-over L4).

SHOT 10  21.40-28.90 s  [p1c]  (L07 at 21.55 "If he gets in, he counts his bones."; L08 at 24.95 "Whoever doesn't hear the last one... never
  wakes up."; G, on screen, mouth)
STORY: holding the girl's hand across the hammocks, grandma states the rule with its victim: whoever doesn't hear the last bone never wakes up.
THREAT SIGN: the dark gap above them (A); her dead-serious face (B).
BEFORE NEXT BEAT: (B) "up." ends 28.47, her eyes stay on the girl 0.4 s.
WHERE: (A) 21.40-24.80 SW.view("H-HAMS", { F: 1300 }) (granFace ~(296,821), girlFace2 ~(713,871), handMeet ~(498,993), calc pre-fix; re-measure).
  Both hammockSit; their hands already meet at SW.ANCHORS.handMeet at the cut (reachTo held, no reach move on screen: k 124-140).
  (B) 24.80-28.90 "H-GRAN" by NAME (FABLE 8: her face ~y 930, bay ~y 700).
LOOKS: grandma at the girl's eyes; the girl at grandma. ACTING: grandma talk (L07 grim, L08 close, dead serious); her free hand still; the girl
  blinks, small fear. CAMERA: (A) push F 1300 -> 1380 over the beat; (B) push F per view +8 % over the beat. LIGHT: ROOM .3; candle rim on
  grandma's near cheek (bodyLight from the flame px).
SOUND: low strings. NOT: no face in y 200-640 while she talks (B: her face ~930).
CHECK: mouth on every word incl. the gap 23.0-23.4 (closed); hands touching every frame of (A).
```
